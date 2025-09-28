from typing import Any, Dict, List, Optional
from PIL import Image
import io, torch, langid

from transformers import pipeline, AutoImageProcessor, AutoModelForImageClassification
import whisper
import requests

from app.core.logging import configure_logging
from app.core.config import settings

log = configure_logging("moderation")

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

# config proxies
TEXT_MODEL_ID = settings.TEXT_MODEL_ID
IMAGE_MODEL_ID = settings.IMAGE_MODEL_ID
WHISPER_MODEL_ID = settings.WHISPER_MODEL_ID
ENABLE_TRANSLATION_FALLBACK = settings.ENABLE_TRANSLATION_FALLBACK
VI_TO_EN_MODEL_ID = settings.VI_TO_EN_MODEL_ID

TOXIC_CATEGORIES = {"toxic", "severe_toxic", "insult", "obscene", "threat", "identity_hate", "hate", "hate_speech"}
NSFW_LABELS = {"nsfw", "porn", "sexy", "hentai"}
LANG_MODEL_REGISTRY = {
    "en": TEXT_MODEL_ID,
    # "vi": "your-phobert-vi-toxic-checkpoint",
    # "xx": "cardiffnlp/twitter-xlm-roberta-base-offensive"
}

# models (lazy init)
_whisper_model = None
_image_processor = None
_image_model = None
_TEXT_PIPES: Dict[str, Any] = {}
_MT_VI_EN: Optional[Any] = None

def whisper_model():
    global _whisper_model
    if _whisper_model is None:
        log.info(f"Loading Whisper: {WHISPER_MODEL_ID} on {DEVICE}")
        _whisper_model = whisper.load_model(WHISPER_MODEL_ID, device=DEVICE)
    return _whisper_model

def image_models():
    global _image_processor, _image_model
    if _image_processor is None or _image_model is None:
        log.info(f"Loading image model: {IMAGE_MODEL_ID} on {DEVICE}")
        _image_processor = AutoImageProcessor.from_pretrained(IMAGE_MODEL_ID)
        _image_model = AutoModelForImageClassification.from_pretrained(IMAGE_MODEL_ID).to(DEVICE)
        _image_model.eval()
    return _image_processor, _image_model

def get_text_pipeline_for_model(model_id: str):
    if model_id not in _TEXT_PIPES:
        log.info(f"Loading text classifier: {model_id}")
        _TEXT_PIPES[model_id] = pipeline(
            task="text-classification",
            model=model_id,
            device=0 if DEVICE == "cuda" else -1,
            truncation=True,
            return_all_scores=True
        )
    return _TEXT_PIPES[model_id]

def get_text_pipeline_for_lang(lang: str):
    model_id = LANG_MODEL_REGISTRY.get(lang) or LANG_MODEL_REGISTRY.get("en", TEXT_MODEL_ID)
    return get_text_pipeline_for_model(model_id)

def get_vi_en_translator():
    global _MT_VI_EN
    if _MT_VI_EN is None:
        log.info(f"Loading translator: {VI_TO_EN_MODEL_ID}")
        _MT_VI_EN = pipeline("translation", model=VI_TO_EN_MODEL_ID, device=0 if DEVICE == "cuda" else -1)
    return _MT_VI_EN

def detect_lang(text: str) -> str:
    code, _ = langid.classify(text or "")
    return code or "en"

def normalize_labels(items: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    return [{"label": str(it["label"]).lower(), "score": float(it["score"])} for it in items]

def topk(items: List[Dict[str, Any]], k: int = 3) -> List[Dict[str, Any]]:
    return sorted(items, key=lambda x: x["score"], reverse=True)[:k]

def combine_max(probs: List[float]) -> float:
    return max(probs) if probs else 0.0

# ======= operations =======

def compute_text_scores(text: str):
    lang = detect_lang(text)
    original_text = text
    translated = None

    pipe = get_text_pipeline_for_lang(lang)
    model_for_lang = LANG_MODEL_REGISTRY.get(lang)
    if lang != "en" and model_for_lang is None and ENABLE_TRANSLATION_FALLBACK:
        if lang == "vi":
            translator = get_vi_en_translator()
            text = translator(text, max_length=512)[0]["translation_text"]
            translated = text

    raw = pipe(text)[0]
    labels = normalize_labels(raw)
    harm_prob = sum(it["score"] for it in labels if it["label"] in TOXIC_CATEGORIES)
    harm_prob = max(0.0, min(1.0, harm_prob))
    top = max(labels, key=lambda x: x["score"]) if labels else {"label": "unknown", "score": 0.0}
    reasons = topk(labels, 3) if labels else []

    return {
        "harm_probability": harm_prob,
        "harm_percent": int(round(harm_prob * 100)),
        "reasons": reasons,
        "top_label": top,
        "lang": lang,
        "translated": translated,
        "original": original_text,
        "labels": labels
    }

def compute_image_scores(img_bytes: bytes, url: str = "-"):
    image_processor, image_model = image_models()
    img = Image.open(io.BytesIO(img_bytes)).convert("RGB")
    inputs = image_processor(images=img, return_tensors="pt").to(DEVICE)

    with torch.no_grad():
        logits = image_model(**inputs).logits[0]
        probs = torch.softmax(logits, dim=0)

    id2label = image_model.config.id2label
    labels = [{"label": id2label[i].lower(), "score": float(probs[i].item())}
              for i in range(len(id2label))]

    nsfw_sum = 0.0
    if any(it["label"] == "nsfw" for it in labels):
        nsfw_sum = next(it["score"] for it in labels if it["label"] == "nsfw")
    else:
        for it in labels:
            if it["label"] in NSFW_LABELS:
                nsfw_sum += it["score"]

    harm_prob = max(0.0, min(1.0, nsfw_sum))
    top = max(labels, key=lambda x: x["score"]) if labels else {"label": "unknown", "score": 0.0}
    reasons = topk(labels, 3) if labels else []

    return {
        "url": url,
        "harm_probability": harm_prob,
        "harm_percent": int(round(harm_prob * 100)),
        "reasons": reasons,
        "top_label": top,
        "labels": labels
    }

def download_image(url: str, timeout: float = 4.0) -> Optional[bytes]:
    try:
        resp = requests.get(url, timeout=timeout)
        if resp.status_code == 200 and resp.content:
            return resp.content
    except Exception as ex:
        log.warning(f"Image download failed url={url} err={ex}")
    return None

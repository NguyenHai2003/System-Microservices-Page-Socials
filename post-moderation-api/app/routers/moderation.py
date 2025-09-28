from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import HTMLResponse

from app.core.logging import configure_logging
from app.ml import moderation as m
from app.schemas.moderation import (
    TextRequest, FieldAnalysis, ImageAnalysis,
    AnalysisResponse, PostAnalysisRequest
)

log = configure_logging("router.moderation")
router = APIRouter(prefix="/moderation", tags=["moderation"])

@router.get("/ui", response_class=HTMLResponse)
async def serve_ui():
    with open("static/ui.html", "r", encoding="utf-8") as f:
        return HTMLResponse(content=f.read())

@router.post("/classify-text", response_model=FieldAnalysis)
def classify_text(req: TextRequest):
    return m.compute_text_scores(req.text)

@router.post("/classify-image", response_model=ImageAnalysis)
async def classify_image(file: UploadFile = File(...)):
    if not (file.content_type or "").lower().startswith("image/"):
        raise HTTPException(400, "Chỉ chấp nhận file ảnh")
    data = await file.read()
    return m.compute_image_scores(data, url="-")

@router.post("/transcribe", response_model=FieldAnalysis)
async def transcribe_and_analyze(file: UploadFile = File(...)):
    if not (file.content_type or "").lower().startswith("audio/"):
        raise HTTPException(400, "Chỉ chấp nhận file audio")
    audio_bytes = await file.read()
    tmp_path = f"/tmp/{file.filename}"
    with open(tmp_path, "wb") as f:
        f.write(audio_bytes)
    result = m.whisper_model().transcribe(tmp_path, language=None)
    text = (result.get("text") or "").strip()
    res = m.compute_text_scores(text)
    res["lang"] = result.get("language") or res.get("lang")
    return res

@router.post("/analyze-post", response_model=AnalysisResponse)
async def analyze_post(req: PostAnalysisRequest):
    text_fields = {}
    image_results = []
    probs = []

    if (req.title or "").strip():
        r = m.compute_text_scores(req.title)
        text_fields["title"] = r
        probs.append(r["harm_probability"])

    if (req.content or "").strip():
        r = m.compute_text_scores(req.content)
        text_fields["content"] = r
        probs.append(r["harm_probability"])

    if req.image_urls:
        for url in req.image_urls:
            data = m.download_image(url)
            if data:
                r = m.compute_image_scores(data, url=url)
                image_results.append(r)
                probs.append(r["harm_probability"])
            else:
                image_results.append({
                    "url": url,
                    "harm_probability": 0.0,
                    "harm_percent": 0,
                    "reasons": [{"label": "download_failed", "score": 0.0}],
                    "top_label": {"label": "download_failed", "score": 0.0},
                    "labels": None,
                    "note": "download_failed"
                })

    overall = m.combine_max(probs)
    return {
        "overall_score": overall,
        "overall_percent": int(round(overall * 100)),
        "text": text_fields or None,
        "images": image_results or None
    }

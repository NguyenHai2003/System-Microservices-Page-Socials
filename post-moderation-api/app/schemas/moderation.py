from typing import Any, Dict, List, Optional
from pydantic import BaseModel

class TextRequest(BaseModel):
    text: str

class FieldAnalysis(BaseModel):
    harm_probability: float
    harm_percent: int
    reasons: List[Dict[str, Any]]
    top_label: Dict[str, Any]
    lang: Optional[str] = None
    translated: Optional[str] = None
    original: Optional[str] = None
    labels: Optional[List[Dict[str, Any]]] = None

class ImageAnalysis(BaseModel):
    url: str
    harm_probability: float
    harm_percent: int
    reasons: List[Dict[str, Any]]
    top_label: Dict[str, Any]
    labels: Optional[List[Dict[str, Any]]] = None
    note: Optional[str] = None

class AnalysisResponse(BaseModel):
    overall_score: float
    overall_percent: int
    text: Optional[Dict[str, FieldAnalysis]] = None
    images: Optional[List[ImageAnalysis]] = None

class PostAnalysisRequest(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    image_urls: Optional[List[str]] = None
    lang_hint: Optional[str] = None
    return_labels: Optional[bool] = False

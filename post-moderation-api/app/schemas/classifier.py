from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field

from app.core.config import settings

class RunRequest(BaseModel):
    batch_size: int = Field(settings.DEFAULT_BATCH_SIZE, ge=1, le=500)
    threshold: float = Field(settings.DEFAULT_THRESHOLD, ge=0.0, le=1.0)
    only_new: bool = True
    dry_run: bool = True
    use_title_weight: float = settings.DEFAULT_USE_TITLE_WEIGHT
    page: int = Field(1, ge=1)

class RunResultItem(BaseModel):
    post_id: int
    title: str
    content_snippet: str
    topk: List[Dict[str, Any]]
    chosen: List[Dict[str, Any]]
    chosen_type_ids: List[int]

class RunResponse(BaseModel):
    page: int
    total: int
    pages: int
    processed: int
    inserted: int
    items: List[RunResultItem]

class ClassifyOneRequest(BaseModel):
    threshold: float = Field(settings.DEFAULT_THRESHOLD, ge=0.0, le=1.0)
    dry_run: bool = True
    use_title_weight: float = settings.DEFAULT_USE_TITLE_WEIGHT

class ClassifyOneResponse(BaseModel):
    post_id: int
    title: str
    content_snippet: str
    topk: List[Dict[str, Any]]
    chosen: List[Dict[str, Any]]
    chosen_type_ids: List[int]
    inserted: int

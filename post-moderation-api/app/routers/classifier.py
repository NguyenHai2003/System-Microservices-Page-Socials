from fastapi import APIRouter, HTTPException, Query
import math, textwrap

from app.core.logging import configure_logging
from app.core.config import settings
from app.db.pool import run_sql_all
from app.ml import zero_shot as z
from app.schemas.classifier import (
    RunRequest, RunResponse, RunResultItem,
    ClassifyOneRequest, ClassifyOneResponse
)

log = configure_logging("router.classifier")
router = APIRouter(prefix="/classifier", tags=["classifier"])

@router.get("/health")
def health():
    db = run_sql_all("SELECT current_database(), current_user;")
    return {"status": "ok", "db": db[0] if db else None, "labels": len(z.labels)}

@router.get("/labels")
def get_labels():
    return [{"type_id": z.label_to_id[l], "type_name": l} for l in z.labels]

@router.get("/posts/preview")
def preview_posts(
    limit: int = Query(10, ge=1, le=200),
    offset: int = Query(0, ge=0),
    threshold: float = Query(settings.DEFAULT_THRESHOLD, ge=0.0, le=1.0),
    use_title_weight: float = Query(settings.DEFAULT_USE_TITLE_WEIGHT),
    only_new: bool = Query(True)
):
    rows = z.fetch_posts(limit, offset, only_new)
    out = []
    for post_id, title, content in rows:
        text = z.build_text(title, content, use_title_weight)
        res = z.classify_text(text, threshold)
        out.append({
            "post_id": post_id,
            "title": (title or "").strip(),
            "content_snippet": textwrap.shorten((content or "").strip(), width=200, placeholder=" …"),
            **res
        })
    return {"count": len(out), "items": out}

@router.post("/run", response_model=RunResponse)
def classify_run(req: RunRequest):
    total = z.count_posts(only_new=req.only_new)
    pages = max(1, math.ceil(total / req.batch_size))
    page = min(req.page, pages)
    offset = (page - 1) * req.batch_size

    rows = z.fetch_posts(req.batch_size, offset, req.only_new)
    items = []
    inserts = []

    for post_id, title, content in rows:
        text = z.build_text(title, content, req.use_title_weight)
        res = z.classify_text(text, req.threshold)
        items.append(RunResultItem(
            post_id=post_id,
            title=(title or "").strip(),
            content_snippet=textwrap.shorten((content or "").strip(), width=200, placeholder=" …"),
            topk=res["topk"],
            chosen=res["chosen"],
            chosen_type_ids=res["chosen_type_ids"]
        ))
        for t in res["chosen_type_ids"]:
            inserts.append((post_id, t))

    inserted = 0
    if not req.dry_run and inserts:
        inserted = z.upsert_post_types(inserts)

    return RunResponse(
        page=page, total=total, pages=pages,
        processed=len(rows), inserted=inserted, items=items
    )

@router.post("/{post_id}", response_model=ClassifyOneResponse)
def classify_one(post_id: int, req: ClassifyOneRequest):
    row = run_sql_all("SELECT p.post_id, p.title, p.content FROM public.posts p WHERE p.post_id=%s;", (post_id,))
    if not row:
        raise HTTPException(status_code=404, detail="post not found")

    _, title, content = row[0]
    text = z.build_text(title, content, req.use_title_weight)
    res = z.classify_text(text, req.threshold)

    inserted = 0
    if not req.dry_run and res["chosen_type_ids"]:
        inserted = z.upsert_post_types([(post_id, t) for t in res["chosen_type_ids"]])

    return ClassifyOneResponse(
        post_id=post_id,
        title=(title or "").strip(),
        content_snippet=textwrap.shorten((content or "").strip(), width=200, placeholder=" …"),
        topk=res["topk"],
        chosen=res["chosen"],
        chosen_type_ids=res["chosen_type_ids"],
        inserted=inserted
    )

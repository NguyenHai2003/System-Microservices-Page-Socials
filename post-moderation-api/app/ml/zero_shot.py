from typing import Any, Dict, List, Optional
import math, textwrap

from psycopg2.extras import execute_values
from transformers import pipeline

from app.core.logging import configure_logging
from app.core.config import settings
from app.db.pool import run_sql_all, run_sql_exec, get_conn, put_conn

log = configure_logging("zero-shot")

clf = None
labels: List[str] = []
label_to_id: Dict[str, int] = {}

def ensure_post_type_table():
    ddl = """
    CREATE TABLE IF NOT EXISTS public.post_type_content (
      post_id BIGINT NOT NULL,
      type_id INT NOT NULL,
      PRIMARY KEY (post_id, type_id)
    );
    """
    run_sql_exec(ddl)

def load_labels():
    global labels, label_to_id
    rows = run_sql_all("SELECT type_id, type_name FROM public.type_content ORDER BY type_id;")
    label_to_id = {name: tid for (tid, name) in rows}
    labels = [name for (_, name) in rows]
    log.info(f"Loaded {len(labels)} labels")

def load_model():
    global clf
    log.info("Loading zero-shot model joeddav/xlm-roberta-large-xnli...")
    clf = pipeline(
        "zero-shot-classification",
        model="joeddav/xlm-roberta-large-xnli",
        device=-1,     # switch to 0 if GPU available
        truncation=True
    )
    log.info("Zero-shot model ready")

def build_text(title: Optional[str], content: Optional[str], use_title_weight: float) -> str:
    t = (title or "").strip()
    c = (content or "").strip()
    if not t:
        return c
    # lightweight boost: repeat title N times, N∈{0,1,2,3} by weight
    n = 0 if use_title_weight <= 0 else min(3, max(1, int(round(use_title_weight * 3))))
    boost = (" " + t) * n
    return f"{t}\n\n{c}{boost}"

def classify_text(text: str, threshold: float) -> Dict[str, Any]:
    res = clf(text, candidate_labels=labels, multi_label=True)
    chosen = [(lab, float(score)) for lab, score in zip(res["labels"], res["scores"]) if float(score) >= threshold]
    chosen_ids = [label_to_id[lab] for (lab, _) in chosen if lab in label_to_id]
    topk_pairs = list(zip(res["labels"], [float(s) for s in res["scores"]]))[:5]
    return {
        "topk": [{"label": l, "score": s} for (l, s) in topk_pairs],
        "chosen": [{"label": l, "score": s, "type_id": label_to_id.get(l)} for (l, s) in chosen],
        "chosen_type_ids": chosen_ids
    }

def fetch_posts(limit: int, offset: int, only_new: bool) -> List[tuple]:
    sql = f"""
    SELECT p.post_id, p.title, p.content
    FROM public.posts p
    WHERE COALESCE(NULLIF(BTRIM(p.content), ''), NULL) IS NOT NULL
      {'AND NOT EXISTS (SELECT 1 FROM public.post_type_content ptc WHERE ptc.post_id = p.post_id)' if only_new else ''}
    ORDER BY p.created_at NULLS LAST, p.post_id
    LIMIT %s OFFSET %s;
    """
    return run_sql_all(sql, (limit, offset))

def count_posts(only_new: bool) -> int:
    sql = f"""
    SELECT COUNT(*)
    FROM public.posts p
    WHERE COALESCE(NULLIF(BTRIM(p.content), ''), NULL) IS NOT NULL
      {'AND NOT EXISTS (SELECT 1 FROM public.post_type_content ptc WHERE ptc.post_id = p.post_id)' if only_new else ''};
    """
    from app.db.pool import run_sql_scalar
    return int(run_sql_scalar(sql) or 0)

def upsert_post_types(pairs: List[tuple]):
    if not pairs:
        return 0
    conn = get_conn()
    try:
        with conn, conn.cursor() as cur:
            execute_values(
                cur,
                """
                INSERT INTO public.post_type_content (post_id, type_id)
                VALUES %s
                ON CONFLICT DO NOTHING
                """,
                pairs,
                template="(%s, %s)"
            )
        return len(pairs)
    finally:
        put_conn(conn)

from typing import Any, List, Optional
from psycopg2.pool import SimpleConnectionPool

# We keep a single global pool instance managed by lifespan
class _PoolState:
    pool: Optional[SimpleConnectionPool] = None

pool_state = _PoolState()  # module-level singleton

def init_pool(dsn: str, minconn: int, maxconn: int):
    pool_state.pool = SimpleConnectionPool(minconn, maxconn, dsn=dsn)

def close_pool():
    if pool_state.pool:
        pool_state.pool.closeall()
        pool_state.pool = None

def get_conn():
    if pool_state.pool is None:
        raise RuntimeError("DB pool not initialized")
    return pool_state.pool.getconn()

def put_conn(conn):
    if pool_state.pool:
        pool_state.pool.putconn(conn)

def run_sql_scalar(sql: str, params: tuple = ()) -> Any:
    conn = get_conn()
    try:
        with conn, conn.cursor() as cur:
            cur.execute(sql, params)
            row = cur.fetchone()
        return row[0] if row else None
    finally:
        put_conn(conn)

def run_sql_all(sql: str, params: tuple = ()) -> List[tuple]:
    conn = get_conn()
    try:
        with conn, conn.cursor() as cur:
            cur.execute(sql, params)
            return cur.fetchall()
    finally:
        put_conn(conn)

def run_sql_exec(sql: str, params: tuple = ()):
    conn = get_conn()
    try:
        with conn, conn.cursor() as cur:
            cur.execute(sql, params)
            conn.commit()
    finally:
        put_conn(conn)

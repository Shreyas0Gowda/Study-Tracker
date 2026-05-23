from backend.database import get_db_connection

def get_db():
    conn = get_db_connection()
    try:
        yield conn
    finally:
        conn.close()

def get_current_user_id() -> int:
    # Hardcoded user ID for a simplified beginner-friendly single-tenant setup
    return 1

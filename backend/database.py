import psycopg2
from psycopg2.extras import RealDictCursor
from backend.config import DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME
import time
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def get_db_connection():
    while True:
        try:
            conn = psycopg2.connect(
                host=DB_HOST,
                database=DB_NAME,
                user=DB_USER,
                password=DB_PASSWORD,
                port=DB_PORT,
                cursor_factory=RealDictCursor
            )
            return conn
        except Exception as error:
            logger.error(f"Connecting to database failed. Make sure PostgreSQL is running and the database '{DB_NAME}' exists: {error}")
            time.sleep(2)

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    with open("backend/schema.sql", "r") as f:
        cursor.execute(f.read())
    conn.commit()
    cursor.close()
    conn.close()
    logger.info("Database schema initialized successfully.")

from fastapi import APIRouter, Depends
from typing import List
from backend.models import Category
from backend.dependencies import get_db

router = APIRouter()

@router.get("/", response_model=List[Category])
def get_categories(conn=Depends(get_db)):
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM categories ORDER BY name ASC")
    categories = cursor.fetchall()
    cursor.close()
    return categories

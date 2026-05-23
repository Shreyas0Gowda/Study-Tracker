from fastapi import APIRouter, Depends, HTTPException
from typing import List
from backend.models import AISuggestion, AISuggestionCreate
from backend.dependencies import get_db, get_current_user_id

router = APIRouter()

@router.get("/", response_model=List[AISuggestion])
def get_suggestions(conn=Depends(get_db), user_id: int = Depends(get_current_user_id)):
    cursor = conn.cursor()
    cursor.execute("""
        SELECT s.*, t.title as task_title 
        FROM ai_suggestions s 
        LEFT JOIN tasks t ON s.task_id = t.id 
        WHERE s.user_id = %s 
        ORDER BY s.created_at DESC
    """, (user_id,))
    items = cursor.fetchall()
    cursor.close()
    return items

@router.post("/", response_model=AISuggestion)
def create_suggestion(req: AISuggestionCreate, conn=Depends(get_db), user_id: int = Depends(get_current_user_id)):
    # Mock AI Suggestion Logic based on task title/details or just standard text.
    mocked_suggestion = req.suggestion_text + "\n[Mocked AI suggestion based on context]"
    
    cursor = conn.cursor()
    cursor.execute(
        """
        INSERT INTO ai_suggestions (user_id, task_id, suggestion_text)
        VALUES (%s, %s, %s)
        RETURNING *
        """,
        (user_id, req.task_id, mocked_suggestion)
    )
    new_item = cursor.fetchone()
    conn.commit()
    cursor.close()
    return new_item

@router.delete("/{id}")
def delete_suggestion(id: int, conn=Depends(get_db), user_id: int = Depends(get_current_user_id)):
    cursor = conn.cursor()
    cursor.execute("DELETE FROM ai_suggestions WHERE id = %s AND user_id = %s RETURNING id", (id, user_id))
    deleted = cursor.fetchone()
    conn.commit()
    cursor.close()
    if not deleted:
        raise HTTPException(status_code=404, detail="Suggestion not found")
    return {"status": "success"}

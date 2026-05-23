from fastapi import APIRouter, Depends, HTTPException
from typing import List
from backend.models import StudySession, StudySessionCreate, StudySessionUpdate
from backend.dependencies import get_db, get_current_user_id

router = APIRouter()

@router.get("/", response_model=List[StudySession])
def get_sessions(conn=Depends(get_db), user_id: int = Depends(get_current_user_id)):
    cursor = conn.cursor()
    cursor.execute("""
        SELECT s.*, t.title as task_title 
        FROM study_sessions s 
        JOIN tasks t ON s.task_id = t.id 
        WHERE s.user_id = %s 
        ORDER BY s.session_date DESC, s.created_at DESC
    """, (user_id,))
    sessions = cursor.fetchall()
    cursor.close()
    return sessions

@router.post("/", response_model=StudySession)
def create_session(session: StudySessionCreate, conn=Depends(get_db), user_id: int = Depends(get_current_user_id)):
    cursor = conn.cursor()
    cursor.execute(
        """
        INSERT INTO study_sessions (user_id, task_id, duration_minutes, session_date, notes)
        VALUES (%s, %s, %s, %s, %s)
        RETURNING *
        """,
        (user_id, session.task_id, session.duration_minutes, session.session_date, session.notes)
    )
    new_session = cursor.fetchone()
    conn.commit()
    cursor.close()
    return new_session

@router.delete("/{session_id}")
def delete_session(session_id: int, conn=Depends(get_db), user_id: int = Depends(get_current_user_id)):
    cursor = conn.cursor()
    cursor.execute("DELETE FROM study_sessions WHERE id = %s AND user_id = %s RETURNING id", (session_id, user_id))
    deleted = cursor.fetchone()
    conn.commit()
    cursor.close()
    if not deleted:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"status": "success"}

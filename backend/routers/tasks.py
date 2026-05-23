from fastapi import APIRouter, Depends, HTTPException
from typing import List
from backend.models import Task, TaskCreate, TaskUpdate
from backend.dependencies import get_db, get_current_user_id

router = APIRouter()

def log_progress(cursor, user_id, task_id, action, details=None):
    cursor.execute(
        "INSERT INTO progress_logs (user_id, task_id, action, details) VALUES (%s, %s, %s, %s)",
        (user_id, task_id, action, details)
    )

@router.get("/", response_model=List[Task])
def get_tasks(conn=Depends(get_db), user_id: int = Depends(get_current_user_id)):
    cursor = conn.cursor()
    cursor.execute("""
        SELECT t.*, c.name as category_name 
        FROM tasks t
        LEFT JOIN categories c ON t.category_id = c.id
        WHERE t.user_id = %s 
        ORDER BY t.created_at DESC
    """, (user_id,))
    tasks = cursor.fetchall()
    cursor.close()
    return tasks

@router.post("/", response_model=Task)
def create_task(task: TaskCreate, conn=Depends(get_db), user_id: int = Depends(get_current_user_id)):
    cursor = conn.cursor()
    cursor.execute(
        """
        INSERT INTO tasks (user_id, category_id, title, description, priority, status, due_date, completed)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        RETURNING *
        """,
        (user_id, task.category_id, task.title, task.description, task.priority, task.status, task.due_date, task.completed)
    )
    new_task = cursor.fetchone()
    
    log_progress(cursor, user_id, new_task['id'], 'created', f"Task '{new_task['title']}' created.")
    
    conn.commit()
    cursor.close()
    return new_task

@router.put("/{task_id}", response_model=Task)
def update_task(task_id: int, task: TaskUpdate, conn=Depends(get_db), user_id: int = Depends(get_current_user_id)):
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM tasks WHERE id = %s AND user_id = %s", (task_id, user_id))
    existing = cursor.fetchone()
    if not existing:
        raise HTTPException(status_code=404, detail="Task not found")
        
    update_fields = []
    values = []
    task_dict = task.model_dump(exclude_unset=True)
    
    action = 'updated'
    details = f"Task '{existing['title']}' updated."
    
    if 'completed' in task_dict and task_dict['completed'] and not existing['completed']:
        action = 'completed'
        details = f"Task '{existing['title']}' marked as completed."
        
    for k, v in task_dict.items():
        update_fields.append(f"{k} = %s")
        values.append(v)
        
    if not update_fields:
        return existing
        
    values.extend([task_id, user_id])
    query = f"UPDATE tasks SET {', '.join(update_fields)} WHERE id = %s AND user_id = %s RETURNING *"
    
    cursor.execute(query, tuple(values))
    updated_task = cursor.fetchone()
    
    log_progress(cursor, user_id, task_id, action, details)
    
    conn.commit()
    cursor.close()
    return updated_task

@router.delete("/{task_id}")
def delete_task(task_id: int, conn=Depends(get_db), user_id: int = Depends(get_current_user_id)):
    cursor = conn.cursor()
    cursor.execute("SELECT title FROM tasks WHERE id = %s AND user_id = %s", (task_id, user_id))
    existing = cursor.fetchone()
    if not existing:
        raise HTTPException(status_code=404, detail="Task not found")
        
    cursor.execute("DELETE FROM tasks WHERE id = %s AND user_id = %s RETURNING id", (task_id, user_id))
    deleted = cursor.fetchone()
    
    # We can still log it without task_id since task is gone (or task_id becomes null due to SET NULL)
    log_progress(cursor, user_id, None, 'deleted', f"Task '{existing['title']}' deleted.")
    
    conn.commit()
    cursor.close()
    return {"status": "success", "deleted_id": task_id}

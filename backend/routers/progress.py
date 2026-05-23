from fastapi import APIRouter, Depends
from backend.dependencies import get_db, get_current_user_id

router = APIRouter()

@router.get("/dashboard-stats")
def get_dashboard_stats(conn=Depends(get_db), user_id: int = Depends(get_current_user_id)):
    cursor = conn.cursor()
    
    # Task stats
    cursor.execute("SELECT COUNT(*) FROM tasks WHERE user_id = %s", (user_id,))
    total_tasks = cursor.fetchone()['count']
    
    cursor.execute("SELECT COUNT(*) FROM tasks WHERE user_id = %s AND completed = TRUE", (user_id,))
    completed_tasks = cursor.fetchone()['count']
    
    pending_tasks = total_tasks - completed_tasks
    progress_percentage = round((completed_tasks / total_tasks * 100) if total_tasks > 0 else 0)
    
    # Session count for today
    cursor.execute("SELECT COUNT(*) FROM study_sessions WHERE user_id = %s AND session_date = CURRENT_DATE", (user_id,))
    today_sessions = cursor.fetchone()['count']

    cursor.close()
    return {
        "total_tasks": total_tasks,
        "completed_tasks": completed_tasks,
        "pending_tasks": pending_tasks,
        "progress_percentage": progress_percentage,
        "today_sessions": today_sessions
    }

from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, date

# --- Users ---
class UserBase(BaseModel):
    name: str
    email: str

class User(UserBase):
    id: int
    password_hash: str
    created_at: datetime

# --- Categories ---
class Category(BaseModel):
    id: int
    name: str
    created_at: datetime

# --- Tasks ---
class TaskBase(BaseModel):
    category_id: Optional[int] = None
    title: str
    description: Optional[str] = None
    priority: str = "medium"
    status: str = "pending"
    due_date: Optional[date] = None
    completed: bool = False

class TaskCreate(TaskBase):
    pass

class TaskUpdate(BaseModel):
    category_id: Optional[int] = None
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    due_date: Optional[date] = None
    completed: Optional[bool] = None

class Task(TaskBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime
    category_name: Optional[str] = None # Added for convenience in UI

# --- Study Sessions ---
class StudySessionBase(BaseModel):
    task_id: int
    duration_minutes: int
    session_date: Optional[date] = None
    notes: Optional[str] = None

class StudySessionCreate(StudySessionBase):
    pass

class StudySessionUpdate(BaseModel):
    task_id: Optional[int] = None
    duration_minutes: Optional[int] = None
    session_date: Optional[date] = None
    notes: Optional[str] = None

class StudySession(StudySessionBase):
    id: int
    user_id: int
    created_at: datetime
    task_title: Optional[str] = None # Added for convenience in UI

# --- Progress Logs ---
class ProgressLogCreate(BaseModel):
    task_id: Optional[int] = None
    action: str
    details: Optional[str] = None

class ProgressLog(ProgressLogCreate):
    id: int
    user_id: int
    created_at: datetime

# --- AI Suggestions ---
class AISuggestionCreate(BaseModel):
    task_id: Optional[int] = None
    suggestion_text: str

class AISuggestion(AISuggestionCreate):
    id: int
    user_id: int
    created_at: datetime
    task_title: Optional[str] = None

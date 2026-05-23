import os
import sys

# Add parent directory to path so we can run this script directly
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from backend.database import get_db_connection, init_db
from datetime import datetime, timedelta, date

def seed_data():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Check if user exists
    cursor.execute("SELECT id FROM users WHERE email = 'student@example.com'")
    user = cursor.fetchone()
    
    if not user:
        print("Seeding data...")
        # Insert User
        cursor.execute(
            "INSERT INTO users (name, email, password_hash) VALUES (%s, %s, %s) RETURNING id",
            ('Test Student', 'student@example.com', 'fakehash123')
        )
        user_id = cursor.fetchone()['id']
        
        # Get Categories
        cursor.execute("SELECT id, name FROM categories")
        categories = {row['name']: row['id'] for row in cursor.fetchall()}
        
        # Insert Tasks
        cursor.execute(
            """INSERT INTO tasks (user_id, category_id, title, description, priority, due_date) 
               VALUES (%s, %s, %s, %s, %s, %s) RETURNING id""",
            (user_id, categories.get('Python'), 'Build Web API', 'Use FastAPI', 'high', date.today())
        )
        task_1 = cursor.fetchone()['id']
        
        cursor.execute(
            """INSERT INTO tasks (user_id, category_id, title, description, priority, due_date) 
               VALUES (%s, %s, %s, %s, %s, %s) RETURNING id""",
            (user_id, categories.get('DBMS'), 'Design Schema', 'Create tables', 'medium', date.today() + timedelta(days=2))
        )
        task_2 = cursor.fetchone()['id']
        
        # Insert Study Session
        cursor.execute(
            """INSERT INTO study_sessions (user_id, task_id, duration_minutes, session_date, notes) 
               VALUES (%s, %s, %s, %s, %s)""",
            (user_id, task_1, 60, date.today(), 'Studied Pydantic validation.')
        )
        
        # Insert AI Suggestion
        cursor.execute(
            """INSERT INTO ai_suggestions (user_id, task_id, suggestion_text) 
               VALUES (%s, %s, %s)""",
            (user_id, task_1, 'Consider using standard type hints with Pydantic for cleaner code.')
        )
        
        conn.commit()
        print("Data seeded successfully!")
    else:
        print("Data already exists. Skipping seed.")
        
    cursor.close()
    conn.close()

if __name__ == "__main__":
    print("Initializing Database...")
    init_db()
    seed_data()

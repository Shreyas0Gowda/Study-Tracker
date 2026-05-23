import { ApiService } from './api.js';

async function loadDashboard() {
    try {
        const stats = await ApiService.get('/progress/dashboard-stats');
        
        document.getElementById('stat-pending-tasks')!.textContent = stats.pending_tasks;
        document.getElementById('stat-completed-tasks')!.textContent = stats.completed_tasks;
        document.getElementById('stat-progress')!.textContent = `${stats.progress_percentage}%`;
        document.getElementById('stat-today-sessions')!.textContent = stats.today_sessions;

        loadRecentTasks();
        loadTodaySessions();
    } catch (error) {
        console.error("Failed to load dashboard stats", error);
    }
}

async function loadRecentTasks() {
    const tbody = document.getElementById('recent-tasks-list');
    if (!tbody) return;
    
    try {
        const tasks = await ApiService.get('/tasks/');
        const recent = tasks.slice(0, 5);
        
        if (recent.length === 0) {
            tbody.innerHTML = `<tr><td colspan="3" class="text-muted">No tasks available.</td></tr>`;
            return;
        }

        tbody.innerHTML = recent.map((task: any) => `
            <tr>
                <td>${task.title}</td>
                <td><span class="badge badge-${task.priority}">${task.priority}</span></td>
                <td><span class="badge badge-${task.status === 'completed' ? 'success' : task.status}">${task.status}</span></td>
            </tr>
        `).join('');
    } catch (error) {
        tbody.innerHTML = `<tr><td colspan="3" class="text-danger">Failed to load tasks</td></tr>`;
    }
}

async function loadTodaySessions() {
    const tbody = document.getElementById('today-sessions-list');
    if (!tbody) return;
    
    try {
        const sessions = await ApiService.get('/sessions/');
        const todayStr = new Date().toISOString().split('T')[0];
        const recent = sessions.filter((s:any) => s.session_date === todayStr).slice(0, 5);
        
        if (recent.length === 0) {
            tbody.innerHTML = `<tr><td colspan="2" class="text-muted">No sessions logged today.</td></tr>`;
            return;
        }

        tbody.innerHTML = recent.map((item: any) => {
            return `
            <tr>
                <td><strong>${item.task_title}</strong></td>
                <td>${item.duration_minutes} min</td>
            </tr>
        `}).join('');
    } catch (error) {
        tbody.innerHTML = `<tr><td colspan="2" class="text-danger">Failed to load sessions</td></tr>`;
    }
}

document.addEventListener('DOMContentLoaded', loadDashboard);

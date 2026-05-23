import { ApiService, setupModal, closeModal } from './api.js';

let allSessions: any[] = [];
let allTasks: any[] = [];

async function loadTasks() {
    try {
        allTasks = await ApiService.get('/tasks/');
        const select = document.getElementById('session-task') as HTMLSelectElement;
        if(select) {
            const options = allTasks.map(t => `<option value="${t.id}">${t.title}</option>`).join('');
            select.innerHTML = `<option value="">-- Select a Task --</option>${options}`;
        }
    } catch (error) {
        console.error("Failed to load tasks for dropdown");
    }
}

async function loadSessions() {
    const tbody = document.getElementById('sessions-list');
    if (!tbody) return;
    
    try {
        allSessions = await ApiService.get('/sessions/');
        renderSessions();
    } catch (error) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-danger">Failed to load sessions</td></tr>`;
    }
}

function renderSessions() {
    const tbody = document.getElementById('sessions-list');
    if (!tbody) return;
    
    if (allSessions.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-muted" style="text-align:center;">No sessions logged. Click "Log Session" to add one.</td></tr>`;
        return;
    }

    tbody.innerHTML = allSessions.map(item => {
        const date = new Date(item.session_date).toLocaleDateString();
        
        return `
        <tr>
            <td>${date}</td>
            <td><strong>${item.task_title}</strong></td>
            <td>${item.duration_minutes}</td>
            <td><small>${item.notes || '-'}</small></td>
            <td>
                <button class="btn btn-icon btn-danger" onclick="window.deleteSession(${item.id})"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>
    `}).join('');
}

async function handleSessionSubmit(e: Event) {
    e.preventDefault();
    const taskVal = (document.getElementById('session-task') as HTMLSelectElement).value;
    if(!taskVal) {
        alert("Please select a task.");
        return;
    }

    const itemData = {
        task_id: parseInt(taskVal),
        session_date: (document.getElementById('session-date') as HTMLInputElement).value,
        duration_minutes: parseInt((document.getElementById('session-duration') as HTMLInputElement).value),
        notes: (document.getElementById('session-notes') as HTMLTextAreaElement).value
    };

    try {
        await ApiService.post('/sessions/', itemData);
        closeModal('session-modal');
        loadSessions();
    } catch (error) {
        alert("Error logging session");
    }
}

(window as any).deleteSession = async (id: number) => {
    if (confirm("Delete this session record?")) {
        await ApiService.delete(`/sessions/${id}`);
        loadSessions();
    }
};

document.addEventListener('DOMContentLoaded', () => {
    setupModal('session-modal', 'btn-add-session', 'btn-close-session-modal', 'session-form');
    document.getElementById('session-form')?.addEventListener('submit', handleSessionSubmit);
    
    const today = new Date();
    today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    const dateInput = document.getElementById('session-date') as HTMLInputElement;
    if(dateInput) dateInput.value = today.toISOString().split('T')[0];

    loadTasks();
    loadSessions();
});

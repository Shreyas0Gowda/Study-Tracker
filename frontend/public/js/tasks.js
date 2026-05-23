import { ApiService, setupModal, closeModal } from './api.js';
let allTasks = [];
let categories = [];
async function loadCategories() {
    try {
        categories = await ApiService.get('/categories/');
        const select = document.getElementById('task-category');
        if (select) {
            const options = categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
            select.innerHTML = `<option value="">None</option>${options}`;
        }
    }
    catch (error) {
        console.error("Failed to load categories");
    }
}
async function loadTasks() {
    const tbody = document.getElementById('tasks-list');
    if (!tbody)
        return;
    try {
        allTasks = await ApiService.get('/tasks/');
        renderTasks();
    }
    catch (error) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-danger">Failed to load tasks</td></tr>`;
    }
}
function renderTasks() {
    const tbody = document.getElementById('tasks-list');
    if (!tbody)
        return;
    if (allTasks.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-muted" style="text-align:center;">No tasks found. Click "New Task" to create one.</td></tr>`;
        return;
    }
    tbody.innerHTML = allTasks.map(task => {
        const dueDate = task.due_date ? new Date(task.due_date).toLocaleDateString() : '-';
        const checked = task.completed ? 'checked' : '';
        const titleClass = task.completed ? 'text-muted' : '';
        const styleText = task.completed ? 'text-decoration: line-through;' : '';
        return `
        <tr>
            <td>
                <input type="checkbox" onchange="window.toggleTaskStatus(${task.id}, this.checked)" ${checked} style="transform: scale(1.2); cursor:pointer;">
            </td>
            <td><strong class="${titleClass}" style="${styleText}">${task.title}</strong></td>
            <td>${task.category_name || '-'}</td>
            <td><span class="badge badge-${task.priority}">${task.priority}</span></td>
            <td><span class="badge badge-${task.status === 'completed' ? 'success' : task.status}">${task.status}</span></td>
            <td>${dueDate}</td>
            <td>
                <button class="btn btn-icon btn-secondary" onclick="window.editTask(${task.id})"><i class="fa-solid fa-pen"></i></button>
                <button class="btn btn-icon btn-danger" onclick="window.deleteTask(${task.id})"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>
    `;
    }).join('');
}
async function handleTaskSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('task-id').value;
    const catVal = document.getElementById('task-category').value;
    const taskData = {
        title: document.getElementById('task-title').value,
        description: document.getElementById('task-desc').value,
        priority: document.getElementById('task-priority').value,
        category_id: catVal ? parseInt(catVal) : null,
        due_date: document.getElementById('task-due-date').value || null,
        status: document.getElementById('task-status').value,
        completed: document.getElementById('task-status').value === 'completed'
    };
    try {
        if (id) {
            await ApiService.put(`/tasks/${id}`, taskData);
        }
        else {
            await ApiService.post('/tasks/', taskData);
        }
        closeModal('task-modal');
        loadTasks();
    }
    catch (error) {
        alert("Error saving task");
    }
}
window.deleteTask = async (id) => {
    if (confirm("Are you sure you want to delete this task?")) {
        await ApiService.delete(`/tasks/${id}`);
        loadTasks();
    }
};
window.toggleTaskStatus = async (id, isCompleted) => {
    const status = isCompleted ? 'completed' : 'pending';
    await ApiService.put(`/tasks/${id}`, { completed: isCompleted, status: status });
    loadTasks();
};
window.editTask = (id) => {
    const task = allTasks.find(t => t.id === id);
    if (!task)
        return;
    document.getElementById('task-id').value = task.id;
    document.getElementById('task-title').value = task.title;
    document.getElementById('task-desc').value = task.description || '';
    document.getElementById('task-priority').value = task.priority;
    document.getElementById('task-category').value = task.category_id || '';
    document.getElementById('task-status').value = task.status;
    document.getElementById('task-due-date').value = task.due_date || '';
    document.getElementById('task-modal-title').textContent = "Edit Task";
    document.getElementById('task-modal').classList.add('active');
};
document.addEventListener('DOMContentLoaded', () => {
    setupModal('task-modal', 'btn-add-task', 'btn-close-task-modal', 'task-form');
    document.getElementById('btn-add-task')?.addEventListener('click', () => {
        document.getElementById('task-modal-title').textContent = "Add Task";
        document.getElementById('task-id').value = '';
    });
    document.getElementById('task-form')?.addEventListener('submit', handleTaskSubmit);
    loadCategories();
    loadTasks();
});

import { ApiService, setupModal, closeModal } from './api.js';

let allSuggestions: any[] = [];
let allTasks: any[] = [];

async function loadTasks() {
    try {
        allTasks = await ApiService.get('/tasks/');
        const select = document.getElementById('suggestion-task') as HTMLSelectElement;
        if(select) {
            const options = allTasks.map(t => `<option value="${t.id}">${t.title}</option>`).join('');
            select.innerHTML = `<option value="">General Tip (No specific task)</option>${options}`;
        }
    } catch (error) {
        console.error("Failed to load tasks");
    }
}

async function loadSuggestions() {
    const tbody = document.getElementById('suggestions-list');
    if (!tbody) return;
    
    try {
        allSuggestions = await ApiService.get('/suggestions/');
        renderSuggestions();
    } catch (error) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-danger">Failed to load suggestions</td></tr>`;
    }
}

function renderSuggestions() {
    const tbody = document.getElementById('suggestions-list');
    if (!tbody) return;
    
    if (allSuggestions.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-muted" style="text-align:center;">No suggestions generated yet.</td></tr>`;
        return;
    }

    tbody.innerHTML = allSuggestions.map(item => {
        const created = new Date(item.created_at).toLocaleDateString();
        
        return `
        <tr>
            <td><strong>${item.task_title || 'General'}</strong></td>
            <td>${item.suggestion_text.substring(0, 80)}...</td>
            <td>${created}</td>
            <td>
                <button class="btn btn-icon btn-secondary" onclick="window.viewSuggestion(${item.id})"><i class="fa-solid fa-eye"></i></button>
                <button class="btn btn-icon btn-danger" onclick="window.deleteSuggestion(${item.id})"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>
    `}).join('');
}

async function handleSuggestionSubmit(e: Event) {
    e.preventDefault();
    
    const taskVal = (document.getElementById('suggestion-task') as HTMLSelectElement).value;
    const context = (document.getElementById('suggestion-context') as HTMLTextAreaElement).value;
    
    const reqData = {
        task_id: taskVal ? parseInt(taskVal) : null,
        suggestion_text: context ? context : "Provide me a tip."
    };

    try {
        const btn = document.querySelector('#suggestion-form button[type="submit"]') as HTMLButtonElement;
        const originalText = btn.innerHTML;
        btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Generating...`;
        btn.disabled = true;

        const newItem = await ApiService.post('/suggestions/', reqData);
        
        btn.innerHTML = originalText;
        btn.disabled = false;
        
        // Show result
        const resultContainer = document.getElementById('suggestion-result-container');
        const resultText = document.getElementById('suggestion-result-text');
        if(resultContainer && resultText) {
            resultContainer.classList.remove('d-none');
            resultText.textContent = newItem.suggestion_text;
        }
        
        loadSuggestions();
    } catch (error) {
        alert("Error generating suggestion");
    }
}

(window as any).deleteSuggestion = async (id: number) => {
    if (confirm("Delete this suggestion?")) {
        await ApiService.delete(`/suggestions/${id}`);
        loadSuggestions();
    }
};

(window as any).viewSuggestion = (id: number) => {
    const item = allSuggestions.find(t => t.id === id);
    if (!item) return;
    alert(`Task: ${item.task_title || 'General'}\n\nSuggestion:\n${item.suggestion_text}`);
};

document.addEventListener('DOMContentLoaded', () => {
    setupModal('suggestion-modal', 'btn-add-suggestion', 'btn-close-suggestion-modal', 'suggestion-form');
    document.getElementById('btn-add-suggestion')?.addEventListener('click', () => {
        document.getElementById('suggestion-result-container')?.classList.add('d-none');
    });
    document.getElementById('suggestion-form')?.addEventListener('submit', handleSuggestionSubmit);
    
    loadTasks();
    loadSuggestions();
});

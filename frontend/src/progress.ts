import { ApiService } from './api.js';

async function loadProgress() {
    try {
        const stats = await ApiService.get('/progress/dashboard-stats');
        
        document.getElementById('prog-total')!.textContent = stats.total_tasks;
        document.getElementById('prog-completed')!.textContent = stats.completed_tasks;
        document.getElementById('prog-rate')!.textContent = `${stats.progress_percentage}%`;

    } catch (error) {
        console.error("Failed to load progress stats", error);
    }
}

document.addEventListener('DOMContentLoaded', loadProgress);

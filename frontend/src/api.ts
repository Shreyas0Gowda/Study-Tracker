const API_BASE_URL = 'http://127.0.0.1:8000/api';

export class ApiService {
    static async get(endpoint: string) {
        const response = await fetch(`${API_BASE_URL}${endpoint}`);
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json();
    }

    static async post(endpoint: string, data: any) {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json();
    }

    static async put(endpoint: string, data: any) {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json();
    }

    static async delete(endpoint: string) {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'DELETE'
        });
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json();
    }
}

// Global Modal Handlers
export function setupModal(modalId: string, openBtnId: string, closeBtnId: string, resetFormId: string = '') {
    const modal = document.getElementById(modalId);
    const openBtn = document.getElementById(openBtnId);
    const closeBtn = document.getElementById(closeBtnId);
    
    if (openBtn && modal) {
        openBtn.addEventListener('click', () => {
            if(resetFormId) {
                const form = document.getElementById(resetFormId) as HTMLFormElement;
                if(form) form.reset();
            }
            modal.classList.add('active');
        });
    }
    
    if (closeBtn && modal) {
        closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    }
    
    return modal;
}

export function closeModal(modalId: string) {
    const modal = document.getElementById(modalId);
    if(modal) modal.classList.remove('active');
}

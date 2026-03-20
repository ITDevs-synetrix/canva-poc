const API_BASE_URL = 'http://127.0.0.1:3000';

class CanvaAPI {
    constructor() {
        this.baseUrl = API_BASE_URL;
    }

    // Helper method for making requests
    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const config = {
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                const error = {
                    status: response.status,
                    message: data.error || 'Request failed',
                    details: data.details
                };

                // If unauthorized, suggest reconnecting
                if (response.status === 401) {
                    error.message = 'Session expired. Please reconnect to Canva.';
                    error.needsReauth = true;
                }

                throw error;
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Auth endpoints
    async getAuthUrl() {
        return this.request('/auth/login');
    }

    async getAuthStatus() {
        return this.request('/auth/status');
    }

    async logout() {
        return this.request('/auth/logout', { method: 'POST' });
    }

    async refreshToken() {
        return this.request('/auth/refresh', { method: 'POST' });
    }

    // Designs endpoints
    async getDesigns(params = {}) {
        const query = new URLSearchParams(params).toString();
        const endpoint = query ? `/api/designs?${query}` : '/api/designs';
        return this.request(endpoint);
    }

    async getDesign(id) {
        return this.request(`/api/designs/${id}`);
    }

    async createDesign(data) {
        return this.request('/api/designs', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    // Templates endpoints
    async getTemplates(params = {}) {
        const query = new URLSearchParams(params).toString();
        const endpoint = query ? `/api/templates?${query}` : '/api/templates';
        return this.request(endpoint);
    }

    async getTemplate(id) {
        return this.request(`/api/templates/${id}`);
    }

    async getTemplateDataset(id) {
        return this.request(`/api/templates/${id}/dataset`);
    }

    // Autofill endpoints
    async createAutofill(data) {
        return this.request('/api/autofill', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async getAutofillJob(id) {
        return this.request(`/api/autofill/${id}`);
    }

    // Export endpoints
    async createExport(data) {
        return this.request('/api/exports', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async getExportJob(id) {
        return this.request(`/api/exports/${id}`);
    }

    // Folders endpoints
    async getFolders() {
        return this.request('/api/folders');
    }

    async getFolder(id) {
        return this.request(`/api/folders/${id}`);
    }

    // Polling helper for async jobs
    async pollJob(getJobFn, jobId, maxAttempts = 30, interval = 2000) {
        let attempts = 0;

        return new Promise((resolve, reject) => {
            const poll = async () => {
                try {
                    const job = await getJobFn(jobId);

                    if (job.job && job.job.status === 'success') {
                        resolve(job);
                    } else if (job.job && job.job.status === 'failed') {
                        reject(new Error(job.job.error || 'Job failed'));
                    } else if (attempts >= maxAttempts) {
                        reject(new Error('Job polling timeout'));
                    } else {
                        attempts++;
                        setTimeout(poll, interval);
                    }
                } catch (error) {
                    reject(error);
                }
            };

            poll();
        });
    }
}

const api = new CanvaAPI();

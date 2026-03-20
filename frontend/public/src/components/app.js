class CanvaPOCApp {
    constructor() {
        this.authenticated = false;
        this.designs = [];
        this.templates = [];
        this.selectedTemplate = null;
        this.init();
    }

    async init() {
        // Check URL params for auth callback
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('auth') === 'success') {
            ui.success('Successfully authenticated with Canva!');
            window.history.replaceState({}, document.title, '/');
        } else if (urlParams.get('auth') === 'error') {
            ui.error('Authentication failed: ' + urlParams.get('message'));
            window.history.replaceState({}, document.title, '/');
        }

        // Check auth status
        await this.checkAuthStatus();

        // Setup event listeners
        this.setupEventListeners();

        // Setup tabs
        this.setupTabs();
    }

    async checkAuthStatus() {
        try {
            const status = await api.getAuthStatus();
            this.authenticated = status.authenticated;

            if (this.authenticated) {
                this.showDashboard(status.user);
                await this.loadDesigns();
                await this.loadTemplates();
            } else {
                this.showLogin();
            }
        } catch (error) {
            console.error('Auth status check failed:', error);
            this.showLogin();
        }
    }

    showLogin() {
        ui.hide('dashboard-section');
        ui.show('login-section');
    }

    showDashboard(user) {
        ui.hide('login-section');
        ui.show('dashboard-section');

        // Update auth status display
        const authStatus = document.getElementById('auth-status');
        if (user && user.display_name) {
            authStatus.innerHTML = `
                <span>Welcome, ${ui.truncate(user.display_name, 20)}</span>
                <button id="reconnect-btn" class="btn btn-secondary">Reconnect</button>
                <button id="logout-btn" class="btn btn-danger">Logout</button>
            `;
            // Add listeners
            document.getElementById('reconnect-btn').addEventListener('click', () => this.reconnect());
            document.getElementById('logout-btn').addEventListener('click', () => this.logout());
        }
    }

    setupEventListeners() {
        // Login button
        const loginBtn = document.getElementById('login-btn');
        if (loginBtn) {
            loginBtn.addEventListener('click', () => this.login());
        }

        // Refresh buttons
        document.getElementById('refresh-designs')?.addEventListener('click', () => this.loadDesigns());
        document.getElementById('refresh-templates')?.addEventListener('click', () => this.loadTemplates());

        // Autofill
        document.getElementById('autofill-template-select')?.addEventListener('change', (e) => this.onTemplateSelect(e));
        document.getElementById('create-autofill')?.addEventListener('click', () => this.createAutofill());

        // Export
        document.getElementById('create-export')?.addEventListener('click', () => this.createExport());
    }

    setupTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabName = btn.getAttribute('data-tab');
                this.switchTab(tabName);
            });
        });
    }

    switchTab(tabName) {
        // Update buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.getAttribute('data-tab') === tabName) {
                btn.classList.add('active');
            }
        });

        // Update content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}-tab`)?.classList.add('active');
    }

    async login() {
        try {
            ui.showLoading();
            const { authUrl } = await api.getAuthUrl();
            window.location.href = authUrl;
        } catch (error) {
            ui.hideLoading();
            ui.error('Failed to initiate login');
            console.error('Login error:', error);
        }
    }

    async logout() {
        try {
            ui.showLoading();
            await api.logout();
            ui.hideLoading();
            ui.success('Logged out successfully');
            this.authenticated = false;
            this.showLogin();
        } catch (error) {
            ui.hideLoading();
            ui.error('Logout failed');
            console.error('Logout error:', error);
        }
    }

    async reconnect() {
        try {
            ui.showLoading();
            ui.info('Reconnecting to Canva...');
            const { authUrl } = await api.getAuthUrl();
            window.location.href = authUrl;
        } catch (error) {
            ui.hideLoading();
            ui.error('Failed to reconnect');
            console.error('Reconnect error:', error);
        }
    }

    async loadDesigns() {
        try {
            ui.showLoading();
            const response = await api.getDesigns();
            this.designs = response.items || [];

            const container = document.getElementById('designs-list');
            if (this.designs.length === 0) {
                container.innerHTML = ui.createEmptyState('No designs found');
            } else {
                container.innerHTML = this.designs.map(design => this.renderDesignCard(design)).join('');

                // Populate export dropdown
                this.populateDesignDropdown();
            }

            ui.hideLoading();
        } catch (error) {
            ui.hideLoading();
            ui.error('Failed to load designs');
            console.error('Load designs error:', error);
        }
    }

    async loadTemplates() {
        try {
            ui.showLoading();
            const response = await api.getTemplates();
            this.templates = response.items || [];

            const container = document.getElementById('templates-list');
            if (this.templates.length === 0) {
                container.innerHTML = ui.createEmptyState('No brand templates found');
            } else {
                container.innerHTML = this.templates.map(template => this.renderTemplateCard(template)).join('');

                // Populate autofill dropdown
                this.populateTemplateDropdown();
            }

            ui.hideLoading();
        } catch (error) {
            ui.hideLoading();
            ui.error('Failed to load templates');
            console.error('Load templates error:', error);
        }
    }

    renderDesignCard(design) {
        return `
            <div class="item-card" data-design-id="${design.id}">
                <div class="item-thumbnail">
                    ${design.thumbnail ?
                        `<img src="${design.thumbnail.url}" alt="${design.title || 'Design'}">` :
                        `<div class="placeholder">No Preview</div>`
                    }
                </div>
                <div class="item-title">${ui.truncate(design.title || 'Untitled', 30)}</div>
                <div class="item-meta">
                    ${design.updated_at ? ui.formatDate(design.updated_at) : 'No date'}
                </div>
                <div class="item-actions">
                    <button class="btn btn-secondary" onclick="app.openInCanva('${design.urls?.edit_url || '#'}')">
                        Edit in Canva
                    </button>
                    <button class="btn btn-primary" onclick="app.downloadDesign('${design.id}', 'pdf')">
                        Download PDF
                    </button>
                </div>
            </div>
        `;
    }

    renderTemplateCard(template) {
        return `
            <div class="item-card">
                <div class="item-thumbnail">
                    ${template.thumbnail ?
                        `<img src="${template.thumbnail.url}" alt="${template.name || 'Template'}">` :
                        `<div class="placeholder">No Preview</div>`
                    }
                </div>
                <div class="item-title">${ui.truncate(template.name || 'Untitled', 30)}</div>
                <div class="item-meta">Template ID: ${ui.truncate(template.id, 20)}</div>
                <div class="item-actions">
                    <button class="btn btn-primary" onclick="app.selectTemplateForAutofill('${template.id}')">
                        Use for Autofill
                    </button>
                </div>
            </div>
        `;
    }

    populateDesignDropdown() {
        const select = document.getElementById('export-design-select');
        if (select) {
            select.innerHTML = '<option value="">-- Select a design --</option>' +
                this.designs.map(d => `<option value="${d.id}">${ui.truncate(d.title || 'Untitled', 40)}</option>`).join('');
        }
    }

    populateTemplateDropdown() {
        const select = document.getElementById('autofill-template-select');
        if (select) {
            select.innerHTML = '<option value="">-- Select a template --</option>' +
                this.templates.map(t => `<option value="${t.id}">${ui.truncate(t.name || 'Untitled', 40)}</option>`).join('');
        }
    }

    async onTemplateSelect(e) {
        const templateId = e.target.value;
        if (!templateId) {
            ui.clear('autofill-fields');
            document.getElementById('create-autofill').disabled = true;
            return;
        }

        try {
            ui.showLoading();
            const dataset = await api.getTemplateDataset(templateId);
            this.selectedTemplate = { id: templateId, dataset };

            // Render input fields for autofill
            const fieldsContainer = document.getElementById('autofill-fields');
            if (dataset.dataset && dataset.dataset.length > 0) {
                fieldsContainer.innerHTML = '<h3>Autofill Fields:</h3>' +
                    dataset.dataset.map((field, index) => `
                        <div class="form-group">
                            <label>${field.name || `Field ${index + 1}`} (${field.type}):</label>
                            <input type="text" class="input autofill-field" data-field="${field.name}"
                                   placeholder="Enter ${field.name || 'value'}">
                        </div>
                    `).join('');

                document.getElementById('create-autofill').disabled = false;
            } else {
                fieldsContainer.innerHTML = '<p>This template has no autofill fields.</p>';
                document.getElementById('create-autofill').disabled = true;
            }

            ui.hideLoading();
        } catch (error) {
            ui.hideLoading();
            ui.error('Failed to load template dataset');
            console.error('Load dataset error:', error);
        }
    }

    async createAutofill() {
        if (!this.selectedTemplate) {
            ui.error('Please select a template first');
            return;
        }

        try {
            ui.showLoading();

            // Collect autofill data
            const fields = document.querySelectorAll('.autofill-field');
            const data = {};
            fields.forEach(field => {
                const fieldName = field.getAttribute('data-field');
                data[fieldName] = field.value;
            });

            ui.showStatus('autofill-status', 'Creating autofill job...', 'info');

            const job = await api.createAutofill({
                brand_template_id: this.selectedTemplate.id,
                data,
                title: `Autofilled Design - ${new Date().toLocaleString()}`
            });

            ui.showStatus('autofill-status', 'Waiting for design to be created...', 'info');

            // Poll for job completion
            const result = await api.pollJob(
                (id) => api.getAutofillJob(id),
                job.job.id
            );

            ui.hideLoading();

            if (result.job.status === 'success') {
                ui.showStatus('autofill-status', `
                    <p>✓ Design created successfully!</p>
                    <a href="${result.job.result?.design?.url || '#'}" target="_blank" class="download-link">
                        Open in Canva
                    </a>
                `, 'success');
                ui.success('Autofill completed successfully!');
                await this.loadDesigns();
            } else {
                throw new Error('Autofill job failed');
            }
        } catch (error) {
            ui.hideLoading();
            ui.showStatus('autofill-status', `Error: ${error.message}`, 'error');
            ui.error('Failed to create autofill');
            console.error('Autofill error:', error);
        }
    }

    async createExport() {
        const designId = document.getElementById('export-design-select').value;
        const format = document.getElementById('export-format').value;

        if (!designId) {
            ui.error('Please select a design to export');
            return;
        }

        try {
            ui.showLoading();

            ui.showStatus('export-status', 'Creating export job...', 'info');

            const job = await api.createExport({
                design_id: designId,
                type: format
            });

            ui.showStatus('export-status', 'Exporting design...', 'info');

            // Poll for job completion
            const result = await api.pollJob(
                (id) => api.getExportJob(id),
                job.job.id
            );

            ui.hideLoading();

            if (result.job.status === 'success') {
                const downloadUrl = result.job.urls?.[0];
                ui.showStatus('export-status', `
                    <p>✓ Export completed successfully!</p>
                    ${downloadUrl ? `<a href="${downloadUrl}" download class="download-link">Download ${format.toUpperCase()}</a>` : ''}
                `, 'success');
                ui.success('Export completed!');
            } else {
                throw new Error('Export job failed');
            }
        } catch (error) {
            ui.hideLoading();
            ui.showStatus('export-status', `Error: ${error.message}`, 'error');
            ui.error('Failed to export design');
            console.error('Export error:', error);
        }
    }

    async downloadDesign(designId, format = 'pdf') {
        try {
            const card = document.querySelector(`[data-design-id="${designId}"]`);
            const button = card?.querySelector('.btn-primary');
            if (button) {
                button.disabled = true;
                button.textContent = 'Exporting...';
            }

            const job = await api.createExport({
                design_id: designId,
                type: format
            });

            const result = await api.pollJob(
                (id) => api.getExportJob(id),
                job.job.id,
                30,
                3000
            );

            if (result.job.status === 'success') {
                const downloadUrl = result.job.urls?.[0];
                if (downloadUrl) {
                    window.open(downloadUrl, '_blank');
                    ui.success('Download started!');
                } else {
                    ui.error('Download URL not available');
                }
            } else {
                throw new Error('Export failed');
            }

            if (button) {
                button.disabled = false;
                button.textContent = 'Download PDF';
            }
        } catch (error) {
            ui.error('Failed to download design: ' + error.message);
            console.error('Download error:', error);
            const card = document.querySelector(`[data-design-id="${designId}"]`);
            const button = card?.querySelector('.btn-primary');
            if (button) {
                button.disabled = false;
                button.textContent = 'Download PDF';
            }
        }
    }

    selectTemplateForAutofill(templateId) {
        this.switchTab('autofill');
        const select = document.getElementById('autofill-template-select');
        if (select) {
            select.value = templateId;
            select.dispatchEvent(new Event('change'));
        }
    }

    openInCanva(url) {
        if (url && url !== '#') {
            window.open(url, '_blank');
        } else {
            ui.error('Edit URL not available');
        }
    }
}

// Initialize app when DOM is ready
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new CanvaPOCApp();
});

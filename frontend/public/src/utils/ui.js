// UI Helper Functions

class UI {
    constructor() {
        this.toastContainer = null;
        this.loadingOverlay = null;
    }

    init() {
        this.toastContainer = document.getElementById('toast-container');
        this.loadingOverlay = document.getElementById('loading-overlay');
    }

    // Show toast notification
    showToast(message, type = 'info', duration = 5000) {
        if (!this.toastContainer) this.init();

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;

        this.toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    // Show success toast
    success(message, duration) {
        this.showToast(message, 'success', duration);
    }

    // Show error toast
    error(message, duration) {
        this.showToast(message, 'error', duration);
    }

    // Show info toast
    info(message, duration) {
        this.showToast(message, 'info', duration);
    }

    // Show loading overlay
    showLoading() {
        if (!this.loadingOverlay) this.init();
        this.loadingOverlay.classList.remove('hidden');
    }

    // Hide loading overlay
    hideLoading() {
        if (!this.loadingOverlay) this.init();
        this.loadingOverlay.classList.add('hidden');
    }

    // Show/hide elements
    show(element) {
        if (typeof element === 'string') {
            element = document.getElementById(element);
        }
        if (element) {
            element.classList.remove('hidden');
        }
    }

    hide(element) {
        if (typeof element === 'string') {
            element = document.getElementById(element);
        }
        if (element) {
            element.classList.add('hidden');
        }
    }

    // Clear element content
    clear(element) {
        if (typeof element === 'string') {
            element = document.getElementById(element);
        }
        if (element) {
            element.innerHTML = '';
        }
    }

    // Create empty state message
    createEmptyState(message) {
        return `
            <div class="empty-state">
                <h3>${message}</h3>
                <p>Try refreshing or check your Canva account</p>
            </div>
        `;
    }

    // Format date
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    }

    // Truncate text
    truncate(text, length = 50) {
        if (text.length <= length) return text;
        return text.substring(0, length) + '...';
    }

    // Show status section
    showStatus(elementId, message, type = 'info') {
        const element = document.getElementById(elementId);
        if (element) {
            element.className = `status-section visible ${type}`;
            element.innerHTML = message;
        }
    }

    // Hide status section
    hideStatus(elementId) {
        const element = document.getElementById(elementId);
        if (element) {
            element.className = 'status-section';
            element.style.display = 'none';
        }
    }
}

const ui = new UI();

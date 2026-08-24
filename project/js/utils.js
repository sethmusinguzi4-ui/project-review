/**
 * Utility Functions
 * Common helper functions used across the application
 */

// API Configuration
const API_BASE = './'; // Change to your API endpoint

/**
 * Make API calls with error handling
 */
async function apiCall(endpoint, method = 'GET', data = null) {
    try {
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            }
        };

        // Add request body for POST requests
        if (method === 'POST' && data) {
            const formData = new FormData();
            for (const key in data) {
                formData.append(key, data[key]);
            }
            options.body = formData;
        }

        const response = await fetch(`${API_BASE}${endpoint}`, options);
        
        if (!response.ok && response.status !== 401) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        return {
            success: false,
            message: 'Network error. Please try again.'
        };
    }
}

/**
 * Format date to readable format
 */
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

/**
 * Format time
 */
function formatTime(timeString) {
    if (!timeString) return '';
    const time = new Date(`2000-01-01T${timeString}`);
    return time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

/**
 * Get current date in YYYY-MM-DD format
 */
function getTodayDate() {
    const today = new Date();
    return today.toISOString().split('T')[0];
}

/**
 * Display toast notification
 */
function showToast(message, type = 'info', duration = 3000) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, duration);
}

/**
 * Show error message in card
 */
function showErrorMessage(container, message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    
    if (container) {
        container.insertBefore(errorDiv, container.firstChild);
        
        // Remove after 5 seconds
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }
}

/**
 * Show success message
 */
function showSuccessMessage(container, message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.textContent = message;
    
    if (container) {
        container.insertBefore(successDiv, container.firstChild);
        
        setTimeout(() => {
            successDiv.remove();
        }, 4000);
    }
}

/**
 * Clear all messages from container
 */
function clearMessages(container) {
    if (container) {
        const messages = container.querySelectorAll('.error-message, .success-message, .info-message');
        messages.forEach(msg => msg.remove());
    }
}

/**
 * Create a modal and display it
 */
function showModal(title, content) {
    const modal = document.getElementById('modal');
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = content;
    modal.classList.add('show');
    modal.style.display = 'flex';
}

/**
 * Close the modal
 */
function closeModal() {
    const modal = document.getElementById('modal');
    modal.classList.remove('show');
    modal.style.display = 'none';
}

/**
 * Format status with color
 */
function getStatusBadge(status) {
    const badges = {
        'Present': '<span class="badge badge-success">Present</span>',
        'Absent': '<span class="badge badge-danger">Absent</span>',
        'Late': '<span class="badge badge-warning">Late</span>',
        'Excused': '<span class="badge badge-info">Excused</span>',
        'Medical Leave': '<span class="badge badge-secondary">Medical Leave</span>',
        'Not Recorded': '<span class="badge badge-light">Not Recorded</span>'
    };
    return badges[status] || `<span class="badge">${status}</span>`;
}

/**
 * Calculate attendance percentage
 */
function calculateAttendancePercentage(present, total) {
    if (total === 0) return 0;
    return Math.round((present / total) * 100);
}

/**
 * Debounce function for search input
 */
function debounce(func, delay) {
    let timeoutId;
    return function(...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(...args), delay);
    };
}

/**
 * Get initial letters for avatar
 */
function getInitials(name) {
    return name
        .split(' ')
        .map(word => word.charAt(0).toUpperCase())
        .join('')
        .substring(0, 2);
}

/**
 * Format currency
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'UGX'
    }).format(amount);
}

/**
 * Set user avatar
 */
function setUserAvatar(fullName) {
    const avatar = document.getElementById('userAvatar');
    if (avatar) {
        avatar.textContent = getInitials(fullName);
    }
}

/**
 * Set user name in dropdown
 */
function setUserName(fullName) {
    const userNameEl = document.getElementById('userName');
    if (userNameEl) {
        userNameEl.textContent = fullName;
    }
}

/**
 * Toggle dropdown menu
 */
function setupUserDropdown() {
    const userMenuBtn = document.getElementById('userMenuBtn');
    const dropdownMenu = document.getElementById('dropdownMenu');
    
    if (userMenuBtn && dropdownMenu) {
        userMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdownMenu.style.display = dropdownMenu.style.display === 'none' ? 'block' : 'none';
        });
        
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.user-dropdown')) {
                dropdownMenu.style.display = 'none';
            }
        });
    }
}

/**
 * Load and set current date
 */
function setCurrentDate() {
    const dateDisplay = document.getElementById('dateDisplay');
    if (dateDisplay) {
        const today = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateDisplay.textContent = today.toLocaleDateString('en-US', options);
    }
}

/**
 * Set date input to today
 */
function setDateInputToday(inputId) {
    const input = document.getElementById(inputId);
    if (input) {
        input.value = getTodayDate();
    }
}

/**
 * Set date range for report (last 7 days)
 */
function setDefaultDateRange(startInputId, endInputId) {
    const end = new Date();
    const start = new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    if (document.getElementById(startInputId)) {
        document.getElementById(startInputId).value = start.toISOString().split('T')[0];
    }
    if (document.getElementById(endInputId)) {
        document.getElementById(endInputId).value = end.toISOString().split('T')[0];
    }
}

/**
 * Truncate text to specified length
 */
function truncateText(text, length) {
    if (text.length <= length) return text;
    return text.substring(0, length) + '...';
}

/**
 * Check if user is logged in
 */
async function checkUserSession() {
    const response = await apiCall('auth.php?action=check_session');
    return response.logged_in ? response.user : null;
}

/**
 * Redirect to login if not authenticated
 */
async function requireAuth() {
    const user = await checkUserSession();
    if (!user) {
        window.location.href = 'index.html';
        return false;
    }
    return user;
}

/**
 * Format large numbers with commas
 */
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Create a loading spinner
 */
function createSpinner() {
    const div = document.createElement('div');
    div.className = 'spinner';
    return div;
}

/**
 * Export data to CSV
 */
function exportToCSV(filename, data) {
    let csv = '';
    
    // Headers
    if (data.length > 0) {
        csv += Object.keys(data[0]).join(',') + '\n';
    }
    
    // Data rows
    data.forEach(row => {
        const values = Object.values(row).map(val => 
            `"${String(val).replace(/"/g, '""')}"`
        );
        csv += values.join(',') + '\n';
    });
    
    // Download
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || 'export.csv';
    a.click();
    window.URL.revokeObjectURL(url);
}

/**
 * Parse query parameters from URL
 */
function getQueryParams() {
    const params = {};
    const queryString = window.location.search.substring(1);
    const pairs = queryString.split('&');
    
    pairs.forEach(pair => {
        const [key, value] = pair.split('=');
        params[decodeURIComponent(key)] = decodeURIComponent(value);
    });
    
    return params;
}

/**
 * Add CSS class with animation
 */
function addClassWithAnimation(element, className) {
    element.classList.add(className);
}

/**
 * Remove CSS class with animation
 */
function removeClassWithAnimation(element, className) {
    element.classList.remove(className);
}

/**
 * Initialize tooltips (if needed)
 */
function initializeTooltips() {
    const tooltips = document.querySelectorAll('[data-tooltip]');
    tooltips.forEach(el => {
        el.title = el.getAttribute('data-tooltip');
    });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        setCurrentDate();
        setupUserDropdown();
        initializeTooltips();
    });
} else {
    setCurrentDate();
    setupUserDropdown();
    initializeTooltips();
}

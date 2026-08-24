/**
 * Authentication Module
 * Handles user login and logout functionality
 */

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await handleLogin();
        });
    }

    // Check if user is already logged in
    checkExistingSession();
});

/**
 * Handle login form submission
 */
async function handleLogin() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const errorMessage = document.getElementById('errorMessage');
    const loginBtn = document.querySelector('.login-btn');

    // Clear previous error
    if (errorMessage) {
        errorMessage.style.display = 'none';
        errorMessage.textContent = '';
    }

    // Validation
    if (!username || !password) {
        showLoginError('Please enter both username and password');
        return;
    }

    if (password.length < 3) {
        showLoginError('Invalid credentials');
        return;
    }

    // Disable button and show loading state
    if (loginBtn) {
        loginBtn.disabled = true;
    }

    try {
        // Make login request
        const formData = new FormData();
        formData.append('action', 'login');
        formData.append('username', username);
        formData.append('password', password);

        const response = await fetch('./auth.php', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();

        if (result.success) {
            // Store user data (you might want to use sessionStorage)
            sessionStorage.setItem('user', JSON.stringify(result.user));
            
            // Redirect to dashboard
            window.location.href = 'dashboard.html';
        } else {
            showLoginError(result.message || 'Login failed. Please try again.');
        }
    } catch (error) {
        console.error('Login error:', error);
        showLoginError('Network error. Please try again.');
    } finally {
        // Re-enable button
        if (loginBtn) {
            loginBtn.disabled = false;
        }
    }
}

/**
 * Display login error message
 */
function showLoginError(message) {
    const errorMessage = document.getElementById('errorMessage');
    if (errorMessage) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
        
        // Shake animation
        errorMessage.style.animation = 'none';
        setTimeout(() => {
            errorMessage.style.animation = 'shake 0.5s';
        }, 10);
    }
}

/**
 * Check if user is already logged in
 */
async function checkExistingSession() {
    try {
        const response = await fetch('./auth.php?action=check_session');
        const result = await response.json();

        if (result.logged_in && window.location.pathname.endsWith('index.html')) {
            // User is already logged in, redirect to dashboard
            window.location.href = 'dashboard.html';
        }
    } catch (error) {
        console.error('Session check error:', error);
    }
}

/**
 * Logout function
 */
async function logout() {
    try {
        const formData = new FormData();
        formData.append('action', 'logout');

        await fetch('./auth.php', {
            method: 'POST',
            body: formData
        });

        // Clear session storage
        sessionStorage.removeItem('user');
        
        // Redirect to login
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Logout error:', error);
        // Still redirect even if logout request fails
        sessionStorage.removeItem('user');
        window.location.href = 'index.html';
    }
}

/**
 * Get current logged-in user
 */
function getCurrentUser() {
    const userJson = sessionStorage.getItem('user');
    return userJson ? JSON.parse(userJson) : null;
}

/**
 * Check if user has specific role
 */
function hasRole(role) {
    const user = getCurrentUser();
    return user && user.role === role;
}

/**
 * Check if user is admin
 */
function isAdmin() {
    return hasRole('admin');
}

/**
 * Check if user is teacher
 */
function isTeacher() {
    return hasRole('teacher');
}

// Add shake animation
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
    }
`;
document.head.appendChild(style);

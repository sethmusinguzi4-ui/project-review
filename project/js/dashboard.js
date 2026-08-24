/**
 * Dashboard Module
 * Handles dashboard-specific functionality
 */

// Dashboard will be initialized in app.js
// This file contains dashboard-specific functions
// Toggle dropdown
function toggleMenu() {
    const m = document.getElementById('dropdownMenu');
    m.style.display = m.style.display === 'none' ? 'block' : 'none';
}

// ✅ FIXED: don't close the menu if the click was inside it (e.g. on Logout)
document.addEventListener('click', (e) => {
    const menu = document.getElementById('dropdownMenu');
    const btn  = document.getElementById('userMenuBtn');
    if (menu && !menu.contains(e.target) && !btn.contains(e.target)) {
        menu.style.display = 'none';
    }
});

// ✅ FIXED: logout handler takes its own event param, doesn't rely on global `event`
async function doLogout(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm('Logout?')) return;
    try {
        await fetch('logout.php', { method: 'POST', credentials: 'same-origin' });
    } catch (err) {}
    sessionStorage.clear();
    window.location.href = 'index.html';
}
/**
 * Admin Module
 * Handles admin panel functionality
 */

/**
 * Load admin page
 */
async function loadAdminPage() {
    loadUsers();
}

/**
 * Load users list
 */
async function loadUsers() {
    try {
        const response = await apiCall('admin.php?action=get_users');
        
        if (response.success && response.users) {
            displayUsersTable(response.users);
        }
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

/**
 * Display users table
 */
function displayUsersTable(users) {
    const tbody = document.getElementById('usersBody');
    tbody.innerHTML = '';

    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No users found</td></tr>';
        return;
    }

    users.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${user.username}</strong></td>
            <td>${user.full_name}</td>
            <td>${user.email}</td>
            <td><span class="badge badge-info">${user.role}</span></td>
            <td>${user.department || '-'}</td>
            <td><span class="badge ${user.is_active ? 'badge-success' : 'badge-danger'}">${user.is_active ? 'Active' : 'Inactive'}</span></td>
            <td>
                <button class="btn btn-small btn-secondary" onclick="editUser(${user.user_id})">Edit</button>
                <button class="btn btn-small btn-danger" onclick="deleteUser(${user.user_id})">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

/**
 * Edit user (placeholder)
 */
function editUser(userId) {
    showToast('Edit user feature coming soon', 'info');
}

/**
 * Delete user (placeholder)
 */
function deleteUser(userId) {
    if (confirm('Are you sure you want to delete this user?')) {
        showToast('Delete user feature coming soon', 'info');
    }
}

/**
 * Add user button click handler
 */
document.addEventListener('DOMContentLoaded', () => {
    const addUserBtn = document.getElementById('addUserBtn');
    if (addUserBtn) {
        addUserBtn.addEventListener('click', showAddUserModal);
    }
});

/**
 * Show add user modal
 */
function showAddUserModal() {
    const content = `
        <form id="addUserForm" style="display: grid; gap: 15px;">
            <div class="form-group">
                <label>Username</label>
                <input type="text" id="newUsername" class="form-control" required>
            </div>
            <div class="form-group">
                <label>Full Name</label>
                <input type="text" id="newFullName" class="form-control" required>
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" id="newEmail" class="form-control" required>
            </div>
            <div class="form-group">
                <label>Password</label>
                <input type="password" id="newPassword" class="form-control" required>
            </div>
            <div class="form-group">
                <label>Role</label>
                <select id="newRole" class="form-control" required>
                    <option value="">-- Select Role --</option>
                    <option value="teacher">Teacher</option>
                    <option value="admin">Admin</option>
                </select>
            </div>
            <div class="form-group">
                <label>Department</label>
                <input type="text" id="newDepartment" class="form-control">
            </div>
            <button type="submit" class="btn btn-primary">Add User</button>
        </form>
    `;

    showModal('Add New User', content);

    document.getElementById('addUserForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await addUser();
    });
}

/**
 * Add new user
 */
async function addUser() {
    const username = document.getElementById('newUsername').value;
    const fullName = document.getElementById('newFullName').value;
    const email = document.getElementById('newEmail').value;
    const password = document.getElementById('newPassword').value;
    const role = document.getElementById('newRole').value;
    const department = document.getElementById('newDepartment').value;

    if (!username || !fullName || !email || !password || !role) {
        showToast('Please fill all required fields', 'error');
        return;
    }

    try {
        const formData = new FormData();
        formData.append('action', 'register');
        formData.append('username', username);
        formData.append('full_name', fullName);
        formData.append('email', email);
        formData.append('password', password);
        formData.append('role', role);
        formData.append('department', department);

        const response = await fetch('./auth.php', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();

        if (result.success) {
            showToast('User added successfully', 'success');
            closeModal();
            loadUsers();
        } else {
            showToast(result.message || 'Error adding user', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Network error', 'error');
    }
}

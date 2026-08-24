/**
 * Main Application Module
 * Handles page navigation, user info, and general setup
 */

let currentUser = null;

document.addEventListener('DOMContentLoaded', async () => {
    // Check if user is logged in
    await initializeApp();
});

/**
 * Initialize the application
 */
async function initializeApp() {
    // Check session
    const user = await requireAuth();
    
    if (!user) {
        return;
    }

    currentUser = user;

    // Set up user info
    setupUserInfo();

    // Set up navigation
    setupNavigation();

    // Set up logout
    setupLogout();

    // Load dashboard by default
    loadPage('dashboard');

    // Set date inputs
    setDateInputToday('attendanceDate');
    setDateInputToday('reportStartDate');
    setDefaultDateRange('reportStartDate', 'reportEndDate');

    // Initialize attendance page
    initializeAttendancePage();

    // Initialize dashboard
    loadDashboard();

    // Initialize admin features if user is admin
    if (isAdmin()) {
        showAdminFeatures();
    }
}

/**
 * Set up user information display
 */
function setupUserInfo() {
    if (currentUser) {
        setUserAvatar(currentUser.full_name);
        setUserName(currentUser.full_name);
    }
}

/**
 * Set up page navigation
 */
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            const page = link.getAttribute('data-page');
            if (page) {
                // Update active state
                document.querySelectorAll('.nav-link').forEach(l => {
                    l.classList.remove('active');
                });
                link.classList.add('active');

                // Load page
                loadPage(page);
            }
        });
    });
}

/**
 * Load a specific page
 */
function loadPage(pageName) {
    // Hide all pages
    document.querySelectorAll('.page-content').forEach(page => {
        page.classList.remove('active');
    });

    // Show selected page
    const pageElement = document.getElementById(pageName + 'Page');
    if (pageElement) {
        pageElement.classList.add('active');

        // Call page-specific init functions
        switch (pageName) {
            case 'dashboard':
                loadDashboard();
                break;
            case 'attendance':
                initializeAttendancePage();
                break;
            case 'reports':
                initializeReportsPage();
                break;
            case 'classes':
                loadClasses();
                break;
            case 'students':
                loadStudents();
                break;
            case 'admin':
                loadAdminPage();
                break;
        }
    }

    // Update page title
    const pageTitle = document.querySelector('.page-title');
    if (pageTitle) {
        const titleMap = {
            'dashboard': 'Dashboard',
            'attendance': 'Record Attendance',
            'reports': 'Reports',
            'classes': 'Classes',
            'students': 'Students',
            'admin': 'Administration'
        };
        pageTitle.textContent = titleMap[pageName] || pageName;
    }
}

/**
 * Set up logout functionality
 */
function setupLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (confirm('Are you sure you want to logout?')) {
                logout();
            }
        });
    }
}

/**
 * Show admin-only features
 */
function showAdminFeatures() {
    const adminNav = document.getElementById('adminNav');
    const addClassBtn = document.getElementById('addClassBtn');
    const addStudentBtn = document.getElementById('addStudentBtn');
    const addUserBtn = document.getElementById('addUserBtn');

    if (adminNav) {
        adminNav.style.display = 'block';
    }
    
    if (addClassBtn) {
        addClassBtn.style.display = 'inline-block';
    }
    
    if (addStudentBtn) {
        addStudentBtn.style.display = 'inline-block';
    }
    
    if (addUserBtn) {
        addUserBtn.style.display = 'inline-block';
    }
}

/**
 * Load dashboard
 */
async function loadDashboard() {
    // Load summary data
    await loadDailySummary();

    // Set up quick action buttons
    const recordAttendanceBtn = document.getElementById('recordAttendanceBtn');
    const viewReportsBtn = document.getElementById('viewReportsBtn');
    const manageStudentsBtn = document.getElementById('manageStudentsBtn');

    if (recordAttendanceBtn) {
        recordAttendanceBtn.addEventListener('click', () => {
            document.querySelector('.nav-link[data-page="attendance"]').click();
        });
    }

    if (viewReportsBtn) {
        viewReportsBtn.addEventListener('click', () => {
            document.querySelector('.nav-link[data-page="reports"]').click();
        });
    }

    if (manageStudentsBtn) {
        manageStudentsBtn.addEventListener('click', () => {
            document.querySelector('.nav-link[data-page="students"]').click();
        });
    }
}

/**
 * Load daily summary
 */
async function loadDailySummary() {
    const today = getTodayDate();
    
    try {
        const response = await apiCall(`attendance.php?action=get_daily_summary&attendance_date=${today}`);
        
        if (response.success) {
            updateSummaryStats(response.summary);
            updateSummaryTable(response.summary);
        }
    } catch (error) {
        console.error('Error loading summary:', error);
    }
}

/**
 * Update summary statistics
 */
function updateSummaryStats(summary) {
    let totalPresent = 0;
    let totalAbsent = 0;
    let totalLate = 0;
    let totalClasses = summary.length;

    summary.forEach(item => {
        totalPresent += (item.present || 0);
        totalAbsent += (item.absent || 0);
        totalLate += (item.late || 0);
    });

    document.getElementById('presentToday').textContent = totalPresent;
    document.getElementById('absentToday').textContent = totalAbsent;
    document.getElementById('lateToday').textContent = totalLate;
    document.getElementById('totalClasses').textContent = totalClasses;
}

/**
 * Update summary table
 */
function updateSummaryTable(summary) {
    const tbody = document.getElementById('summaryBody');
    tbody.innerHTML = '';

    if (summary.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No attendance records for today</td></tr>';
        return;
    }

    summary.forEach(item => {
        const total = item.total || 0;
        const present = item.present || 0;
        const attendance_rate = total > 0 ? Math.round((present / total) * 100) : 0;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${item.class_name}</strong></td>
            <td>${total}</td>
            <td><span style="color: #10b981; font-weight: 600;">${present}</span></td>
            <td><span style="color: #ef4444; font-weight: 600;">${item.absent || 0}</span></td>
            <td><span style="color: #f59e0b; font-weight: 600;">${item.late || 0}</span></td>
            <td>
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <div style="flex: 1; height: 6px; background-color: #e5e7eb; border-radius: 3px; overflow: hidden;">
                        <div style="height: 100%; width: ${attendance_rate}%; background-color: #10b981;"></div>
                    </div>
                    <span style="font-weight: 600; color: #1f2937;">${attendance_rate}%</span>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

/**
 * Initialize attendance page
 */
async function initializeAttendancePage() {
    await loadClasses();

    const classSelect = document.getElementById('classSelect');
    const attendanceDate = document.getElementById('attendanceDate');
    
    if (classSelect) {
        classSelect.addEventListener('change', async () => {
            if (classSelect.value) {
                await loadClassStudents(classSelect.value, attendanceDate.value);
            }
        });
    }

    if (attendanceDate) {
        attendanceDate.addEventListener('change', async () => {
            if (classSelect.value) {
                await loadClassStudents(classSelect.value, attendanceDate.value);
            }
        });
    }

    // Set up action buttons
    const markAllPresentBtn = document.getElementById('markAllPresentBtn');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const submitAttendanceBtn = document.getElementById('submitAttendanceBtn');

    if (markAllPresentBtn) {
        markAllPresentBtn.addEventListener('click', () => {
            document.querySelectorAll('.status-btn.present').forEach(btn => {
                if (!btn.classList.contains('active')) {
                    btn.click();
                }
            });
        });
    }

    if (clearAllBtn) {
        clearAllBtn.addEventListener('click', () => {
            document.querySelectorAll('.status-btn.active').forEach(btn => {
                btn.classList.remove('active');
            });
        });
    }

    if (submitAttendanceBtn) {
        submitAttendanceBtn.addEventListener('click', async () => {
            await submitAttendance();
        });
    }
}

/**
 * Load classes for dropdown
 */
async function loadClasses() {
    try {
        const response = await apiCall('classes.php?action=get_all');
        
        if (response.success && response.classes) {
            const classSelect = document.getElementById('classSelect');
            const reportClass = document.getElementById('reportClass');

            if (classSelect) {
                classSelect.innerHTML = '<option value="">-- Select a class --</option>';
                response.classes.forEach(cls => {
                    const option = document.createElement('option');
                    option.value = cls.class_id;
                    option.textContent = `${cls.class_name} (${cls.form_level})`;
                    classSelect.appendChild(option);
                });
            }

            if (reportClass) {
                reportClass.innerHTML = '<option value="">-- All Classes --</option>';
                response.classes.forEach(cls => {
                    const option = document.createElement('option');
                    option.value = cls.class_id;
                    option.textContent = `${cls.class_name} (${cls.form_level})`;
                    reportClass.appendChild(option);
                });
            }
        }
    } catch (error) {
        console.error('Error loading classes:', error);
    }
}

/**
 * Load students for a specific class
 */
async function loadClassStudents(classId, date) {
    try {
        const response = await apiCall(`attendance.php?action=get_class_students&class_id=${classId}&attendance_date=${date}`);
        
        if (response.success) {
            displayStudentsForAttendance(response.students);
            
            const container = document.getElementById('attendanceContainer');
            if (container) {
                container.style.display = 'block';
            }

            const classNameDisplay = document.getElementById('classNameDisplay');
            if (classNameDisplay) {
                const classOption = document.querySelector(`#classSelect option[value="${classId}"]`);
                classNameDisplay.textContent = classOption ? classOption.textContent : 'Class';
            }
        }
    } catch (error) {
        console.error('Error loading students:', error);
    }
}

/**
 * Display students for attendance recording
 */
function displayStudentsForAttendance(students) {
    const studentsList = document.getElementById('studentsList');
    studentsList.innerHTML = '';

    if (students.length === 0) {
        studentsList.innerHTML = '<p class="text-center">No students in this class</p>';
        return;
    }

    students.forEach(student => {
        const studentItem = document.createElement('div');
        studentItem.className = 'student-item';
        studentItem.innerHTML = `
            <div class="student-info">
                <div class="student-name">${student.first_name} ${student.last_name}</div>
                <div class="student-number">${student.student_number}</div>
            </div>
            <div class="attendance-status">
                <button class="status-btn present ${student.status === 'Present' ? 'active' : ''}" data-student="${student.student_id}" data-status="Present">Present</button>
                <button class="status-btn absent ${student.status === 'Absent' ? 'active' : ''}" data-student="${student.student_id}" data-status="Absent">Absent</button>
                <button class="status-btn late ${student.status === 'Late' ? 'active' : ''}" data-student="${student.student_id}" data-status="Late">Late</button>
                <button class="status-btn ${student.status === 'Excused' ? 'active' : ''}" style="background-color: #3b82f6; color: white; border-color: #3b82f6;" data-student="${student.student_id}" data-status="Excused">Excused</button>
            </div>
        `;

        // Add click handlers to status buttons
        studentItem.querySelectorAll('.status-btn').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const studentId = this.getAttribute('data-student');
                const status = this.getAttribute('data-status');

                // Remove active from sibling buttons
                this.parentElement.querySelectorAll('.status-btn').forEach(b => {
                    b.classList.remove('active');
                });

                // Add active to clicked button
                this.classList.add('active');
            });
        });

        studentsList.appendChild(studentItem);
    });
}

/**
 * Submit attendance
 */
async function submitAttendance() {
    const classId = document.getElementById('classSelect').value;
    const date = document.getElementById('attendanceDate').value;
    const submitBtn = document.getElementById('submitAttendanceBtn');

    if (!classId) {
        showToast('Please select a class', 'error');
        return;
    }

    // Collect attendance data
    const records = [];
    document.querySelectorAll('.student-item').forEach(item => {
        const activeBtn = item.querySelector('.status-btn.active');
        const studentId = activeBtn?.getAttribute('data-student');
        const status = activeBtn?.getAttribute('data-status');

        if (studentId && status) {
            records.push({
                student_id: studentId,
                status: status
            });
        }
    });

    if (records.length === 0) {
        showToast('Please record attendance for at least one student', 'error');
        return;
    }

    submitBtn.disabled = true;

    try {
        const formData = new FormData();
        formData.append('action', 'bulk_record');
        formData.append('class_id', classId);
        formData.append('attendance_date', date);
        formData.append('records', JSON.stringify(records));

        const response = await fetch('./attendance.php', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();

        if (result.success) {
            showToast('Attendance saved successfully!', 'success');
            
            // Reload the page
            setTimeout(() => {
                loadPage('attendance');
            }, 1500);
        } else {
            showToast(result.message || 'Error saving attendance', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Network error', 'error');
    } finally {
        submitBtn.disabled = false;
    }
}

/**
 * Load students page
 */
async function loadStudents() {
    try {
        const response = await apiCall('students.php?action=get_all');
        
        if (response.success && response.students) {
            displayStudentsTable(response.students);
            setupStudentSearch();
        }
    } catch (error) {
        console.error('Error loading students:', error);
    }
}

/**
 * Display students table
 */
function displayStudentsTable(students) {
    const tbody = document.getElementById('studentsBody');
    tbody.innerHTML = '';

    if (students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No students found</td></tr>';
        return;
    }

    students.forEach(student => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${student.student_number}</strong></td>
            <td>${student.first_name} ${student.last_name}</td>
            <td>${student.class_name || 'N/A'}</td>
            <td>${student.gender}</td>
            <td>${student.email || 'N/A'}</td>
            <td>${student.parent_phone || 'N/A'}</td>
            <td><span class="badge ${student.is_active ? 'badge-success' : 'badge-danger'}">${student.is_active ? 'Active' : 'Inactive'}</span></td>
            <td>
                <button class="btn btn-small btn-primary" data-student="${student.student_id}">View</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

/**
 * Setup student search
 */
function setupStudentSearch() {
    const searchInput = document.getElementById('studentSearch');
    if (searchInput) {
        searchInput.addEventListener('keyup', debounce((e) => {
            const query = e.target.value.toLowerCase();
            const rows = document.querySelectorAll('#studentsBody tr');

            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(query) ? '' : 'none';
            });
        }, 300));
    }
}

// Initialize when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}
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
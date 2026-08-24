# Bishop Comboni College Attendance Management System

A modern, fully-functional web-based attendance management system built with HTML, CSS, JavaScript, PHP, and MySQL.

## 🎯 Features

### Core Features
- **User Authentication** - Secure login system with role-based access
- **Attendance Recording** - Easy-to-use interface for marking student attendance
- **Attendance Reports** - Generate and export attendance reports in various formats
- **Class Management** - Manage classes, class teachers, and student rosters
- **Student Management** - Maintain comprehensive student database with contact information
- **Dashboard** - Real-time attendance statistics and summary
- **Admin Panel** - User management and system administration

### User Roles
- **Admin** - Full system access, user management, settings
- **Teacher** - Record attendance for their classes, view reports

## 📁 Project Structure

```
attendance-system/
├── index.html                 # Login page
├── dashboard.html             # Main application dashboard
├── config.php                 # Database configuration
├── auth.php                   # Authentication API
├── attendance.php             # Attendance management API
├── classes.php                # Classes management API
├── students.php               # Students management API
├── admin.php                  # Admin API
├── attendance_system.sql      # Database schema and sample data
├── css/
│   ├── styles.css             # Global styles
│   ├── auth.css               # Login page styles
│   └── dashboard.css          # Dashboard styles
├── js/
│   ├── utils.js               # Utility functions
│   ├── auth.js                # Authentication module
│   ├── app.js                 # Main application module
│   ├── dashboard.js           # Dashboard module
│   ├── attendance.js          # Attendance module
│   ├── reports.js             # Reports module
│   └── admin.js               # Admin module
└── README.md                  # This file
```

## 🚀 Installation & Setup

### Prerequisites
- PHP 7.4+ with MySQLi support
- MySQL 5.7+
- Web server (Apache/Nginx)
- Modern web browser

### Step 1: Database Setup

1. Open MySQL command line or phpMyAdmin
2. Import the database schema:
   ```bash
   mysql -u root -p < attendance_system.sql
   ```
   Or manually run the SQL commands from `attendance_system.sql` file

3. The script will create:
   - Database: `attendance_system`
   - Sample data with default users and classes

### Step 2: Configuration

1. Edit `config.php` and update database credentials:
   ```php
   define('DB_HOST', 'localhost');
   define('DB_USER', 'root');
   define('DB_PASS', 'your_password');
   define('DB_NAME', 'attendance_system');
   ```

2. Ensure directory permissions are correct:
   ```bash
   chmod 755 .
   chmod 644 *.php *.html *.css *.js
   ```

### Step 3: Deploy

1. Copy all files to your web server directory (e.g., `/var/www/html/attendance` or `C:\xampp\htdocs\attendance`)
2. Open browser and navigate to: `http://localhost/attendance/` or your server address

## 🔐 Default Credentials

Use these to test the system:

**Admin User:**
- Username: `admin`
- Password: `admin123`

**Teacher User:**
- Username: `mbalozi`
- Password: `teacher123`

## 📖 Usage Guide

### For Teachers

1. **Login** - Use your credentials to access the system
2. **Record Attendance** - Navigate to "Record Attendance"
   - Select your class
   - Select the date
   - Mark each student's status (Present, Absent, Late, Excused)
   - Click "Save Attendance"

3. **View Reports** - Navigate to "Reports"
   - Select date range
   - Choose report type (Daily, Weekly, Monthly)
   - View or export results

4. **View Dashboard** - See today's attendance summary

### For Administrators

1. **Login** - Use admin credentials
2. **Manage Users** - Navigate to "Administration" → "User Management"
   - Add new teachers
   - Edit user information
   - Deactivate users
3. **Manage Classes** - Navigate to "Classes"
   - Create and manage classes
   - Assign class teachers
4. **Manage Students** - Navigate to "Students"
   - Add students to classes
   - Maintain student contact information
5. **View System Logs** - Track all system activities

## 🔌 API Endpoints

### Authentication (`auth.php`)
- `POST auth.php` - Login
  ```
  Parameters: action=login, username, password
  ```

- `GET auth.php?action=check_session` - Check if user is logged in

- `POST auth.php` - Register new user (Admin only)
  ```
  Parameters: action=register, username, password, email, full_name, role, department, phone
  ```

### Attendance (`attendance.php`)
- `POST attendance.php` - Record single attendance
  ```
  Parameters: action=record_attendance, student_id, class_id, attendance_date, status, notes
  ```

- `POST attendance.php` - Bulk record attendance
  ```
  Parameters: action=bulk_record, class_id, attendance_date, records (JSON)
  ```

- `GET attendance.php?action=get_class_students` - Get students in class
  ```
  Parameters: class_id, attendance_date
  ```

- `GET attendance.php?action=get_daily_summary` - Get daily summary
  ```
  Parameters: attendance_date
  ```

- `GET attendance.php?action=get_attendance_history` - Get history
  ```
  Parameters: class_id (optional), start_date, end_date
  ```

### Classes (`classes.php`)
- `GET classes.php?action=get_all` - Get all classes
- `GET classes.php?action=get_by_id&class_id=X` - Get specific class
- `POST classes.php` - Create class (Admin only)
- `POST classes.php` - Update class (Admin only)

### Students (`students.php`)
- `GET students.php?action=get_all` - Get all students
- `GET students.php?action=get_by_id&student_id=X` - Get specific student
- `GET students.php?action=get_by_class&class_id=X` - Get students by class
- `POST students.php` - Create student (Admin only)
- `POST students.php` - Update student (Admin only)

### Administration (`admin.php`)
- `GET admin.php?action=get_users` - Get all users (Admin only)
- `GET admin.php?action=get_system_logs` - Get system logs (Admin only)
- `GET admin.php?action=get_statistics` - Get statistics (Admin only)

## 🎨 Customization

### Changing Colors
Edit CSS variables in `css/styles.css`:
```css
:root {
    --primary-color: #2563eb;
    --success-color: #10b981;
    --danger-color: #ef4444;
    /* ... etc ... */
}
```

### Changing School Name
Edit in `dashboard.html` and `styles.css`:
- School logo text: "BCC" → "YourSchool"
- Header text: "Bishop Comboni College" → "Your College Name"

### Adding Custom Reports
Modify `js/reports.js` to add custom report types and formats

## 🔒 Security Features

- **Password Hashing** - Uses MD5 (recommend upgrading to bcrypt)
- **Session Management** - Secure session handling
- **Input Validation** - Server-side input validation
- **SQL Injection Prevention** - Prepared statements
- **Role-Based Access Control** - Admin and Teacher roles
- **Audit Logging** - Track all system activities
- **CSRF Protection** - Recommended to add tokens in production

## 📊 Database Schema

### Main Tables
- `users` - System users (teachers, admins)
- `classes` - Class information
- `students` - Student records
- `attendance_records` - Daily attendance logs
- `academic_terms` - School terms and years
- `attendance_reports` - Generated reports
- `system_logs` - Audit trail

## 🐛 Troubleshooting

### Login not working
- Check database credentials in `config.php`
- Ensure database is running
- Clear browser cache and try again

### Attendance not saving
- Check file permissions
- Ensure `attendance_records` table exists
- Verify session is active

### Pages loading blank
- Check browser console for JavaScript errors
- Verify all CSS and JS files are loaded
- Check PHP error logs

### Permission denied errors
- Check file permissions (should be 755 for directories, 644 for files)
- Ensure web server has read/write access

## 📈 Future Enhancements

- SMS notifications for absent students
- Email reports to parents
- Biometric attendance integration
- Mobile app for offline recording
- Advanced analytics and charts
- Student performance tracking
- Integration with school ERP systems
- Multi-language support
- Two-factor authentication
- API rate limiting and security

## 📝 License

This system is developed for Bishop Comboni College Kambuga. All rights reserved.

## 👥 Support

For issues or questions, contact the IT department at your school.

## 🙏 Credits

Developed with modern web technologies:
- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: PHP
- Database: MySQL
- Design: Responsive, user-friendly interface

---

**Version:** 1.0.0  
**Last Updated:** May 2026  
**Status:** Production Ready

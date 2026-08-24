# INSTALLATION & SETUP GUIDE
# Bishop Comboni College Attendance Management System

## 📋 COMPLETE CHECKLIST

### Phase 1: Prerequisites
- [ ] Web server (Apache/Nginx) installed
- [ ] PHP 7.4+ installed with MySQLi extension
- [ ] MySQL 5.7+ installed and running
- [ ] Access to command line/terminal

### Phase 2: File Structure
- [ ] Create project directory
- [ ] Download all files
- [ ] Organize into proper folder structure
- [ ] Set file permissions

### Phase 3: Database Setup
- [ ] Create MySQL database
- [ ] Import SQL schema
- [ ] Verify tables created
- [ ] Check sample data

### Phase 4: Configuration
- [ ] Update config.php with database credentials
- [ ] Verify connection
- [ ] Test authentication

### Phase 5: Deployment
- [ ] Copy files to web server
- [ ] Set proper permissions
- [ ] Access via browser
- [ ] Test all features

---

## 🔧 DETAILED SETUP INSTRUCTIONS

### STEP 1: FOLDER STRUCTURE

Create this folder structure on your server:

```
attendance-management/
├── index.html
├── dashboard.html
├── config.php
├── auth.php
├── attendance.php
├── classes.php
├── students.php
├── admin.php
├── attendance_system.sql
├── README.md
├── SETUP_GUIDE.md
├── css/
│   ├── styles.css
│   ├── auth.css
│   └── dashboard.css
└── js/
    ├── utils.js
    ├── auth.js
    ├── app.js
    ├── dashboard.js
    ├── attendance.js
    ├── reports.js
    └── admin.js
```

### STEP 2: DATABASE SETUP (MySQL)

#### Option A: Using Command Line

```bash
# Open MySQL
mysql -u root -p

# Create database
CREATE DATABASE attendance_system;
USE attendance_system;

# Import SQL file
SOURCE /path/to/attendance_system.sql;

# Verify
SHOW TABLES;
SELECT * FROM users;
```

#### Option B: Using phpMyAdmin

1. Open phpMyAdmin in browser (usually http://localhost/phpmyadmin)
2. Click on "Databases" tab
3. Enter database name: `attendance_system`
4. Click "Create"
5. Select the new database
6. Click on "Import" tab
7. Choose `attendance_system.sql` file
8. Click "Go/Import"

#### Option C: Using MySQL Workbench

1. Open MySQL Workbench
2. Connect to your MySQL server
3. Go to File → Open SQL Script
4. Select `attendance_system.sql`
5. Click Execute
6. Wait for completion

---

### STEP 3: CONFIGURE DATABASE CONNECTION

Edit `config.php`:

```php
<?php
// Find these lines and update with your credentials:

define('DB_HOST', 'localhost');      // Your MySQL host
define('DB_USER', 'root');           // Your MySQL username
define('DB_PASS', 'password');       // Your MySQL password (change if you have one)
define('DB_NAME', 'attendance_system'); // Database name (keep as is if following guide)

?>
```

**Common configurations:**

For XAMPP (Windows):
```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
```

For LAMP (Linux):
```php
define('DB_HOST', 'localhost');
define('DB_USER', 'attendance_user');
define('DB_PASS', 'strong_password');
```

For cPanel Hosting:
```php
define('DB_HOST', 'localhost');
define('DB_USER', 'yourusername_dbuser');
define('DB_PASS', 'your_cpanel_password');
```

---

### STEP 4: TEST DATABASE CONNECTION

Create a test file `test_connection.php`:

```php
<?php
require_once 'config.php';

if ($conn->connect_error) {
    die('Connection failed: ' . $conn->connect_error);
}

echo 'Connected successfully!<br>';
echo 'Database: ' . DB_NAME . '<br>';

// Test query
$result = $conn->query('SELECT COUNT(*) as count FROM users');
$row = $result->fetch_assoc();
echo 'Total users: ' . $row['count'];
?>
```

Access this file in your browser and you should see "Connected successfully!"

---

### STEP 5: FILE PERMISSIONS (Linux/Mac)

```bash
# Navigate to your project directory
cd /var/www/html/attendance-management/

# Set directory permissions
chmod 755 .
chmod 755 css js

# Set file permissions
chmod 644 *.php *.html
chmod 644 css/*.css
chmod 644 js/*.js

# Make uploads writable (if you add upload feature later)
chmod 777 uploads/
```

---

### STEP 6: WEB SERVER CONFIGURATION

#### For Apache

Create/edit `.htaccess` in your project root:

```apache
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteBase /attendance-management/
    
    # Prevent direct access to sensitive files
    <FilesMatch "\.(sql|env|config)$">
        Order Allow,Deny
        Deny from all
    </FilesMatch>
</IfModule>
```

#### For Nginx

Add to your nginx config:

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/html/attendance-management;
    index index.html index.php;

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php-fpm.sock;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
        include fastcgi_params;
    }

    # Protect sensitive files
    location ~ \.(sql|env|config)$ {
        deny all;
    }
}
```

---

### STEP 7: VERIFY INSTALLATION

1. **Open Login Page:**
   ```
   http://localhost/attendance-management/index.html
   ```

2. **Test Default Credentials:**
   - Username: `admin`
   - Password: `admin123`
   - Click "Sign In"

3. **Expected Result:**
   - You should be redirected to the dashboard
   - Dashboard should display statistics
   - All navigation links should be clickable

---

### STEP 8: FIRST-TIME SETUP TASKS

After successful login:

1. **Change Admin Password** (Recommended)
   - Update directly in database:
   ```sql
   UPDATE users SET password = MD5('new_secure_password') WHERE username = 'admin';
   ```

2. **Create Additional Users**
   - Go to Administration → User Management
   - Click "Register New User"
   - Add teachers and admin users as needed

3. **Create Classes**
   - Go to Classes
   - Add your school's classes (S1A, S1B, etc.)
   - Assign class teachers

4. **Add Students**
   - Go to Students
   - Add students to their respective classes
   - Fill in contact information

5. **Record First Attendance**
   - Go to Record Attendance
   - Select a class and date
   - Mark student attendance
   - Save

---

## ⚠️ IMPORTANT SECURITY NOTES

### Before Going Live

1. **Change Default Passwords**
   ```sql
   UPDATE users SET password = MD5('new_strong_password') WHERE username = 'admin';
   ```

2. **Disable Sample Data** (Optional)
   ```sql
   UPDATE users SET is_active = FALSE WHERE username IN ('mbalozi', 'kabugo', 'ssali', 'nakacwa');
   ```

3. **Update API Endpoint**
   In `js/utils.js`, change:
   ```javascript
   const API_BASE = './'; // Change to your actual API path if different
   ```

4. **Enable HTTPS**
   - Use SSL certificate
   - Update all API calls to use HTTPS
   - Set secure cookie flags

5. **Database Backups**
   ```bash
   # Regular backup script
   mysqldump -u root -p attendance_system > backup_$(date +%Y%m%d).sql
   ```

6. **Remove Test Files**
   - Delete `test_connection.php` after testing

7. **Update PHP Configuration**
   In `config.php`:
   ```php
   error_reporting(0);  // Hide errors in production
   ini_set('display_errors', 0);
   ```

---

## 🐛 TROUBLESHOOTING

### Problem: "Connection failed" error

**Solution:**
- Check MySQL is running
- Verify credentials in config.php
- Check database exists: `SHOW DATABASES;`
- Check user has proper permissions

### Problem: "Cannot find file" error

**Solution:**
- Verify all files are in correct folders
- Check folder structure matches the guide
- Verify permissions (especially for PHP files)
- Check web server can read files

### Problem: Login page appears but login fails

**Solution:**
- Check browser console for errors (F12 → Console)
- Verify database is running
- Check PHP error logs
- Ensure auth.php exists and is readable

### Problem: Attendance table shows no students

**Solution:**
- Verify students exist in database
- Check class assignment: `SELECT * FROM students WHERE class_id = X;`
- Verify class exists and is active
- Check student is assigned to selected class

### Problem: Database import fails

**Solution:**
- Check SQL file is complete and valid
- Use smaller chunks if importing large file
- Check MySQL version compatibility
- Try using phpmyadmin instead of command line

---

## 📞 GETTING HELP

### Enable Debug Mode (for troubleshooting)

In `config.php`, change:
```php
error_reporting(E_ALL);
ini_set('display_errors', 1);
```

### Check Logs

1. **PHP Errors:**
   - XAMPP: `C:\xampp\apache\logs\error.log`
   - Linux: `/var/log/apache2/error.log`
   - Nginx: `/var/log/nginx/error.log`

2. **MySQL Errors:**
   - XAMPP: `C:\xampp\mysql\data\mysql.log`
   - Linux: `/var/log/mysql/error.log`

3. **Browser Console:**
   - Press F12 to open Developer Tools
   - Go to Console tab
   - Look for JavaScript errors

---

## ✅ FINAL VERIFICATION CHECKLIST

- [ ] Database created and populated
- [ ] All files uploaded to server
- [ ] config.php has correct database credentials
- [ ] Login page loads without errors
- [ ] Can login with admin credentials
- [ ] Dashboard displays correctly
- [ ] Can record attendance
- [ ] Can generate reports
- [ ] Can manage students and classes
- [ ] Browser console shows no errors
- [ ] No SQL errors in database logs

---

## 🚀 NEXT STEPS

After successful installation:

1. **Customize** - Update school name, colors, etc.
2. **Populate Data** - Add all teachers, classes, and students
3. **Train Users** - Teach teachers how to use the system
4. **Backup** - Set up regular database backups
5. **Monitor** - Check system logs regularly
6. **Update** - Keep PHP and MySQL updated

---

**Need more help?** Refer to README.md for detailed feature documentation.

Version: 1.0.0 | Last Updated: May 2026

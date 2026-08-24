/**
 * Reports Module
 * Handles report generation and viewing
 */

/**
 * Initialize reports page
 */
function initializeReportsPage() {
    const generateReportBtn = document.getElementById('generateReportBtn');
    const exportReportBtn = document.getElementById('exportReportBtn');

    if (generateReportBtn) {
        generateReportBtn.addEventListener('click', generateReport);
    }

    if (exportReportBtn) {
        exportReportBtn.addEventListener('click', exportReport);
    }
}

/**
 * Generate report based on filters
 */
async function generateReport() {
    const classId = document.getElementById('reportClass').value;
    const startDate = document.getElementById('reportStartDate').value;
    const endDate = document.getElementById('reportEndDate').value;
    const reportType = document.getElementById('reportType').value;

    if (!startDate || !endDate) {
        showToast('Please select date range', 'error');
        return;
    }

    if (new Date(startDate) > new Date(endDate)) {
        showToast('Start date cannot be after end date', 'error');
        return;
    }

    try {
        let endpoint = `attendance.php?action=get_attendance_history&start_date=${startDate}&end_date=${endDate}`;
        
        if (classId) {
            endpoint += `&class_id=${classId}`;
        }

        const response = await apiCall(endpoint);

        if (response.success) {
            displayReportResults(response.records, classId, startDate, endDate, reportType);
        } else {
            showToast('Error generating report', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Network error', 'error');
    }
}

/**
 * Display report results
 */
function displayReportResults(records, classId, startDate, endDate, reportType) {
    const reportResults = document.getElementById('reportResults');
    reportResults.innerHTML = '';

    if (records.length === 0) {
        reportResults.innerHTML = '<p class="text-center">No attendance records found for the selected period</p>';
        return;
    }

    // Group records by date
    const groupedRecords = {};
    records.forEach(record => {
        if (!groupedRecords[record.attendance_date]) {
            groupedRecords[record.attendance_date] = [];
        }
        groupedRecords[record.attendance_date].push(record);
    });

    let html = `<div style="margin-bottom: 20px;">
        <p><strong>Report Period:</strong> ${formatDate(startDate)} to ${formatDate(endDate)}</p>
        <p><strong>Report Type:</strong> ${reportType}</p>
        <p><strong>Total Records:</strong> ${records.length}</p>
    </div>`;

    // Create table for each date
    Object.keys(groupedRecords).sort().reverse().forEach(date => {
        const dayRecords = groupedRecords[date];
        
        html += `<div style="margin-bottom: 30px;">
            <h3 style="margin-bottom: 10px;">${formatDate(date)}</h3>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Student</th>
                        <th>Status</th>
                        <th>Notes</th>
                        <th>Recorded By</th>
                    </tr>
                </thead>
                <tbody>`;

        dayRecords.forEach(record => {
            const statusColor = {
                'Present': '#10b981',
                'Absent': '#ef4444',
                'Late': '#f59e0b',
                'Excused': '#3b82f6'
            };
            const color = statusColor[record.status] || '#6b7280';

            html += `<tr>
                <td><strong>${record.first_name} ${record.last_name}</strong><br><small>${record.student_number}</small></td>
                <td><span style="color: ${color}; font-weight: 600;">${record.status}</span></td>
                <td>${record.notes || '-'}</td>
                <td>${record.recorded_by_name || 'N/A'}</td>
            </tr>`;
        });

        html += `</tbody></table></div>`;
    });

    reportResults.innerHTML = html;
}

/**
 * Export report to CSV
 */
function exportReport() {
    const reportResults = document.getElementById('reportResults');
    
    if (!reportResults.innerHTML) {
        showToast('Please generate a report first', 'error');
        return;
    }

    const startDate = document.getElementById('reportStartDate').value;
    const endDate = document.getElementById('reportEndDate').value;
    const classId = document.getElementById('reportClass').value;

    try {
        let endpoint = `attendance.php?action=get_attendance_history&start_date=${startDate}&end_date=${endDate}`;
        
        if (classId) {
            endpoint += `&class_id=${classId}`;
        }

        // For now, we'll create a simple CSV from the displayed data
        // In a production app, you'd want the backend to handle this
        
        const table = reportResults.querySelector('.data-table');
        if (table) {
            const csv = [];
            const rows = table.querySelectorAll('tr');

            rows.forEach(row => {
                const cells = row.querySelectorAll('th, td');
                const rowData = Array.from(cells).map(cell => {
                    let text = cell.textContent.trim();
                    // Remove extra whitespace and newlines
                    text = text.replace(/\s+/g, ' ');
                    // Escape quotes
                    text = text.replace(/"/g, '""');
                    return `"${text}"`;
                });
                csv.push(rowData.join(','));
            });

            const csvContent = csv.join('\n');
            const blob = new Blob([csvContent], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `attendance_report_${startDate}_to_${endDate}.csv`;
            a.click();
            window.URL.revokeObjectURL(url);

            showToast('Report exported successfully', 'success');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Error exporting report', 'error');
    }
}

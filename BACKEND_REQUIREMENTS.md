# Backend API Requirements for Production-Ready Features

This document outlines all backend endpoints needed to make the frontend production-ready with real data.

## 1. Dashboard Endpoints

### 1.1 Dashboard Statistics
**Endpoint:** `GET /api/dashboard/stats/`

**Response:**
```json
{
  "total_projects": 12,
  "active_scans": 3,
  "critical_issues": 5,
  "resolved_issues": 28,
  "total_issues": 45,
  "high_issues": 12,
  "medium_issues": 8,
  "low_issues": 20,
  "changes": {
    "total_projects": {
      "value": 2,
      "period": "month",
      "type": "positive"
    },
    "critical_issues": {
      "value": -3,
      "period": "week",
      "type": "positive"
    },
    "resolved_issues": {
      "value": 12,
      "period": "week",
      "type": "positive"
    }
  }
}
```

### 1.2 Security Score
**Endpoint:** `GET /api/dashboard/security-score/`

**Response:**
```json
{
  "overall_score": 85,
  "critical_issues_score": 92,
  "code_coverage": 78,
  "last_updated": "2024-03-20T14:30:25Z"
}
```

**Calculation Logic:**
- Overall Score: Based on total issues, severity distribution, and resolved issues
- Critical Issues Score: Percentage of critical issues resolved
- Code Coverage: Percentage of code scanned (optional metric)

### 1.3 Recent Scans
**Endpoint:** `GET /api/dashboard/recent-scans/?limit=5`

**Response:**
```json
{
  "scans": [
    {
      "id": 123,
      "project_id": 5,
      "project_name": "E-commerce API",
      "status": "completed",
      "total_issues": 3,
      "critical_issues": 1,
      "started_at": "2024-03-20T12:30:25Z",
      "completed_at": "2024-03-20T12:35:10Z",
      "analysis_type": "sql-injection",
      "duration_seconds": 285
    },
    {
      "id": 124,
      "project_id": 3,
      "project_name": "Auth Service",
      "status": "running",
      "total_issues": 1,
      "started_at": "2024-03-20T14:25:00Z",
      "analysis_type": "xss",
      "duration_seconds": 300
    }
  ]
}
```

## 2. Logs Endpoints

### 2.1 Get System Logs
**Endpoint:** `GET /api/logs/?page=1&page_size=50&level=INFO&project_id=5&search=scan`

**Query Parameters:**
- `page`: Page number (default: 1)
- `page_size`: Items per page (default: 50)
- `level`: Filter by log level (INFO, WARNING, ERROR, DEBUG)
- `project_id`: Filter by project ID
- `search`: Search in log message
- `start_date`: Filter logs from date (ISO format)
- `end_date`: Filter logs to date (ISO format)

**Response:**
```json
{
  "count": 150,
  "next": "http://localhost:8000/api/logs/?page=2",
  "previous": null,
  "results": [
    {
      "id": 1001,
      "timestamp": "2024-03-20T14:30:25Z",
      "level": "INFO",
      "project_id": 5,
      "project_name": "E-commerce API",
      "message": "Started vulnerability scan",
      "analysis_id": 123,
      "metadata": {}
    },
    {
      "id": 1002,
      "timestamp": "2024-03-20T14:30:26Z",
      "level": "WARNING",
      "project_id": 5,
      "project_name": "E-commerce API",
      "message": "Potential SQL injection vulnerability detected in users.ts",
      "analysis_id": 123,
      "vulnerability_id": 456,
      "metadata": {
        "file_path": "src/api/users.ts",
        "line_number": 156
      }
    },
    {
      "id": 1003,
      "timestamp": "2024-03-20T14:30:27Z",
      "level": "ERROR",
      "project_id": 5,
      "project_name": "E-commerce API",
      "message": "Critical security issue found: Unhandled user input in API endpoint",
      "analysis_id": 123,
      "vulnerability_id": 457,
      "metadata": {
        "file_path": "src/api/users.ts",
        "line_number": 156,
        "severity": "critical"
      }
    }
  ]
}
```

### 2.2 Export Logs
**Endpoint:** `GET /api/logs/export/?format=csv&level=ERROR&start_date=2024-03-01`

**Query Parameters:**
- `format`: Export format (csv, json, txt)
- All filters from GET endpoint apply

**Response:** File download (CSV/JSON/TXT)

## 3. Reports Endpoints

### 3.1 Get All Vulnerabilities
**Endpoint:** `GET /api/vulnerabilities/?severity=critical&status=open&project_id=5&search=sql`

**Query Parameters:**
- `severity`: Filter by severity (critical, high, medium, low)
- `status`: Filter by status (open, in_progress, resolved, false_positive)
- `project_id`: Filter by project ID
- `vulnerability_type`: Filter by type (sql-injection, xss, etc.)
- `search`: Search in title, description, file_path
- `page`: Page number
- `page_size`: Items per page
- `ordering`: Sort field (e.g., `-created_at`, `severity`)

**Response:**
```json
{
  "count": 150,
  "next": "http://localhost:8000/api/vulnerabilities/?page=2",
  "previous": null,
  "results": [
    {
      "id": 456,
      "vulnerability_id": "VUL-001",
      "title": "SQL Injection in users.ts",
      "description": "Direct string concatenation in SQL query",
      "severity": "critical",
      "vulnerability_type": "sql-injection",
      "status": "open",
      "project_id": 5,
      "project_name": "E-commerce API",
      "file_path": "src/api/users.ts",
      "line_number": 156,
      "code_snippet": "query = 'SELECT * FROM users WHERE id = ' + user_id",
      "created_at": "2024-03-20T14:30:27Z",
      "updated_at": "2024-03-20T14:30:27Z",
      "analysis_id": 123
    }
  ]
}
```

### 3.2 Export Vulnerabilities Report
**Endpoint:** `GET /api/vulnerabilities/export/?format=pdf&severity=critical`

**Query Parameters:**
- `format`: Export format (pdf, csv, json, xlsx)
- All filters from GET endpoint apply

**Response:** File download

### 3.3 Update Vulnerability Status
**Endpoint:** `PATCH /api/vulnerabilities/{id}/`

**Request Body:**
```json
{
  "status": "in_progress"  // or "resolved", "false_positive"
}
```

**Response:**
```json
{
  "id": 456,
  "status": "in_progress",
  "updated_at": "2024-03-20T15:00:00Z"
}
```

## 4. Notifications Endpoints

### 4.1 Get Notifications
**Endpoint:** `GET /api/notifications/?unread_only=true&page=1&page_size=20`

**Query Parameters:**
- `unread_only`: Filter only unread notifications (boolean)
- `type`: Filter by type (critical, success, info, warning)
- `page`: Page number
- `page_size`: Items per page

**Response:**
```json
{
  "count": 25,
  "unread_count": 2,
  "next": null,
  "previous": null,
  "results": [
    {
      "id": 1,
      "type": "critical",
      "title": "Critical Vulnerability Detected",
      "message": "SQL injection vulnerability found in E-commerce API",
      "project_id": 5,
      "project_name": "E-commerce API",
      "vulnerability_id": 456,
      "analysis_id": 123,
      "read": false,
      "created_at": "2024-03-20T12:30:27Z",
      "read_at": null
    },
    {
      "id": 2,
      "type": "success",
      "title": "Scan Completed",
      "message": "No vulnerabilities found in latest scan",
      "project_id": 3,
      "project_name": "Auth Service",
      "analysis_id": 120,
      "read": true,
      "created_at": "2024-03-20T10:00:00Z",
      "read_at": "2024-03-20T10:05:00Z"
    }
  ]
}
```

### 4.2 Mark Notification as Read
**Endpoint:** `PATCH /api/notifications/{id}/read/`

**Response:**
```json
{
  "id": 1,
  "read": true,
  "read_at": "2024-03-20T15:00:00Z"
}
```

### 4.3 Mark All as Read
**Endpoint:** `POST /api/notifications/mark-all-read/`

**Response:**
```json
{
  "message": "All notifications marked as read",
  "updated_count": 5
}
```

### 4.4 Delete Notification
**Endpoint:** `DELETE /api/notifications/{id}/`

**Response:**
```json
{
  "message": "Notification deleted successfully"
}
```

### 4.5 Delete All Notifications
**Endpoint:** `DELETE /api/notifications/delete-all/`

**Response:**
```json
{
  "message": "All notifications deleted",
  "deleted_count": 25
}
```

## 5. Analysis Export Endpoints

### 5.1 Export Analysis Report
**Endpoint:** `GET /api/analysis/{id}/export/?format=pdf`

**Query Parameters:**
- `format`: Export format (pdf, csv, json, xlsx)

**Response:** File download

## 6. Additional Utility Endpoints

### 6.1 Get Analysis Status (for polling)
**Endpoint:** `GET /api/analysis/{id}/status/`

**Response:**
```json
{
  "id": 123,
  "status": "running",
  "progress": 65,
  "current_step": "Scanning JavaScript files",
  "files_scanned": 150,
  "total_files": 230,
  "started_at": "2024-03-20T14:25:00Z",
  "estimated_completion": "2024-03-20T14:35:00Z"
}
```

### 6.2 Get All Projects Summary
**Endpoint:** `GET /api/projects/summary/`

**Response:**
```json
{
  "projects": [
    {
      "id": 5,
      "name": "E-commerce API",
      "total_analyses": 15,
      "total_vulnerabilities": 23,
      "critical_vulnerabilities": 3,
      "last_scan": "2024-03-20T12:35:10Z",
      "last_scan_status": "completed"
    }
  ]
}
```

## Implementation Notes

### Logging System
The backend should log:
- Analysis start/completion events
- Vulnerability detections
- Errors during analysis
- System events

**Log Levels:**
- `INFO`: Normal operations (scan started, completed)
- `WARNING`: Potential issues (potential vulnerabilities)
- `ERROR`: Critical issues (actual vulnerabilities, analysis failures)
- `DEBUG`: Detailed debugging information

### Notifications System
Notifications should be automatically created for:
- Critical vulnerabilities detected
- Analysis completed
- Analysis failed
- New scan started (optional)

### Security Score Calculation
```
Overall Score = 100 - (critical_issues * 10 + high_issues * 5 + medium_issues * 2 + low_issues * 1)
Critical Issues Score = (resolved_critical / total_critical) * 100
```

### Export Formats
- **PDF**: Formatted report with charts and tables
- **CSV**: Raw data for spreadsheet analysis
- **JSON**: Machine-readable format
- **XLSX**: Excel format with multiple sheets

## Database Models Needed

### Log Model
```python
class SystemLog(models.Model):
    timestamp = models.DateTimeField(auto_now_add=True)
    level = models.CharField(max_length=10)  # INFO, WARNING, ERROR, DEBUG
    project = models.ForeignKey(Project, null=True, on_delete=models.SET_NULL)
    analysis = models.ForeignKey(AnalysisResult, null=True, on_delete=models.SET_NULL)
    vulnerability = models.ForeignKey(Vulnerability, null=True, on_delete=models.SET_NULL)
    message = models.TextField()
    metadata = models.JSONField(default=dict)
```

### Notification Model
```python
class Notification(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    type = models.CharField(max_length=20)  # critical, success, info, warning
    title = models.CharField(max_length=200)
    message = models.TextField()
    project = models.ForeignKey(Project, null=True, on_delete=models.SET_NULL)
    analysis = models.ForeignKey(AnalysisResult, null=True, on_delete=models.SET_NULL)
    vulnerability = models.ForeignKey(Vulnerability, null=True, on_delete=models.SET_NULL)
    read = models.BooleanField(default=False)
    read_at = models.DateTimeField(null=True)
    created_at = models.DateTimeField(auto_now_add=True)
```

## Priority Implementation Order

1. **High Priority:**
   - Dashboard statistics endpoint
   - Recent scans endpoint
   - Get all vulnerabilities endpoint (for Reports page)
   - Get notifications endpoint

2. **Medium Priority:**
   - System logs endpoint
   - Security score endpoint
   - Notification actions (mark as read, delete)

3. **Low Priority:**
   - Export functionality (can use existing analysis data)
   - Analysis status polling (nice to have for real-time updates)


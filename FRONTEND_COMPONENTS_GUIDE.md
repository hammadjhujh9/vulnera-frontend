# Frontend Components Guide

This guide documents the frontend components and their integration with the Django backend API for the Vulnera Guard application.

## Overview

The frontend is built with Next.js 13 (App Router), TypeScript, and uses shadcn/ui components. It provides a complete GitHub integration system for vulnerability analysis.

## Project Structure

```
app/
├── layout.tsx                 # Root layout with AuthProvider
├── page.tsx                   # Landing page (redirects to /login)
├── login/page.tsx             # User login page
├── signup/page.tsx            # User registration page
├── dashboard/page.tsx         # Main dashboard (placeholder)
├── profile/page.tsx           # User profile and GitHub status
├── projects/page.tsx          # GitHub repositories and imported projects
└── globals.css               # Global styles

components/
├── sidebar.tsx                # Main navigation sidebar
├── github-connect.tsx         # GitHub connection form
├── repositories-list.tsx      # GitHub repositories display
└── imported-projects.tsx      # Imported projects display

contexts/
└── AuthContext.tsx           # Authentication state management

lib/
└── github-service.ts         # API service class for GitHub integration

hooks/
└── use-toast.ts              # Toast notification hook
```

## Core Components

### 1. Authentication System

#### AuthContext (`contexts/AuthContext.tsx`)
Global authentication state management using React Context.

**Key Features:**
- User authentication state
- Automatic session checking on app load
- Login/logout functionality
- Session management with backend

**API Integration:**
- `GET /api/profile/` - Check authentication status
- `POST /api/logout/` - Logout user
- CSRF token management

#### Login Page (`app/login/page.tsx`)
User authentication interface.

**Features:**
- Username/password form
- Form validation
- Loading states
- Error handling with toast notifications
- Redirect to dashboard on success

**API Integration:**
- `POST /api/login/` - User login
- CSRF token handling

#### Signup Page (`app/signup/page.tsx`)
User registration interface.

**Features:**
- Username/email/password form
- Form validation
- Loading states
- Error handling
- Redirect to login on success

**API Integration:**
- `POST /api/signup/` - User registration
- CSRF token handling

### 2. GitHub Integration System

#### GitHubService (`lib/github-service.ts`)
Centralized API service for all GitHub-related operations.

**Key Methods:**
```typescript
// Authentication
async signup(userData: UserData): Promise<SignupResponse>
async login(credentials: LoginCredentials): Promise<LoginResponse>
async logout(): Promise<LogoutResponse>
async getProfile(): Promise<ProfileResponse>

// GitHub Integration
async getGitHubStatus(): Promise<GitHubStatusResponse>
async connectGitHub(accessToken: string): Promise<GitHubConnectResponse>
async disconnectGitHub(): Promise<DisconnectResponse>
async getRepositories(): Promise<RepositoriesResponse>
async importProject(repoId: number, repoName: string, repoFullName: string): Promise<ImportProjectResponse>
async getImportedProjects(): Promise<ImportedProjectsResponse>
```

**Features:**
- Automatic CSRF token management
- Session cookie handling (`credentials: 'include'`)
- Error handling and retry logic
- TypeScript interfaces for all API responses
- Fresh CSRF token for each request (security best practice)

#### Projects Page (`app/projects/page.tsx`)
Main GitHub integration interface.

**Features:**
- GitHub connection status checking
- Repository listing with import functionality
- Imported projects management
- Tab-based navigation (Repositories/Imported Projects)
- Search and filtering capabilities
- Loading states and error handling

**API Integration:**
- `GET /api/github/status/` - Check GitHub connection status
- `GET /api/github/repositories/` - Fetch user repositories
- `POST /api/github/import/` - Import repository
- `GET /api/github/projects/` - Fetch imported projects

**UI States:**
1. **Loading State**: Shows spinner while checking GitHub status
2. **Not Connected**: Shows "Connect GitHub" button
3. **Connected**: Shows tabs with repositories and imported projects

#### GitHub Connect Component (`components/github-connect.tsx`)
GitHub account connection interface.

**Features:**
- Personal Access Token input form
- Token validation
- Loading states
- Error handling with specific messages
- Success feedback

**API Integration:**
- `POST /api/github/connect/` - Connect GitHub account
- CSRF token handling

#### Repositories List Component (`components/repositories-list.tsx`)
Displays GitHub repositories with import functionality.

**Features:**
- Repository cards with metadata (stars, forks, language, etc.)
- Import button for each repository
- Import status indicators
- Search and filter functionality
- Loading states

**API Integration:**
- `POST /api/github/import/` - Import repository
- `GET /api/github/repositories/` - Refresh repository list

#### Imported Projects Component (`components/imported-projects.tsx`)
Displays imported projects with status information.

**Features:**
- Project cards with import status
- Status indicators (pending, importing, completed, failed)
- Error message display
- Local path information
- Refresh functionality

**API Integration:**
- `GET /api/github/projects/` - Fetch imported projects

### 3. Navigation and Layout

#### Sidebar (`components/sidebar.tsx`)
Main navigation component.

**Features:**
- Navigation menu items
- User profile display
- Logout functionality
- Active route highlighting
- Responsive design

#### Profile Page (`app/profile/page.tsx`)
User profile and GitHub connection status.

**Features:**
- User information display
- GitHub connection status
- GitHub username display
- Connection management actions
- Logout functionality

**API Integration:**
- `GET /api/profile/` - Fetch user profile
- `GET /api/github/status/` - Check GitHub connection
- `POST /api/logout/` - Logout user

## API Integration Details

### Authentication Flow
1. User enters credentials on login page
2. Frontend sends POST request to `/api/login/` with CSRF token
3. Backend responds with user data and sets session cookie
4. Frontend stores user data in AuthContext
5. Subsequent requests include session cookie automatically

### GitHub Integration Flow
1. User clicks "Connect GitHub" button
2. Frontend shows GitHub Connect form
3. User enters Personal Access Token
4. Frontend sends POST request to `/api/github/connect/` with CSRF token
5. Backend validates token and stores connection
6. Frontend refreshes GitHub status and shows repositories

### CSRF Protection
All POST/PUT/DELETE requests include CSRF token:
1. Frontend fetches CSRF token from `/api/csrf-token/`
2. Token is included in `X-CSRFToken` header
3. Fresh token is fetched for each request (security best practice)

### Error Handling
- Network errors are caught and displayed to user
- Authentication errors redirect to login page
- CSRF errors are handled with retry logic
- Backend error messages are displayed to user

## TypeScript Interfaces

### Core Types
```typescript
interface User {
  id: number;
  username: string;
  email: string;
  is_authenticated: boolean;
}

interface GitHubStatusResponse {
  authenticated: boolean;
  github_connected: boolean;
  github_username?: string;
  github_id?: number;
  avatar_url?: string;
  message?: string;
}

interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  description: string;
  url: string;
  clone_url: string;
  ssh_url: string;
  language: string;
  stars: number;
  forks: number;
  size: number;
  private: boolean;
  created_at: string;
  updated_at: string;
  is_imported: boolean;
}

interface ImportedProject {
  id: number;
  name: string;
  full_name: string;
  description: string;
  url: string;
  language: string;
  stars: number;
  forks: number;
  private: boolean;
  status: 'pending' | 'importing' | 'completed' | 'failed';
  error: string | null;
  local_path: string;
  created_at: string;
  updated_at: string;
}
```

## State Management

### Authentication State
- Managed by AuthContext
- Global user state
- Automatic session checking
- Login/logout actions

### GitHub Integration State
- Managed by individual components
- GitHub connection status
- Repository list state
- Imported projects state
- Loading and error states

## UI Components (shadcn/ui)

### Used Components
- **Button**: Primary actions, form submissions
- **Input**: Form inputs, search fields
- **Label**: Form labels
- **Card**: Content containers
- **Dialog**: Modal dialogs
- **Tabs**: Navigation tabs
- **Toast**: Notifications
- **Badge**: Status indicators
- **Checkbox**: Form checkboxes

### Styling
- Tailwind CSS for styling
- shadcn/ui component library
- Responsive design
- Dark/light mode support
- Consistent design system

## Error Handling Strategy

### Frontend Error Handling
1. **Network Errors**: Display user-friendly messages
2. **Authentication Errors**: Redirect to login page
3. **CSRF Errors**: Retry with fresh token
4. **Validation Errors**: Show field-specific errors
5. **Server Errors**: Display backend error messages

### Error Display
- Toast notifications for immediate feedback
- Inline error messages for form validation
- Error boundaries for component crashes
- Console logging for debugging

## Security Considerations

### Frontend Security
- CSRF token protection for all state-changing requests
- Session cookie handling with `credentials: 'include'`
- Input validation and sanitization
- XSS prevention through React's built-in protection
- Secure token storage (not in localStorage)

### API Security Integration
- All requests include proper headers
- CSRF tokens are always fresh
- Session cookies are automatically included
- Error messages don't expose sensitive information

## Performance Optimizations

### Frontend Optimizations
- Component lazy loading
- Image optimization
- Bundle splitting
- Caching strategies
- Minimal re-renders

### API Optimizations
- Request deduplication
- Loading states to prevent multiple requests
- Error retry logic
- Efficient state management

## Development Guidelines

### Code Organization
- Components are organized by feature
- Shared components in `/components`
- API logic centralized in service classes
- TypeScript for type safety
- Consistent naming conventions

### Testing Considerations
- Components are testable with React Testing Library
- API service can be mocked for testing
- Error scenarios are handled gracefully
- Loading states are properly managed

## Deployment Notes

### Environment Configuration
- API base URL configurable via environment variables
- CORS settings for production domains
- Build optimization for production
- Static file serving configuration

### Browser Compatibility
- Modern browsers (Chrome, Firefox, Safari, Edge)
- ES6+ features supported
- Responsive design for mobile devices
- Progressive Web App capabilities

## Troubleshooting Guide

### Common Issues
1. **CSRF Token Errors**: Ensure fresh token for each request
2. **Session Expiration**: Handle 401 responses with redirect to login
3. **Network Errors**: Implement proper error handling and retry logic
4. **Loading States**: Prevent multiple simultaneous requests
5. **State Management**: Ensure proper state updates after API calls

### Debug Information
- Console logging for API requests/responses
- Network tab for request debugging
- React DevTools for state inspection
- Error boundaries for crash reporting

## API Endpoints Used

### Authentication
- `POST /api/signup/` - User registration
- `POST /api/login/` - User login
- `POST /api/logout/` - User logout
- `GET /api/profile/` - Get user profile

### GitHub Integration
- `GET /api/github/status/` - Check GitHub connection status
- `POST /api/github/connect/` - Connect GitHub account
- `DELETE /api/github/disconnect/` - Disconnect GitHub account
- `GET /api/github/repositories/` - Get user repositories
- `POST /api/github/import/` - Import repository
- `GET /api/github/projects/` - Get imported projects

### Utility
- `GET /api/csrf-token/` - Get CSRF token
- `GET /api/test/` - Test API connectivity

## Complete System Features (Backend Requirements)

### 1. Vulnerability Analysis System

#### Analysis Engine
**Backend Requirements:**
- **Static Code Analysis**: Integration with tools like SonarQube, CodeQL, or custom analyzers
- **Dependency Scanning**: Check for vulnerable dependencies using tools like npm audit, pip-audit
- **Security Pattern Detection**: Custom rules for common vulnerabilities (SQL injection, XSS, etc.)
- **Configuration Analysis**: Check for security misconfigurations

**API Endpoints Needed:**
```
POST /api/analysis/start/          # Start analysis for a project
GET /api/analysis/status/{id}/     # Get analysis status
GET /api/analysis/results/{id}/    # Get analysis results
DELETE /api/analysis/{id}/         # Cancel analysis
```

#### Analysis Results
**Data Structure:**
```typescript
interface AnalysisResult {
  id: number;
  project_id: number;
  status: 'pending' | 'running' | 'completed' | 'failed';
  started_at: string;
  completed_at?: string;
  total_issues: number;
  critical_issues: number;
  high_issues: number;
  medium_issues: number;
  low_issues: number;
  vulnerabilities: Vulnerability[];
  dependencies: Dependency[];
  code_quality: CodeQualityMetrics;
}
```

### 2. Vulnerability Management

#### Vulnerability Tracking
**Backend Requirements:**
- **Vulnerability Database**: Store and manage vulnerability information
- **CVE Integration**: Connect with CVE database for latest vulnerability data
- **Severity Classification**: CVSS scoring and severity levels
- **Remediation Tracking**: Track fixes and patches

**API Endpoints Needed:**
```
GET /api/vulnerabilities/          # Get all vulnerabilities
GET /api/vulnerabilities/{id}/     # Get specific vulnerability
POST /api/vulnerabilities/         # Create vulnerability entry
PUT /api/vulnerabilities/{id}/     # Update vulnerability
DELETE /api/vulnerabilities/{id}/  # Delete vulnerability
GET /api/vulnerabilities/cve/{cve_id}/ # Get CVE information
```

#### Vulnerability Details
**Data Structure:**
```typescript
interface Vulnerability {
  id: number;
  cve_id?: string;
  title: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  cvss_score: number;
  affected_files: string[];
  line_numbers: number[];
  remediation: string;
  references: string[];
  status: 'open' | 'in_progress' | 'resolved' | 'false_positive';
  created_at: string;
  updated_at: string;
}
```

### 3. Reporting System

#### Report Generation
**Backend Requirements:**
- **PDF Report Generation**: Generate comprehensive security reports
- **Excel/CSV Export**: Export vulnerability data
- **Custom Report Templates**: Configurable report formats
- **Scheduled Reports**: Automated report generation

**API Endpoints Needed:**
```
POST /api/reports/generate/        # Generate report
GET /api/reports/{id}/             # Get report
GET /api/reports/{id}/download/    # Download report file
GET /api/reports/                  # List all reports
DELETE /api/reports/{id}/          # Delete report
POST /api/reports/schedule/        # Schedule automated reports
```

#### Report Types
**Data Structure:**
```typescript
interface Report {
  id: number;
  project_id: number;
  report_type: 'security' | 'compliance' | 'summary' | 'detailed';
  format: 'pdf' | 'excel' | 'csv' | 'json';
  status: 'generating' | 'completed' | 'failed';
  file_path?: string;
  generated_at: string;
  parameters: ReportParameters;
}

interface ReportParameters {
  include_critical: boolean;
  include_high: boolean;
  include_medium: boolean;
  include_low: boolean;
  include_false_positives: boolean;
  date_range: {
    start: string;
    end: string;
  };
  sections: string[];
}
```

### 4. Logging and Monitoring

#### System Logs
**Backend Requirements:**
- **Application Logs**: Track all system activities
- **Security Logs**: Monitor security-related events
- **Audit Logs**: Track user actions and changes
- **Error Logs**: Capture and analyze errors

**API Endpoints Needed:**
```
GET /api/logs/                     # Get system logs
GET /api/logs/security/            # Get security logs
GET /api/logs/audit/               # Get audit logs
GET /api/logs/errors/              # Get error logs
POST /api/logs/                    # Create log entry
GET /api/logs/export/              # Export logs
```

#### Log Data Structure
```typescript
interface LogEntry {
  id: number;
  timestamp: string;
  level: 'debug' | 'info' | 'warning' | 'error' | 'critical';
  category: 'system' | 'security' | 'audit' | 'error' | 'analysis';
  message: string;
  user_id?: number;
  ip_address?: string;
  user_agent?: string;
  details: Record<string, any>;
}
```

### 5. Settings and Configuration

#### System Settings
**Backend Requirements:**
- **Global Settings**: System-wide configuration
- **User Preferences**: Individual user settings
- **Analysis Configuration**: Customize analysis parameters
- **Notification Settings**: Configure alerts and notifications

**API Endpoints Needed:**
```
GET /api/settings/                 # Get system settings
PUT /api/settings/                 # Update system settings
GET /api/settings/user/            # Get user preferences
PUT /api/settings/user/            # Update user preferences
GET /api/settings/analysis/        # Get analysis configuration
PUT /api/settings/analysis/        # Update analysis configuration
```

#### Settings Data Structure
```typescript
interface SystemSettings {
  max_concurrent_analyses: number;
  analysis_timeout: number;
  report_retention_days: number;
  notification_email: string;
  security_policies: SecurityPolicy[];
}

interface UserSettings {
  theme: 'light' | 'dark' | 'auto';
  language: string;
  timezone: string;
  notifications: NotificationSettings;
  dashboard_layout: DashboardLayout;
}

interface AnalysisSettings {
  enabled_tools: string[];
  severity_threshold: string;
  custom_rules: CustomRule[];
  scan_depth: number;
  exclude_patterns: string[];
}
```

### 6. Notification System

#### Alert Management
**Backend Requirements:**
- **Email Notifications**: Send alerts via email
- **Webhook Integration**: Send notifications to external systems
- **Real-time Alerts**: WebSocket notifications
- **Notification Rules**: Configurable alert conditions

**API Endpoints Needed:**
```
GET /api/notifications/            # Get notifications
POST /api/notifications/           # Send notification
PUT /api/notifications/{id}/       # Update notification
DELETE /api/notifications/{id}/    # Delete notification
GET /api/notifications/rules/      # Get notification rules
POST /api/notifications/rules/     # Create notification rule
```

#### Notification Data Structure
```typescript
interface Notification {
  id: number;
  user_id: number;
  type: 'email' | 'webhook' | 'in_app' | 'sms';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'sent' | 'failed' | 'read';
  sent_at?: string;
  read_at?: string;
  metadata: Record<string, any>;
}
```

### 7. Dashboard and Analytics

#### Dashboard Data
**Backend Requirements:**
- **Security Metrics**: Overall security posture
- **Trend Analysis**: Historical vulnerability data
- **Project Statistics**: Per-project security metrics
- **Performance Metrics**: System performance data

**API Endpoints Needed:**
```
GET /api/dashboard/metrics/        # Get dashboard metrics
GET /api/dashboard/trends/         # Get trend data
GET /api/dashboard/projects/       # Get project statistics
GET /api/dashboard/alerts/         # Get recent alerts
GET /api/dashboard/performance/    # Get performance metrics
```

#### Dashboard Data Structure
```typescript
interface DashboardMetrics {
  total_projects: number;
  active_analyses: number;
  total_vulnerabilities: number;
  critical_vulnerabilities: number;
  resolved_vulnerabilities: number;
  security_score: number;
  compliance_score: number;
  last_analysis: string;
}

interface TrendData {
  date: string;
  vulnerabilities_found: number;
  vulnerabilities_resolved: number;
  security_score: number;
}
```

### 8. User Management

#### User Roles and Permissions
**Backend Requirements:**
- **Role-based Access Control**: Different permission levels
- **Team Management**: Organize users into teams
- **Project Access Control**: Control access to specific projects
- **API Key Management**: Generate and manage API keys

**API Endpoints Needed:**
```
GET /api/users/                    # Get all users
GET /api/users/{id}/               # Get user details
PUT /api/users/{id}/               # Update user
DELETE /api/users/{id}/            # Delete user
GET /api/users/{id}/permissions/   # Get user permissions
PUT /api/users/{id}/permissions/   # Update user permissions
GET /api/teams/                    # Get teams
POST /api/teams/                   # Create team
GET /api/api-keys/                 # Get API keys
POST /api/api-keys/                # Generate API key
```

#### User Data Structure
```typescript
interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'admin' | 'manager' | 'analyst' | 'viewer';
  is_active: boolean;
  last_login: string;
  created_at: string;
  permissions: Permission[];
  teams: Team[];
}

interface Permission {
  resource: string;
  actions: string[];
}

interface Team {
  id: number;
  name: string;
  description: string;
  members: User[];
  projects: Project[];
}
```

### 9. Integration and Webhooks

#### External Integrations
**Backend Requirements:**
- **GitHub Integration**: Enhanced GitHub API integration
- **GitLab Integration**: Support for GitLab repositories
- **CI/CD Integration**: Jenkins, GitHub Actions, GitLab CI
- **Issue Tracking**: Jira, GitHub Issues integration

**API Endpoints Needed:**
```
GET /api/integrations/             # Get available integrations
POST /api/integrations/            # Configure integration
PUT /api/integrations/{id}/        # Update integration
DELETE /api/integrations/{id}/     # Remove integration
POST /api/integrations/{id}/test/  # Test integration
GET /api/webhooks/                 # Get webhooks
POST /api/webhooks/                # Create webhook
```

### 10. Data Export and Import

#### Data Management
**Backend Requirements:**
- **Bulk Data Export**: Export all data in various formats
- **Data Import**: Import vulnerability data from external sources
- **Backup and Restore**: System backup functionality
- **Data Migration**: Tools for data migration

**API Endpoints Needed:**
```
POST /api/export/                  # Export data
GET /api/export/{id}/              # Get export status
GET /api/export/{id}/download/     # Download export
POST /api/import/                  # Import data
GET /api/import/{id}/              # Get import status
POST /api/backup/                  # Create backup
POST /api/restore/                 # Restore from backup
```

## Frontend Components for New Features

### 1. Analysis Dashboard Component
```typescript
// components/analysis-dashboard.tsx
interface AnalysisDashboardProps {
  projectId: number;
  analysisResults: AnalysisResult[];
  onStartAnalysis: (projectId: number) => void;
  onViewResults: (analysisId: number) => void;
}
```

### 2. Vulnerability List Component
```typescript
// components/vulnerability-list.tsx
interface VulnerabilityListProps {
  vulnerabilities: Vulnerability[];
  onViewDetails: (vulnerabilityId: number) => void;
  onUpdateStatus: (vulnerabilityId: number, status: string) => void;
  filters: VulnerabilityFilters;
}
```

### 3. Report Generator Component
```typescript
// components/report-generator.tsx
interface ReportGeneratorProps {
  projectId: number;
  onGenerateReport: (parameters: ReportParameters) => void;
  reportTemplates: ReportTemplate[];
}
```

### 4. Settings Panel Component
```typescript
// components/settings-panel.tsx
interface SettingsPanelProps {
  settings: SystemSettings | UserSettings;
  onSaveSettings: (settings: any) => void;
  settingsType: 'system' | 'user' | 'analysis';
}
```

### 5. Notification Center Component
```typescript
// components/notification-center.tsx
interface NotificationCenterProps {
  notifications: Notification[];
  onMarkAsRead: (notificationId: number) => void;
  onDeleteNotification: (notificationId: number) => void;
}
```

### 6. Log Viewer Component
```typescript
// components/log-viewer.tsx
interface LogViewerProps {
  logs: LogEntry[];
  logType: 'system' | 'security' | 'audit' | 'error';
  onFilterLogs: (filters: LogFilters) => void;
  onExportLogs: () => void;
}
```

## Database Schema Requirements

### Core Tables
```sql
-- Analysis Results
CREATE TABLE analysis_results (
    id SERIAL PRIMARY KEY,
    project_id INTEGER REFERENCES projects(id),
    status VARCHAR(20) NOT NULL,
    started_at TIMESTAMP DEFAULT NOW(),
    completed_at TIMESTAMP,
    total_issues INTEGER DEFAULT 0,
    critical_issues INTEGER DEFAULT 0,
    high_issues INTEGER DEFAULT 0,
    medium_issues INTEGER DEFAULT 0,
    low_issues INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Vulnerabilities
CREATE TABLE vulnerabilities (
    id SERIAL PRIMARY KEY,
    analysis_id INTEGER REFERENCES analysis_results(id),
    cve_id VARCHAR(20),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    severity VARCHAR(20) NOT NULL,
    cvss_score DECIMAL(3,1),
    affected_files TEXT[],
    line_numbers INTEGER[],
    remediation TEXT,
    references TEXT[],
    status VARCHAR(20) DEFAULT 'open',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Reports
CREATE TABLE reports (
    id SERIAL PRIMARY KEY,
    project_id INTEGER REFERENCES projects(id),
    report_type VARCHAR(50) NOT NULL,
    format VARCHAR(10) NOT NULL,
    status VARCHAR(20) DEFAULT 'generating',
    file_path VARCHAR(500),
    generated_at TIMESTAMP DEFAULT NOW(),
    parameters JSONB
);

-- System Logs
CREATE TABLE system_logs (
    id SERIAL PRIMARY KEY,
    timestamp TIMESTAMP DEFAULT NOW(),
    level VARCHAR(20) NOT NULL,
    category VARCHAR(50) NOT NULL,
    message TEXT NOT NULL,
    user_id INTEGER REFERENCES users(id),
    ip_address INET,
    user_agent TEXT,
    details JSONB
);

-- Settings
CREATE TABLE system_settings (
    id SERIAL PRIMARY KEY,
    key VARCHAR(100) UNIQUE NOT NULL,
    value JSONB NOT NULL,
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Notifications
CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    type VARCHAR(20) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    priority VARCHAR(20) DEFAULT 'medium',
    status VARCHAR(20) DEFAULT 'pending',
    sent_at TIMESTAMP,
    read_at TIMESTAMP,
    metadata JSONB
);
```

## API Response Examples

### Analysis Results Response
```json
{
  "analysis_results": [
    {
      "id": 1,
      "project_id": 1,
      "status": "completed",
      "started_at": "2024-01-01T10:00:00Z",
      "completed_at": "2024-01-01T10:15:00Z",
      "total_issues": 25,
      "critical_issues": 2,
      "high_issues": 5,
      "medium_issues": 12,
      "low_issues": 6,
      "vulnerabilities": [
        {
          "id": 1,
          "cve_id": "CVE-2024-0001",
          "title": "SQL Injection Vulnerability",
          "description": "SQL injection found in login form",
          "severity": "critical",
          "cvss_score": 9.8,
          "affected_files": ["src/auth/login.php"],
          "line_numbers": [45, 67],
          "remediation": "Use prepared statements",
          "status": "open"
        }
      ]
    }
  ]
}
```

### Dashboard Metrics Response
```json
{
  "metrics": {
    "total_projects": 15,
    "active_analyses": 3,
    "total_vulnerabilities": 156,
    "critical_vulnerabilities": 8,
    "resolved_vulnerabilities": 45,
    "security_score": 78.5,
    "compliance_score": 82.3,
    "last_analysis": "2024-01-01T10:15:00Z"
  },
  "trends": [
    {
      "date": "2024-01-01",
      "vulnerabilities_found": 12,
      "vulnerabilities_resolved": 8,
      "security_score": 78.5
    }
  ]
}
```

## Security Considerations

### Backend Security Requirements
1. **Authentication**: JWT tokens with refresh mechanism
2. **Authorization**: Role-based access control (RBAC)
3. **Input Validation**: Comprehensive input sanitization
4. **SQL Injection Prevention**: Parameterized queries
5. **XSS Prevention**: Output encoding
6. **CSRF Protection**: Token-based protection
7. **Rate Limiting**: API rate limiting
8. **Audit Logging**: Comprehensive audit trail
9. **Data Encryption**: Encrypt sensitive data at rest
10. **Secure Headers**: Security headers implementation

### API Security
- All endpoints require authentication except public ones
- Rate limiting per user/IP
- Input validation and sanitization
- Output encoding to prevent XSS
- CORS configuration for frontend domain
- HTTPS enforcement in production

## Performance Requirements

### Backend Performance
- **Response Time**: < 200ms for most API calls
- **Concurrent Users**: Support 100+ concurrent users
- **Database**: Optimized queries with proper indexing
- **Caching**: Redis for session and data caching
- **File Storage**: Efficient file handling for reports
- **Background Tasks**: Celery for long-running analysis tasks

### Scalability
- **Horizontal Scaling**: Support for multiple server instances
- **Database Scaling**: Read replicas for better performance
- **Load Balancing**: Distribute load across multiple servers
- **Caching Strategy**: Multi-level caching implementation
- **Queue Management**: Efficient task queue management

This comprehensive guide provides the backend developer with all the requirements needed to build a complete vulnerability analysis and management system. The backend should implement all these features to provide a robust and secure platform for security analysis.

---

This guide provides a comprehensive overview of the frontend components and their integration with the Django backend API. For specific implementation details, refer to the individual component files and the GitHub Integration Guide.

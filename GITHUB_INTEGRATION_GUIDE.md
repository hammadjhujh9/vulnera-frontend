# GitHub Integration Guide

This guide explains how to integrate with the GitHub functionality in your Django backend API.

## Overview

The GitHub integration allows users to:
- Connect their GitHub accounts
- Browse their GitHub repositories
- Import repositories into the platform
- Manage imported projects

## API Endpoints

### Base URL
```
http://localhost:8000/api/
```

### Authentication Required
All GitHub endpoints require user authentication via Django sessions.

### CSRF Protection
The API uses CSRF protection. You need to:
1. Get a CSRF token from `/api/csrf-token/`
2. Include it in the `X-CSRFToken` header for POST/PUT/DELETE requests

## 1. User Authentication

Before using GitHub features, users must be authenticated.

### Signup
```bash
POST /api/signup/
Content-Type: application/json

{
    "username": "your_username",
    "email": "your_email@example.com",
    "password": "your_password"
}
```

### Login
```bash
POST /api/login/
Content-Type: application/json

{
    "username": "your_username",
    "password": "your_password"
}
```

**Important**: Store the session cookies returned by the login endpoint for subsequent requests.

## 2. GitHub Integration Endpoints

### 2.1 Check GitHub Status
```bash
GET /api/github/status/
```

**Response:**
```json
{
    "authenticated": true,
    "github_connected": false,
    "message": "GitHub account not connected"
}
```

### 2.2 Connect GitHub Account
```bash
POST /api/github/connect/
Content-Type: application/json

{
    "access_token": "ghp_xxxxxxxxxxxxxxxxxxxx"
}
```

**How to get GitHub Access Token:**
1. Go to GitHub Settings → Developer settings → Personal access tokens
2. Generate new token (classic)
3. Select scopes: `repo`, `user`
4. Copy the generated token

**Response:**
```json
{
    "message": "GitHub account connected successfully",
    "github_username": "your_github_username",
    "github_id": 12345,
    "avatar_url": "https://avatars.githubusercontent.com/u/12345",
    "created": true
}
```

### 2.3 Get GitHub Repositories
```bash
GET /api/github/repositories/
```

**Response:**
```json
{
    "repositories": [
        {
            "id": 123456789,
            "name": "my-awesome-project",
            "full_name": "username/my-awesome-project",
            "description": "An awesome project",
            "url": "https://github.com/username/my-awesome-project",
            "clone_url": "https://github.com/username/my-awesome-project.git",
            "ssh_url": "git@github.com:username/my-awesome-project.git",
            "language": "Python",
            "stars": 42,
            "forks": 5,
            "size": 1024,
            "private": false,
            "created_at": "2023-01-01T00:00:00Z",
            "updated_at": "2023-12-01T00:00:00Z",
            "is_imported": false
        }
    ],
    "total_count": 1
}
```

### 2.4 Import GitHub Project
```bash
POST /api/github/import/
Content-Type: application/json

{
    "repo_id": 123456789,
    "repo_name": "my-awesome-project",
    "repo_full_name": "username/my-awesome-project"
}
```

**Response:**
```json
{
    "message": "Project imported successfully",
    "project": {
        "id": 1,
        "name": "my-awesome-project",
        "full_name": "username/my-awesome-project",
        "status": "completed",
        "local_path": "/tmp/imported_projects/1/my-awesome-project"
    }
}
```

### 2.5 Get Imported Projects
```bash
GET /api/github/projects/
```

**Response:**
```json
{
    "projects": [
        {
            "id": 1,
            "name": "my-awesome-project",
            "full_name": "username/my-awesome-project",
            "description": "An awesome project",
            "url": "https://github.com/username/my-awesome-project",
            "language": "Python",
            "stars": 42,
            "forks": 5,
            "private": false,
            "status": "completed",
            "error": null,
            "local_path": "/tmp/imported_projects/1/my-awesome-project",
            "created_at": "2023-12-01T00:00:00Z",
            "updated_at": "2023-12-01T00:00:00Z"
        }
    ],
    "total_count": 1
}
```

### 2.6 Disconnect GitHub Account
```bash
DELETE /api/github/disconnect/
```

**Response:**
```json
{
    "message": "GitHub account disconnected successfully"
}
```

## 3. Frontend Integration Examples

### 3.1 React/Next.js Integration

```javascript
// GitHubService.js
class GitHubService {
    constructor(baseURL) {
        this.baseURL = baseURL;
        this.csrfToken = null;
    }

    async getCsrfToken() {
        // Always get a fresh CSRF token for each session
        console.log('🔑 Getting CSRF token...');
        const response = await fetch(`${this.baseURL}/api/csrf-token/`, {
            credentials: 'include'
        });
        const data = await response.json();
        console.log('🔑 CSRF token received:', data);
        this.csrfToken = data.csrfToken;
        return this.csrfToken;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        
        // Get CSRF token for POST/PUT/DELETE requests
        let headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };
        
        if (['POST', 'PUT', 'DELETE'].includes(options.method)) {
            const csrfToken = await this.getCsrfToken();
            headers['X-CSRFToken'] = csrfToken;
        }
        
        const response = await fetch(url, {
            credentials: 'include', // Important for session cookies
            headers,
            ...options
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || error.detail || 'Request failed');
        }
        
        return response.json();
    }

    // Authentication
    async signup(userData) {
        return this.request('/api/signup/', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    }

    async login(credentials) {
        return this.request('/api/login/', {
            method: 'POST',
            body: JSON.stringify(credentials)
        });
    }

    async logout() {
        return this.request('/api/logout/', {
            method: 'POST'
        });
    }

    // GitHub Integration
    async getGitHubStatus() {
        console.log('🔍 Checking GitHub status...');
        try {
            const status = await this.request('/api/github/status/');
            console.log('🔍 GitHub status received:', status);
            return status;
        } catch (error) {
            console.error('❌ GitHub status error:', error);
            throw error;
        }
    }

    async connectGitHub(accessToken) {
        return this.request('/api/github/connect/', {
            method: 'POST',
            body: JSON.stringify({ access_token: accessToken })
        });
    }

    async getRepositories() {
        return this.request('/api/github/repositories/');
    }

    async importProject(repoId, repoName, repoFullName) {
        return this.request('/api/github/import/', {
            method: 'POST',
            body: JSON.stringify({
                repo_id: repoId,
                repo_name: repoName,
                repo_full_name: repoFullName
            })
        });
    }

    async getImportedProjects() {
        return this.request('/api/github/projects/');
    }

    async disconnectGitHub() {
        return this.request('/api/github/disconnect/', {
            method: 'DELETE'
        });
    }
}

// Usage
const githubService = new GitHubService('http://localhost:8000');
```

### 3.2 Complete React Component Example

```jsx
import React, { useState, useEffect } from 'react';

const GitHubIntegration = () => {
    const [user, setUser] = useState(null);
    const [githubStatus, setGithubStatus] = useState(null);
    const [repositories, setRepositories] = useState([]);
    const [importedProjects, setImportedProjects] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const githubService = new GitHubService('http://localhost:8000');

    // Check authentication status
    useEffect(() => {
        checkAuthStatus();
    }, []);

    const checkAuthStatus = async () => {
        console.log('🔍 Checking authentication status...');
        try {
            const status = await githubService.getGitHubStatus();
            console.log('🔍 GitHub status:', status);
            setGithubStatus(status);
            if (status.authenticated) {
                setUser({ username: 'authenticated' }); // You might want to get user details
                console.log('✅ User is authenticated');
            }
            if (status.github_connected) {
                console.log('✅ GitHub is connected');
                // Automatically load repositories when GitHub is connected
                await loadRepositories();
            } else {
                console.log('❌ GitHub is not connected');
            }
        } catch (error) {
            console.error('❌ Not authenticated:', error);
            setError('Please login to continue');
        }
    };

    const handleLogin = async (credentials) => {
        try {
            setLoading(true);
            setError(null);
            const result = await githubService.login(credentials);
            setUser(result.user);
            await checkAuthStatus();
        } catch (error) {
            console.error('Login failed:', error);
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleConnectGitHub = async (accessToken) => {
        try {
            setLoading(true);
            setError(null);
            const result = await githubService.connectGitHub(accessToken);
            console.log('GitHub connected:', result);
            await checkAuthStatus();
            await loadRepositories();
        } catch (error) {
            console.error('GitHub connection failed:', error);
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    const loadRepositories = async () => {
        try {
            setError(null);
            const result = await githubService.getRepositories();
            setRepositories(result.repositories);
            console.log('Repositories loaded:', result.repositories.length);
        } catch (error) {
            console.error('Failed to load repositories:', error);
            setError(error.message);
        }
    };

    const handleImportProject = async (repo) => {
        try {
            setLoading(true);
            setError(null);
            const result = await githubService.importProject(repo.id, repo.name, repo.full_name);
            console.log('Project imported:', result);
            await loadImportedProjects();
            await loadRepositories(); // Refresh to update is_imported status
        } catch (error) {
            console.error('Import failed:', error);
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    const loadImportedProjects = async () => {
        try {
            const result = await githubService.getImportedProjects();
            setImportedProjects(result.projects);
        } catch (error) {
            console.error('Failed to load imported projects:', error);
        }
    };

    if (!user) {
        return <LoginForm onLogin={handleLogin} loading={loading} error={error} />;
    }

    if (!githubStatus?.github_connected) {
        return <GitHubConnectForm onConnect={handleConnectGitHub} loading={loading} error={error} />;
    }

    return (
        <div className="github-integration">
            <h2>GitHub Integration</h2>
            {error && <div className="error-message">{error}</div>}
            
            <div className="repositories-section">
                <h3>Your Repositories ({repositories.length})</h3>
                <button onClick={loadRepositories} disabled={loading}>
                    {loading ? 'Loading...' : 'Refresh'}
                </button>
                <div className="repo-list">
                    {repositories.map(repo => (
                        <div key={repo.id} className="repo-item">
                            <h4>{repo.name}</h4>
                            <p>{repo.description || 'No description'}</p>
                            <p>Language: {repo.language || 'Unknown'} | Stars: {repo.stars}</p>
                            <p>Size: {repo.size} KB | Private: {repo.private ? 'Yes' : 'No'}</p>
                            {!repo.is_imported ? (
                                <button 
                                    onClick={() => handleImportProject(repo)}
                                    disabled={loading}
                                >
                                    {loading ? 'Importing...' : 'Import'}
                                </button>
                            ) : (
                                <span className="imported">✓ Imported</span>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            <div className="imported-projects-section">
                <h3>Imported Projects ({importedProjects.length})</h3>
                <button onClick={loadImportedProjects} disabled={loading}>
                    {loading ? 'Loading...' : 'Refresh'}
                </button>
                <div className="project-list">
                    {importedProjects.map(project => (
                        <div key={project.id} className="project-item">
                            <h4>{project.name}</h4>
                            <p>{project.description || 'No description'}</p>
                            <p>Status: <span className={`status-${project.status}`}>{project.status}</span></p>
                            <p>Language: {project.language || 'Unknown'}</p>
                            {project.error && <p className="error">Error: {project.error}</p>}
                            {project.local_path && <p>Path: {project.local_path}</p>}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

// Login Form Component
const LoginForm = ({ onLogin, loading, error }) => {
    const [credentials, setCredentials] = useState({ username: '', password: '' });

    const handleSubmit = (e) => {
        e.preventDefault();
        onLogin(credentials);
    };

    return (
        <div className="login-form">
            <h2>Login</h2>
            {error && <div className="error">{error}</div>}
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Username"
                    value={credentials.username}
                    onChange={(e) => setCredentials({...credentials, username: e.target.value})}
                    required
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={credentials.password}
                    onChange={(e) => setCredentials({...credentials, password: e.target.value})}
                    required
                />
                <button type="submit" disabled={loading}>
                    {loading ? 'Logging in...' : 'Login'}
                </button>
            </form>
        </div>
    );
};

// GitHub Connect Form Component
const GitHubConnectForm = ({ onConnect, loading, error }) => {
    const [accessToken, setAccessToken] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        onConnect(accessToken);
    };

    return (
        <div className="github-connect-form">
            <h2>Connect GitHub Account</h2>
            {error && <div className="error">{error}</div>}
            <p>Enter your GitHub Personal Access Token:</p>
            <form onSubmit={handleSubmit}>
                <input
                    type="password"
                    placeholder="GitHub Access Token (ghp_...)"
                    value={accessToken}
                    onChange={(e) => setAccessToken(e.target.value)}
                    required
                />
                <button type="submit" disabled={loading}>
                    {loading ? 'Connecting...' : 'Connect GitHub'}
                </button>
            </form>
            <p>
                <a href="https://github.com/settings/tokens" target="_blank" rel="noopener noreferrer">
                    Get your GitHub token here
                </a>
            </p>
        </div>
    );
};

export default GitHubIntegration;
```

### 3.3 TypeScript Integration

```typescript
// types.ts
export interface User {
    id: number;
    username: string;
    email: string;
    is_authenticated: boolean;
}

export interface GitHubStatus {
    authenticated: boolean;
    github_connected: boolean;
    github_username?: string;
    github_id?: number;
    avatar_url?: string;
    message?: string;
}

export interface Repository {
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

export interface ImportedProject {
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

// GitHubService.ts
export class GitHubService {
    private baseURL: string;
    private csrfToken: string | null = null;

    constructor(baseURL: string) {
        this.baseURL = baseURL;
    }

    async getCsrfToken(): Promise<string> {
        const response = await fetch(`${this.baseURL}/api/csrf-token/`, {
            credentials: 'include'
        });
        const data = await response.json();
        this.csrfToken = data.csrfToken;
        return this.csrfToken;
    }

    async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
        const url = `${this.baseURL}${endpoint}`;
        
        let headers: HeadersInit = {
            'Content-Type': 'application/json',
            ...options.headers
        };
        
        if (['POST', 'PUT', 'DELETE'].includes(options.method || '')) {
            const csrfToken = await this.getCsrfToken();
            headers['X-CSRFToken'] = csrfToken;
        }
        
        const response = await fetch(url, {
            credentials: 'include',
            headers,
            ...options
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || error.detail || 'Request failed');
        }
        
        return response.json();
    }

    // Authentication methods
    async signup(userData: { username: string; email: string; password: string }) {
        return this.request<{ message: string; user: User }>('/api/signup/', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    }

    async login(credentials: { username: string; password: string }) {
        return this.request<{ message: string; user: User }>('/api/login/', {
            method: 'POST',
            body: JSON.stringify(credentials)
        });
    }

    async logout() {
        return this.request<{ message: string }>('/api/logout/', {
            method: 'POST'
        });
    }

    // GitHub methods
    async getGitHubStatus(): Promise<GitHubStatus> {
        return this.request<GitHubStatus>('/api/github/status/');
    }

    async connectGitHub(accessToken: string) {
        return this.request<{ message: string; github_username: string; github_id: number; avatar_url: string; created: boolean }>('/api/github/connect/', {
            method: 'POST',
            body: JSON.stringify({ access_token: accessToken })
        });
    }

    async getRepositories(): Promise<{ repositories: Repository[]; total_count: number }> {
        return this.request<{ repositories: Repository[]; total_count: number }>('/api/github/repositories/');
    }

    async importProject(repoId: number, repoName: string, repoFullName: string) {
        return this.request<{ message: string; project: { id: number; name: string; full_name: string; status: string; local_path: string } }>('/api/github/import/', {
            method: 'POST',
            body: JSON.stringify({
                repo_id: repoId,
                repo_name: repoName,
                repo_full_name: repoFullName
            })
        });
    }

    async getImportedProjects(): Promise<{ projects: ImportedProject[]; total_count: number }> {
        return this.request<{ projects: ImportedProject[]; total_count: number }>('/api/github/projects/');
    }

    async disconnectGitHub() {
        return this.request<{ message: string }>('/api/github/disconnect/', {
            method: 'DELETE'
        });
    }
}
```

### 3.4 Vue.js Integration

```javascript
// githubService.js
export class GitHubService {
    constructor(baseURL) {
        this.baseURL = baseURL;
        this.csrfToken = null;
    }

    async getCsrfToken() {
        const response = await fetch(`${this.baseURL}/api/csrf-token/`, {
            credentials: 'include'
        });
        const data = await response.json();
        this.csrfToken = data.csrfToken;
        return this.csrfToken;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        
        let headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };
        
        if (['POST', 'PUT', 'DELETE'].includes(options.method)) {
            const csrfToken = await this.getCsrfToken();
            headers['X-CSRFToken'] = csrfToken;
        }
        
        const response = await fetch(url, {
            credentials: 'include',
            headers,
            ...options
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || error.detail || 'Request failed');
        }
        
        return response.json();
    }

    async connectGitHub(accessToken) {
        return this.request('/api/github/connect/', {
            method: 'POST',
            body: JSON.stringify({ access_token: accessToken })
        });
    }

    async getRepositories() {
        return this.request('/api/github/repositories/');
    }

    async importProject(repoId, repoName, repoFullName) {
        return this.request('/api/github/import/', {
            method: 'POST',
            body: JSON.stringify({
                repo_id: repoId,
                repo_name: repoName,
                repo_full_name: repoFullName
            })
        });
    }

    async getImportedProjects() {
        return this.request('/api/github/projects/');
    }
}

// Vue Component
export default {
    data() {
        return {
            user: null,
            githubStatus: null,
            repositories: [],
            importedProjects: [],
            loading: false,
            error: null
        }
    },
    async mounted() {
        await this.checkAuthStatus();
    },
    methods: {
        async checkAuthStatus() {
            try {
                const status = await this.githubService.getGitHubStatus();
                this.githubStatus = status;
                if (status.authenticated) {
                    this.user = { username: 'authenticated' };
                }
            } catch (error) {
                console.error('Not authenticated:', error);
                this.error = 'Please login to continue';
            }
        },
        async handleLogin(credentials) {
            try {
                this.loading = true;
                this.error = null;
                const result = await this.githubService.login(credentials);
                this.user = result.user;
                await this.checkAuthStatus();
            } catch (error) {
                this.error = error.message;
            } finally {
                this.loading = false;
            }
        },
        async handleConnectGitHub(accessToken) {
            try {
                this.loading = true;
                this.error = null;
                await this.githubService.connectGitHub(accessToken);
                await this.checkAuthStatus();
                await this.loadRepositories();
            } catch (error) {
                this.error = error.message;
            } finally {
                this.loading = false;
            }
        },
        async loadRepositories() {
            try {
                this.error = null;
                const result = await this.githubService.getRepositories();
                this.repositories = result.repositories;
            } catch (error) {
                this.error = error.message;
            }
        },
        async handleImportProject(repo) {
            try {
                this.loading = true;
                this.error = null;
                await this.githubService.importProject(repo.id, repo.name, repo.full_name);
                await this.loadImportedProjects();
                await this.loadRepositories();
            } catch (error) {
                this.error = error.message;
            } finally {
                this.loading = false;
            }
        },
        async loadImportedProjects() {
            try {
                const result = await this.githubService.getImportedProjects();
                this.importedProjects = result.projects;
            } catch (error) {
                console.error('Failed to load imported projects:', error);
            }
        }
    },
    computed: {
        githubService() {
            return new GitHubService('http://localhost:8000');
        }
    }
}
```

## 4. Error Handling

### Common Error Responses

```json
// Authentication required
{
    "error": "User not authenticated"
}

// GitHub not connected
{
    "error": "GitHub account not connected"
}

// Invalid token
{
    "error": "Invalid GitHub access token"
}

// Project already imported
{
    "error": "Project already imported"
}

// CSRF token issues
{
    "detail": "CSRF Failed: CSRF token from the 'X-Csrftoken' HTTP header incorrect."
}
```

### Error Handling in Frontend

```javascript
try {
    const result = await githubService.getRepositories();
    setRepositories(result.repositories);
} catch (error) {
    if (error.message.includes('not authenticated')) {
        // Redirect to login
        router.push('/login');
    } else if (error.message.includes('not connected')) {
        // Show GitHub connection form
        setShowGitHubConnect(true);
    } else if (error.message.includes('CSRF')) {
        // CSRF token issue - refresh and retry
        await githubService.getCsrfToken();
        // Retry the request
    } else {
        // Show generic error
        setError(error.message);
    }
}
```

### Frontend Best Practices

1. **Always handle CSRF tokens properly**:
```javascript
// ❌ Wrong - using cached token
if (!this.csrfToken) {
    this.csrfToken = await this.getCsrfToken();
}

// ✅ Correct - always get fresh token
const csrfToken = await this.getCsrfToken();
```

2. **Handle session expiration**:
```javascript
async request(endpoint, options = {}) {
    try {
        const response = await fetch(url, { credentials: 'include', ...options });
        if (response.status === 401) {
            // Session expired, redirect to login
            window.location.href = '/login';
            return;
        }
        return response.json();
    } catch (error) {
        // Handle network errors
        throw new Error('Network error: ' + error.message);
    }
}
```

3. **Implement retry logic for CSRF errors**:
```javascript
async requestWithRetry(endpoint, options = {}, retries = 1) {
    try {
        return await this.request(endpoint, options);
    } catch (error) {
        if (error.message.includes('CSRF') && retries > 0) {
            // Clear cached token and retry
            this.csrfToken = null;
            return this.requestWithRetry(endpoint, options, retries - 1);
        }
        throw error;
    }
}
```

## 5. Security Considerations

1. **Access Tokens**: Store GitHub access tokens securely in the database
2. **Session Management**: Use Django's built-in session authentication
3. **CORS**: Configured for localhost:3000 (frontend)
4. **Input Validation**: All inputs are validated and sanitized
5. **Error Handling**: Comprehensive error handling without exposing sensitive information

## 6. Testing the API

### Using curl

```bash
# 1. Create user
curl -X POST http://localhost:8000/api/signup/ \
  -H "Content-Type: application/json" \
  -d '{"username": "testuser", "email": "test@example.com", "password": "testpass123"}'

# 2. Login
curl -X POST http://localhost:8000/api/login/ \
  -H "Content-Type: application/json" \
  -d '{"username": "testuser", "password": "testpass123"}' \
  -c cookies.txt

# 3. Check GitHub status
curl -X GET http://localhost:8000/api/github/status/ \
  -H "Content-Type: application/json" \
  -b cookies.txt

# 4. Connect GitHub
curl -X POST http://localhost:8000/api/github/connect/ \
  -H "Content-Type: application/json" \
  -d '{"access_token": "your_github_token"}' \
  -b cookies.txt

# 5. Get repositories
curl -X GET http://localhost:8000/api/github/repositories/ \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

## 7. Database Models

### GitHubConnection
- `user`: OneToOneField to User
- `github_username`: GitHub username
- `access_token`: GitHub access token
- `github_id`: GitHub user ID
- `avatar_url`: GitHub avatar URL

### ImportedProject
- `user`: ForeignKey to User
- `github_connection`: ForeignKey to GitHubConnection
- `repo_id`: GitHub repository ID
- `repo_name`: Repository name
- `repo_full_name`: Full repository name
- `import_status`: Import status (pending, importing, completed, failed)
- `local_path`: Local path where repository is cloned

## 8. Deployment Notes

1. **Environment Variables**: Set up proper environment variables for production
2. **Database**: Ensure PostgreSQL is properly configured
3. **Static Files**: Configure static file serving for production
4. **CORS**: Update CORS settings for production domain
5. **Security**: Use HTTPS in production
6. **Token Storage**: Consider encrypting access tokens in production

## 9. Troubleshooting

### Common Issues

1. **403 Forbidden**: User not authenticated - ensure session cookies are sent
2. **400 Bad Request**: GitHub account not connected - connect GitHub first
3. **CSRF Failed**: Origin checking failed - ensure CSRF token is included in headers
4. **Import Failures**: Check if git is installed on server
5. **CORS Issues**: Check CORS settings in Django settings
6. **Frontend Not Detecting GitHub Connection**: Status endpoint returns correct data but frontend shows "Connect GitHub"
7. **User Session Mismatch**: GitHub connection exists for different user than currently logged in

### Frontend Debug Guide

If your frontend is not detecting the GitHub connection properly, follow these steps:

#### Step 1: Add Debug Logging
```javascript
// Add this to your GitHubService class
async getGitHubStatus() {
    console.log('🔍 Checking GitHub status...');
    try {
        const status = await this.request('/api/github/status/');
        console.log('🔍 GitHub status received:', status);
        return status;
    } catch (error) {
        console.error('❌ GitHub status error:', error);
        throw error;
    }
}
```

#### Step 2: Check Browser Console
Open your browser's developer console and look for these logs:
- `🔍 Checking GitHub status...`
- `🔍 GitHub status received: {authenticated: true, github_connected: true, ...}`
- `✅ User is authenticated`
- `✅ GitHub is connected`

#### Step 3: Verify Backend Response
Test the backend directly:
```bash
# Check if backend returns correct status
curl -X GET http://localhost:8000/api/github/status/ \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

Expected response:
```json
{
  "authenticated": true,
  "github_connected": true,
  "github_username": "your_username",
  "github_id": 12345,
  "avatar_url": "https://avatars.githubusercontent.com/u/12345"
}
```

#### Step 4: Common Frontend Issues

**Issue 1: Status check not being called**
```javascript
// ❌ Wrong - not calling status check
useEffect(() => {
    // Missing status check
}, []);

// ✅ Correct - call status check on mount
useEffect(() => {
    checkAuthStatus();
}, []);
```

**Issue 2: Not handling the status response correctly**
```javascript
// ❌ Wrong - not checking github_connected
if (status.authenticated) {
    setUser({ username: 'authenticated' });
}

// ✅ Correct - check both authenticated and github_connected
if (status.authenticated) {
    setUser({ username: 'authenticated' });
}
if (status.github_connected) {
    console.log('GitHub is connected');
    // Load repositories or show main interface
}
```

**Issue 3: Not refreshing status after GitHub connection**
```javascript
// ❌ Wrong - not refreshing status after connection
const handleConnectGitHub = async (accessToken) => {
    await githubService.connectGitHub(accessToken);
    // Missing status refresh
};

// ✅ Correct - refresh status after connection
const handleConnectGitHub = async (accessToken) => {
    await githubService.connectGitHub(accessToken);
    await checkAuthStatus(); // Refresh status
    await loadRepositories(); // Load repositories
};
```

**Issue 4: User Session Mismatch**
```javascript
// ❌ Wrong - not checking which user is logged in
const checkAuthStatus = async () => {
    const status = await githubService.getGitHubStatus();
    // This might show github_connected: false if GitHub is connected to different user
};

// ✅ Correct - handle user session properly
const checkAuthStatus = async () => {
    try {
        const status = await githubService.getGitHubStatus();
        console.log('Current user GitHub status:', status);
        
        if (status.github_connected) {
            // GitHub is connected to current user
            setGithubStatus(status);
        } else {
            // GitHub not connected to current user
            // Show "Connect GitHub" button
            setGithubStatus({ ...status, github_connected: false });
        }
    } catch (error) {
        console.error('Status check failed:', error);
    }
};
```

### CSRF Error Solutions

If you get "CSRF Failed: Origin checking failed":

1. **Get CSRF Token First**:
```javascript
const response = await fetch('http://localhost:8000/api/csrf-token/', {
    credentials: 'include'
});
const data = await response.json();
const csrfToken = data.csrfToken;
```

2. **Include in Headers**:
```javascript
fetch('http://localhost:8000/api/login/', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'X-CSRFToken': csrfToken
    },
    credentials: 'include',
    body: JSON.stringify({ username: 'user', password: 'pass' })
});
```

3. **Check Django Settings**:
```python
CSRF_TRUSTED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
```

### Unicode Character Error Solutions

If you get "latin-1 codec can't encode character" errors:

1. **The API now automatically handles Unicode characters** by normalizing them
2. **Special characters like arrows (→) are safely converted** to ASCII equivalents
3. **Repository names and descriptions with emojis** are handled gracefully
4. **No frontend changes needed** - the backend handles this automatically

**Example of what gets normalized:**
- `"My Awesome Project →"` becomes `"My Awesome Project "`
- `"🚀 Rocket Project"` becomes `" Rocket Project"`
- `"Café Project"` becomes `"Cafe Project"`

### Debug Endpoints

- `GET /api/test/` - Test if API is working
- `GET /api/github/status/` - Check authentication and GitHub connection status

## 10. Next Steps

1. Implement OAuth flow for GitHub (instead of manual token entry)
2. Add repository filtering and search
3. Implement async import processing with Celery
4. Add repository webhooks for real-time updates
5. Implement repository analysis and vulnerability scanning

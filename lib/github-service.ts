const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface GitHubRepository {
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
  status: string;
  error: string | null;
  local_path: string;
  created_at: string;
  updated_at: string;
}

export interface GitHubConnectResponse {
  message: string;
  github_username: string;
  github_id: number;
  avatar_url: string;
  created: boolean;
}

export interface GitHubStatusResponse {
  authenticated: boolean;
  github_connected: boolean;
  github_username?: string;
  github_id?: number;
  avatar_url?: string;
  message?: string;
}

export interface RepositoriesResponse {
  repositories: GitHubRepository[];
  total_count: number;
}

export interface ImportedProjectsResponse {
  projects: ImportedProject[];
  total_count: number;
}

export interface AnalysisResult {
  id: number;
  project_id: number;
  project_name: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  analysis_type: string;
  started_at: string;
  completed_at?: string;
  total_issues: number;
  critical_issues: number;
  high_issues: number;
  medium_issues: number;
  low_issues: number;
  vulnerabilities?: Vulnerability[];
}

export interface Vulnerability {
  id: number;
  title: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  vulnerability_type: string;
  file_path: string;
  line_number?: number;
  status: 'open' | 'in_progress' | 'resolved' | 'false_positive';
  created_at: string;
  code_snippet?: string;
}

export interface StartAnalysisResponse {
  message: string;
  analysis_id: number;
  status: string;
}

export interface ProjectAnalysesResponse {
  project_id: number;
  project_name: string;
  analyses: AnalysisResult[];
}

export interface ImportProjectResponse {
  message: string;
  project: {
    id: number;
    name: string;
    full_name: string;
    status: string;
    local_path: string;
  };
}

export interface ApiError {
  error?: string;
  message?: string;
  detail?: string;
}

export class GitHubService {
  private baseURL: string;
  private csrfToken: string | null = null;

  constructor() {
    this.baseURL = API_BASE_URL;
  }

  private async getCsrfToken(): Promise<string> {
    // Always get a fresh CSRF token for each session (best practice)
    const response = await fetch(`${this.baseURL}/api/csrf-token/`, {
      credentials: 'include'
    });
    
    if (!response.ok) {
      throw new Error('Failed to get CSRF token');
    }
    
    const data = await response.json();
    this.csrfToken = data.csrfToken;
    return this.csrfToken!;
  }

  private async request(endpoint: string, options: RequestInit = {}, retries = 1): Promise<any> {
    const url = `${this.baseURL}${endpoint}`;
    
    // Get CSRF token for POST/PUT/DELETE requests
    let headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>)
    };
    
    if (options.method && ['POST', 'PUT', 'DELETE'].includes(options.method)) {
      try {
        const csrfToken = await this.getCsrfToken();
        headers['X-CSRFToken'] = csrfToken;
      } catch (error) {
        console.error('Failed to get CSRF token:', error);
        throw new Error('Failed to get CSRF token for request');
      }
    }
    
    const response = await fetch(url, {
      credentials: 'include', // Important for session cookies
      headers,
      ...options
    });

    // Handle session expiration
    if (response.status === 401) {
      // Session expired, redirect to login
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
      throw new Error('Session expired. Please login again.');
    }

    if (!response.ok) {
      let errorMessage = `Request failed: ${response.statusText}`;
      
      try {
        const errorData: ApiError = await response.json();
        errorMessage = errorData.error || errorData.message || errorData.detail || errorMessage;
        
        // Handle CSRF errors with retry logic
        if (errorMessage.includes('CSRF') && retries > 0) {
          console.log('CSRF error detected, retrying with fresh token...');
          this.csrfToken = null; // Clear cached token
          return this.request(endpoint, options, retries - 1);
        }
      } catch (parseError) {
        // If we can't parse the error response, use the status text
        console.error('Failed to parse error response:', parseError);
      }
      
      throw new Error(errorMessage);
    }

    return response.json();
  }

  // Authentication methods
  async signup(userData: { username: string; email: string; password: string }) {
    return this.request('/api/signup/', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }

  async login(credentials: { username: string; password: string }) {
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

  async getProfile() {
    return this.request('/api/profile/');
  }

  // GitHub Integration methods
  async getGitHubStatus(): Promise<GitHubStatusResponse> {
    return this.request('/api/github/status/');
  }

  async connectGitHub(accessToken: string): Promise<GitHubConnectResponse> {
    return this.request('/api/github/connect/', {
      method: 'POST',
      body: JSON.stringify({ access_token: accessToken })
    });
  }

  async disconnectGitHub(): Promise<{ message: string }> {
    return this.request('/api/github/disconnect/', {
      method: 'DELETE'
    });
  }

  async getRepositories(): Promise<RepositoriesResponse> {
    return this.request('/api/github/repositories/');
  }

  async importProject(repoId: number, repoName: string, repoFullName: string): Promise<ImportProjectResponse> {
    return this.request('/api/github/import/', {
      method: 'POST',
      body: JSON.stringify({
        repo_id: repoId,
        repo_name: repoName,
        repo_full_name: repoFullName
      })
    });
  }

  async getImportedProjects(): Promise<ImportedProjectsResponse> {
    return this.request('/api/github/projects/');
  }

  // Vulnerability Analysis methods
  async startAnalysis(projectId: number, analysisType: string = 'static'): Promise<StartAnalysisResponse> {
    return this.request('/api/analysis/start/', {
      method: 'POST',
      body: JSON.stringify({
        project_id: projectId,
        analysis_type: analysisType
      })
    });
  }

  async getAnalysis(analysisId: number): Promise<AnalysisResult> {
    return this.request(`/api/analysis/${analysisId}/`);
  }

  async getProjectAnalyses(projectId: number): Promise<ProjectAnalysesResponse> {
    return this.request(`/api/projects/${projectId}/analyses/`);
  }

  // Clear CSRF token (useful after logout)
  clearCsrfToken() {
    this.csrfToken = null;
  }
}

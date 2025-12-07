"use client";

import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { 
  Github, 
  Shield, 
  Play, 
  Calendar,
  Star,
  GitFork,
  Clock,
  AlertCircle as AlertCircleIcon,
} from "lucide-react";
import { GitHubService, ImportedProject, GitHubStatusResponse } from "@/lib/github-service";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { VulnerabilityAnalysis } from "@/components/vulnerability-analysis";

export default function ScansPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [importedProjects, setImportedProjects] = useState<ImportedProject[]>([]);
  const [selectedProject, setSelectedProject] = useState<ImportedProject | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [githubConnected, setGithubConnected] = useState(false);
  
  const { user } = useAuth();
  const { toast } = useToast();
  
  // Memoize githubService to prevent recreation on every render
  const githubService = useMemo(() => {
    return user ? new GitHubService() : null;
  }, [user]);

  // Check GitHub status on component mount (only once)
  useEffect(() => {
    if (user && githubService && !githubConnected) {
      checkGitHubStatus();
    }
    // Only run when user or githubService changes, not when githubConnected changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, githubService]);

  const checkGitHubStatus = async () => {
    if (!githubService) return;
    
    setIsLoading(true);
    try {
      const status: GitHubStatusResponse = await githubService.getGitHubStatus();
      
      // Check if GitHub is connected
      const isConnected = Boolean(status.github_connected || 
                         (status.github_username && status.github_id) ||
                         status.github_username);
      
      setGithubConnected(isConnected);
      
      if (isConnected) {
        await loadData();
      }
    } catch (error) {
      console.error('Failed to check GitHub status:', error);
      setGithubConnected(false);
    } finally {
      setIsLoading(false);
    }
  };

  const loadData = async () => {
    if (!githubService) return;
    
    try {
      const projectsResponse = await githubService.getImportedProjects().catch(() => ({ projects: [], total_count: 0 }));
      setImportedProjects(projectsResponse.projects);
      setGithubConnected(true);
    } catch (error) {
      console.error('Failed to load data:', error);
      setGithubConnected(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge variant="default" className="bg-green-500">Completed</Badge>;
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>;
      case 'processing':
        return <Badge variant="secondary" className="bg-yellow-500">Processing</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const filteredProjects = importedProjects.filter(project =>
    project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    project.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const completedProjects = filteredProjects.filter(p => p.status === 'completed');

  if (!user) {
    return (
      <div className="container flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Shield className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Authentication Required</h3>
            <p className="text-muted-foreground text-center">
              Please log in to access scans and vulnerability analysis.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container space-y-8 p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Security Scans</h1>
          <p className="text-muted-foreground">
            Select a project and start vulnerability scans
          </p>
        </div>
      </div>

      {isLoading ? (
        <Card className="w-full max-w-2xl mx-auto">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
            <h3 className="text-xl font-semibold mb-2">Loading Projects</h3>
            <p className="text-muted-foreground text-center">
              Please wait while we load your projects...
            </p>
          </CardContent>
        </Card>
      ) : !githubConnected ? (
        <Card className="w-full max-w-2xl mx-auto">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Github className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">GitHub Not Connected</h3>
            <p className="text-muted-foreground text-center mb-6">
              Connect your GitHub account and import projects to start scanning.
            </p>
            <Button onClick={() => window.location.href = '/projects'}>
              <Github className="mr-2 h-5 w-5" />
              Go to Projects
            </Button>
          </CardContent>
        </Card>
      ) : selectedProject ? (
        // Project Selected - Show Scan Options
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="flex items-center gap-2">
                    <Github className="h-5 w-5" />
                    {selectedProject.name}
                    {selectedProject.private && <span className="text-muted-foreground">(Private)</span>}
                  </CardTitle>
                  <CardDescription>
                    {selectedProject.description || 'No description available'}
                  </CardDescription>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground pt-2">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      Imported {formatDate(selectedProject.created_at)}
                    </span>
                    {selectedProject.language && (
                      <Badge variant="secondary">{selectedProject.language}</Badge>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusBadge(selectedProject.status)}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 mb-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedProject(null)}
                >
                  ← Select Different Project
                </Button>
              </div>
            </CardContent>
          </Card>

          {selectedProject.status === 'completed' ? (
            <VulnerabilityAnalysis
              projectId={selectedProject.id}
              projectName={selectedProject.name}
            />
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <AlertCircleIcon className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Project Not Ready</h3>
                <p className="text-muted-foreground text-center">
                  This project is still being imported. Please wait for the import to complete before starting scans.
                </p>
                {selectedProject.status === 'processing' && (
                  <div className="mt-4 flex items-center gap-2">
                    <Clock className="h-4 w-4 text-yellow-500 animate-spin" />
                    <span className="text-sm text-muted-foreground">Processing...</span>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      ) : (
        // Project Selection View
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Select a Project</h2>
              <p className="text-muted-foreground">
                Choose a project to start vulnerability scanning
              </p>
            </div>
            <div className="w-64">
              <Input
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {completedProjects.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Shield className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Projects Available</h3>
                <p className="text-muted-foreground text-center mb-4">
                  {searchQuery 
                    ? 'No completed projects match your search.' 
                    : 'Import and complete projects to start scanning.'}
                </p>
                {!searchQuery && (
                  <Button onClick={() => window.location.href = '/projects'}>
                    <Github className="mr-2 h-4 w-4" />
                    Go to Projects
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {completedProjects.map((project) => (
                <Card 
                  key={project.id} 
                  className="hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setSelectedProject(project)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1 flex-1">
                        <CardTitle className="flex items-center gap-2">
                          <Github className="h-4 w-4" />
                          {project.name}
                        </CardTitle>
                        <CardDescription className="line-clamp-2">
                          {project.description || 'No description available'}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Star className="h-3 w-3" />
                          {project.stars}
                        </span>
                        <span className="flex items-center gap-1">
                          <GitFork className="h-3 w-3" />
                          {project.forks}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        {project.language && (
                          <Badge variant="secondary">{project.language}</Badge>
                        )}
                        <Button
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedProject(project);
                          }}
                          className="gap-2"
                        >
                          <Play className="h-3 w-3" />
                          Start Scan
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}


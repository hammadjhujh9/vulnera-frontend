"use client";

import { useState, useEffect } from "react";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Github, Search, Shield, AlertCircle, Plus, Settings } from "lucide-react";
import { GitHubService, GitHubRepository, ImportedProject, GitHubStatusResponse } from "@/lib/github-service";
import { GitHubConnect } from "@/components/github-connect";
import { RepositoriesList } from "@/components/repositories-list";
import { ImportedProjects } from "@/components/imported-projects";
import { VulnerabilityAnalysis } from "@/components/vulnerability-analysis";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";

export default function ProjectsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [repositories, setRepositories] = useState<GitHubRepository[]>([]);
  const [importedProjects, setImportedProjects] = useState<ImportedProject[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [githubConnected, setGithubConnected] = useState(false);
  const [activeTab, setActiveTab] = useState("repositories");
  
  const { user } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  
  const githubService = user ? new GitHubService() : null;

  // Check GitHub status on component mount
  useEffect(() => {
    if (user && githubService && !githubConnected) {
      checkGitHubStatus();
    }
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
      // Load repositories and imported projects in parallel
      const [reposResponse, projectsResponse] = await Promise.all([
        githubService.getRepositories().catch(() => ({ repositories: [], total_count: 0 })),
        githubService.getImportedProjects().catch(() => ({ projects: [], total_count: 0 }))
      ]);
      
      setRepositories(reposResponse.repositories);
      setImportedProjects(projectsResponse.projects);
      setGithubConnected(true);
    } catch (error) {
      console.error('Failed to load data:', error);
      setGithubConnected(false);
    }
  };


  const handleConnectGitHub = async (accessToken: string) => {
    if (!githubService) return;
    
    setIsLoading(true);
    try {
      const result = await githubService.connectGitHub(accessToken);
      setGithubConnected(true);
      await loadData();
      toast({
        title: "GitHub connected successfully",
        description: `Welcome ${result.github_username}! Your GitHub account has been connected.`,
      });
    } catch (error: any) {
      console.error('GitHub connection error:', error);
      
      // Handle different error types
      if (error.message.includes('not authenticated')) {
        toast({
          title: "Authentication required",
          description: "Please login to continue.",
          variant: "destructive",
        });
        router.push('/login');
      } else if (error.message.includes('duplicate key') || error.message.includes('already exists')) {
        toast({
          title: "GitHub already connected",
          description: "Your GitHub account is already connected. Refreshing the page...",
        });
        // Refresh the GitHub status to show the connected state
        await checkGitHubStatus();
      } else if (error.message.includes('CSRF')) {
        toast({
          title: "Security error",
          description: "Please try again. The request will be retried automatically.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Connection failed",
          description: error.message || "Failed to connect to GitHub. Please check your access token.",
          variant: "destructive",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleImportProject = async (repo: GitHubRepository) => {
    if (!githubService) return;
    
    try {
      await githubService.importProject(repo.id, repo.name, repo.full_name);
      await loadData(); // Refresh data
      toast({
        title: "Project imported successfully",
        description: `${repo.name} has been imported and is ready for analysis.`,
      });
    } catch (error) {
      console.error('Import error:', error);
      toast({
        title: "Import failed",
        description: "Failed to import the repository. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (!user) {
    return (
      <div className="container flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Shield className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Authentication Required</h3>
            <p className="text-muted-foreground text-center">
              Please log in to access your projects and GitHub integration.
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
          <h1 className="text-3xl font-bold">Projects</h1>
          <p className="text-muted-foreground">
            Manage your GitHub repositories and imported projects
          </p>
        </div>
        <div className="flex items-center gap-2">
          {githubConnected ? (
            <Button variant="outline" onClick={loadData} disabled={isLoading}>
              <Settings className="mr-2 h-4 w-4" />
              Refresh
            </Button>
          ) : null}
        </div>
      </div>

      {isLoading ? (
        <Card className="w-full max-w-2xl mx-auto">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
            <h3 className="text-xl font-semibold mb-2">Checking GitHub Connection</h3>
            <p className="text-muted-foreground text-center">
              Please wait while we check your GitHub connection status...
            </p>
          </CardContent>
        </Card>
      ) : !githubConnected ? (
        <Card className="w-full max-w-2xl mx-auto">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Github className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">Connect Your GitHub Account</h3>
            <p className="text-muted-foreground text-center mb-6">
              Connect your GitHub account to import repositories and start vulnerability analysis.
            </p>
            <Dialog>
              <DialogTrigger asChild>
                <Button size="lg">
                  <Github className="mr-2 h-5 w-5" />
                  Connect GitHub
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Connect GitHub Account</DialogTitle>
                  <DialogDescription>
                    Connect your GitHub account to import and analyze repositories.
                  </DialogDescription>
                </DialogHeader>
                <GitHubConnect onConnect={handleConnectGitHub} isLoading={isLoading} />
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      ) : (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="repositories" className="flex items-center gap-2">
              <Github className="h-4 w-4" />
              Repositories ({repositories.length})
            </TabsTrigger>
            <TabsTrigger value="imported" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Imported Projects ({importedProjects.length})
            </TabsTrigger>
            <TabsTrigger value="analysis" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Security Analysis
            </TabsTrigger>
          </TabsList>

          <TabsContent value="repositories">
            <RepositoriesList
              repositories={repositories}
              onImport={handleImportProject}
              isLoading={isLoading}
            />
          </TabsContent>

          <TabsContent value="imported">
            <ImportedProjects
              projects={importedProjects}
              isLoading={isLoading}
            />
          </TabsContent>

          <TabsContent value="analysis">
            <VulnerabilityAnalysis
              projectId={1} // This should be dynamic based on selected project
              projectName="Demo Project" // This should be dynamic based on selected project
            />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
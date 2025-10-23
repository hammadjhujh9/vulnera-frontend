"use client";

import { useState } from 'react';
import { Github, Star, GitFork, Calendar, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ImportedProject } from '@/lib/github-service';
import { useToast } from '@/hooks/use-toast';

interface ImportedProjectsProps {
  projects: ImportedProject[];
  isLoading?: boolean;
}

export function ImportedProjects({ projects, isLoading = false }: ImportedProjectsProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  const filteredProjects = projects.filter(project =>
    project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'processing':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />;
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

  const handleAnalyze = (project: ImportedProject) => {
    toast({
      title: "Analysis started",
      description: `Starting vulnerability analysis for ${project.name}.`,
    });
    // TODO: Implement analysis functionality
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-10 bg-muted rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Imported Projects</h2>
          <p className="text-muted-foreground">
            {projects.length} projects imported and ready for analysis
          </p>
        </div>
        <div className="w-64">
          <Input
            placeholder="Search projects..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Github className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No imported projects</h3>
            <p className="text-muted-foreground text-center">
              {searchTerm ? 'Try adjusting your search terms.' : 'Import repositories from GitHub to get started with vulnerability analysis.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredProjects.map((project) => (
            <Card key={project.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="flex items-center gap-2">
                      <Github className="h-4 w-4" />
                      {project.name}
                      {project.private && <span className="text-muted-foreground">(Private)</span>}
                    </CardTitle>
                    <CardDescription>
                      {project.description || 'No description available'}
                    </CardDescription>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Imported {formatDate(project.created_at)}
                      </span>
                      {project.language && (
                        <Badge variant="secondary">{project.language}</Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(project.status)}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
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
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(project.url, '_blank')}
                        className="gap-2"
                      >
                        <Github className="h-3 w-3" />
                        View on GitHub
                      </Button>
                      {project.status === 'completed' && (
                        <Button
                          onClick={() => handleAnalyze(project)}
                          size="sm"
                          className="gap-2"
                        >
                          <CheckCircle className="h-3 w-3" />
                          Analyze
                        </Button>
                      )}
                    </div>
                  </div>

                  {project.status === 'failed' && project.error && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        <strong>Import failed:</strong> {project.error}
                      </AlertDescription>
                    </Alert>
                  )}

                  {project.status === 'processing' && (
                    <Alert>
                      <Clock className="h-4 w-4" />
                      <AlertDescription>
                        Project is being imported. This may take a few minutes.
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="text-xs text-muted-foreground">
                    <strong>Local path:</strong> {project.local_path}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

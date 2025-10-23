"use client";

import { useState } from 'react';
import { Github, Star, GitFork, Calendar, Download, Eye, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { GitHubRepository } from '@/lib/github-service';
import { useToast } from '@/hooks/use-toast';

interface RepositoriesListProps {
  repositories: GitHubRepository[];
  onImport: (repo: GitHubRepository) => Promise<void>;
  isLoading?: boolean;
}

export function RepositoriesList({ repositories, onImport, isLoading = false }: RepositoriesListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [importingRepo, setImportingRepo] = useState<number | null>(null);
  const { toast } = useToast();

  const filteredRepos = repositories.filter(repo =>
    repo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    repo.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleImport = async (repo: GitHubRepository) => {
    setImportingRepo(repo.id);
    try {
      await onImport(repo);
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
    } finally {
      setImportingRepo(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatSize = (bytes: number) => {
    const sizes = ['B', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 B';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-10 bg-muted rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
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
          <h2 className="text-2xl font-bold tracking-tight">Your Repositories</h2>
          <p className="text-muted-foreground">
            {repositories.length} repositories found
          </p>
        </div>
        <div className="w-64">
          <Input
            placeholder="Search repositories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {filteredRepos.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Github className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No repositories found</h3>
            <p className="text-muted-foreground text-center">
              {searchTerm ? 'Try adjusting your search terms.' : 'No repositories available to display.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredRepos.map((repo) => (
            <Card key={repo.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="flex items-center gap-2">
                      <Github className="h-4 w-4" />
                      {repo.name}
                      {repo.private && <Lock className="h-4 w-4 text-muted-foreground" />}
                    </CardTitle>
                    <CardDescription>
                      {repo.description || 'No description available'}
                    </CardDescription>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Updated {formatDate(repo.updated_at)}
                      </span>
                      <span>{formatSize(repo.size)}</span>
                      {repo.language && (
                        <Badge variant="secondary">{repo.language}</Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {repo.is_imported ? (
                      <Badge variant="default">Imported</Badge>
                    ) : (
                      <Button
                        onClick={() => handleImport(repo)}
                        disabled={importingRepo === repo.id}
                        size="sm"
                        className="gap-2"
                      >
                        {importingRepo === repo.id ? (
                          <>
                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white" />
                            Importing...
                          </>
                        ) : (
                          <>
                            <Download className="h-3 w-3" />
                            Import
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Star className="h-3 w-3" />
                      {repo.stars}
                    </span>
                    <span className="flex items-center gap-1">
                      <GitFork className="h-3 w-3" />
                      {repo.forks}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      Public
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => window.open(repo.url, '_blank')}
                    className="gap-2"
                  >
                    <Github className="h-3 w-3" />
                    View on GitHub
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

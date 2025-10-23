"use client";

import { useState } from 'react';
import { Github, ExternalLink, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';

interface GitHubConnectProps {
  onConnect: (accessToken: string) => Promise<void>;
  isLoading?: boolean;
}

export function GitHubConnect({ onConnect, isLoading = false }: GitHubConnectProps) {
  const [accessToken, setAccessToken] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken.trim()) {
      toast({
        title: "Access token required",
        description: "Please enter your GitHub personal access token.",
        variant: "destructive",
      });
      return;
    }

    setIsConnecting(true);
    try {
      await onConnect(accessToken.trim());
    } catch (error: any) {
      console.error('GitHub connection error:', error);
      toast({
        title: "Connection failed",
        description: error.message || "Failed to connect to GitHub. Please check your access token.",
        variant: "destructive",
      });
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <div className="p-3 rounded-full bg-primary/10">
            <Github className="h-8 w-8 text-primary" />
          </div>
        </div>
        <CardTitle>Connect GitHub Account</CardTitle>
        <CardDescription>
          Connect your GitHub account to import and analyze your repositories
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <Shield className="h-4 w-4" />
          <AlertDescription>
            <strong>Security Note:</strong> We use GitHub Personal Access Tokens for secure authentication. 
            Your token is encrypted and stored securely.
          </AlertDescription>
        </Alert>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="access-token">GitHub Personal Access Token</Label>
            <Input
              id="access-token"
              type="password"
              placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
              disabled={isConnecting || isLoading}
              required
            />
            <p className="text-xs text-muted-foreground">
              Generate a token at{' '}
              <a
                href="https://github.com/settings/tokens"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline inline-flex items-center gap-1"
              >
                GitHub Settings
                <ExternalLink className="h-3 w-3" />
              </a>
            </p>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={isConnecting || isLoading || !accessToken.trim()}
          >
            {isConnecting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                Connecting...
              </>
            ) : (
              <>
                <Github className="mr-2 h-4 w-4" />
                Connect GitHub
              </>
            )}
          </Button>
        </form>

        <div className="text-xs text-muted-foreground space-y-1">
          <p><strong>Required permissions:</strong></p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>repo (Full control of private repositories)</li>
            <li>read:user (Read user profile data)</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

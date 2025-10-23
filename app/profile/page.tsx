"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, User, Mail, Calendar, LogOut, Edit, Github, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { GitHubService } from '@/lib/github-service';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface UserProfile {
  id: number;
  username: string;
  email: string;
  is_authenticated: boolean;
}

export default function ProfilePage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [githubConnected, setGithubConnected] = useState(false);
  const [githubUsername, setGithubUsername] = useState<string | null>(null);
  const router = useRouter();
  const { toast } = useToast();
  const { user: authUser } = useAuth();

  useEffect(() => {
    fetchUserProfile();
    checkGitHubConnection();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const githubService = new GitHubService();
      const data = await githubService.getProfile();
      setUser(data.user);
    } catch (error) {
      console.error('Profile fetch error:', error);
      toast({
        title: "Error",
        description: "Unable to fetch profile. Please try again.",
        variant: "destructive",
      });
      router.push('/login');
    } finally {
      setIsLoading(false);
    }
  };

  const checkGitHubConnection = async () => {
    if (!authUser) return;
    
    try {
      const githubService = new GitHubService();
      const status = await githubService.getGitHubStatus();
      console.log('Profile - GitHub status:', status);
      
      // Check if GitHub is connected by looking at multiple indicators
      const isConnected = Boolean(status.github_connected || 
                         (status.github_username && status.github_id) ||
                         status.github_username);
      
      setGithubConnected(isConnected);
      setGithubUsername(status.github_username || null);
      
      if (isConnected) {
        console.log('✅ Profile - GitHub is connected');
      } else {
        console.log('❌ Profile - GitHub is not connected');
      }
    } catch (error) {
      console.error('Profile - Failed to check GitHub status:', error);
      setGithubConnected(false);
      setGithubUsername(null);
    }
  };

  const handleLogout = async () => {
    try {
      const githubService = new GitHubService();
      await githubService.logout();
      githubService.clearCsrfToken(); // Clear CSRF token after logout
      toast({
        title: "Logged out successfully",
        description: "You have been logged out of your account.",
      });
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
      toast({
        title: "Logout failed",
        description: "Unable to logout. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect to login
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
            <p className="text-muted-foreground">
              Manage your account settings and preferences
            </p>
          </div>
          <Button onClick={handleLogout} variant="outline" className="gap-2">
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>

        {/* Profile Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Personal Information
            </CardTitle>
            <CardDescription>
              Your account details and authentication status
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">
                  Username
                </label>
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{user.username}</span>
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">
                  Email
                </label>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{user.email}</span>
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">
                  User ID
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">#{user.id}</span>
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">
                  Status
                </label>
                <div className="flex items-center gap-2">
                  <Badge variant={user.is_authenticated ? "default" : "secondary"}>
                    {user.is_authenticated ? "Authenticated" : "Not Authenticated"}
                  </Badge>
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">
                  GitHub Connection
                </label>
                <div className="flex items-center gap-2">
                  {githubConnected ? (
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <Badge variant="default" className="bg-green-500">
                        Connected
                      </Badge>
                      {githubUsername && (
                        <span className="text-sm text-muted-foreground">
                          @{githubUsername}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <XCircle className="h-4 w-4 text-muted-foreground" />
                      <Badge variant="secondary">
                        Not Connected
                      </Badge>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Account Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Account Actions</CardTitle>
            <CardDescription>
              Manage your account and security settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button variant="outline" className="justify-start gap-2">
                <Edit className="h-4 w-4" />
                Edit Profile
              </Button>
              <Button variant="outline" className="justify-start gap-2">
                <Shield className="h-4 w-4" />
                Change Password
              </Button>
              {githubConnected ? (
                <Button variant="outline" className="justify-start gap-2">
                  <Github className="h-4 w-4" />
                  Manage GitHub
                </Button>
              ) : (
                <Button variant="outline" className="justify-start gap-2">
                  <Github className="h-4 w-4" />
                  Connect GitHub
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Security Information */}
        <Card>
          <CardHeader>
            <CardTitle>Security</CardTitle>
            <CardDescription>
              Your account security and authentication details
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-1">
                  <p className="text-sm font-medium">Session Status</p>
                  <p className="text-sm text-muted-foreground">
                    Your session is active and secure
                  </p>
                </div>
                <Badge variant="default">Active</Badge>
              </div>
              
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-1">
                  <p className="text-sm font-medium">Two-Factor Authentication</p>
                  <p className="text-sm text-muted-foreground">
                    Add an extra layer of security to your account
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  Enable
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

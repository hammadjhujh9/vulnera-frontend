"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { GitHubService } from "@/lib/github-service";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useRequestManager } from "@/hooks/use-request-manager";

interface DashboardStats {
  total_projects: number;
  active_scans: number;
  critical_issues: number;
  resolved_issues: number;
  total_issues: number;
  high_issues: number;
  medium_issues: number;
  low_issues: number;
  changes: Record<string, { value: number; period: string; type: string }>;
}

interface SecurityScore {
  overall_score: number;
  critical_issues_score: number;
  code_coverage: number;
  last_updated: string;
}

interface RecentScan {
  id: number;
  project_id: number;
  project_name: string;
  status: string;
  total_issues: number;
  critical_issues: number;
  started_at: string;
  completed_at?: string;
  analysis_type: string;
  duration_seconds?: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [securityScore, setSecurityScore] = useState<SecurityScore | null>(null);
  const [recentScans, setRecentScans] = useState<RecentScan[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  
  const { user } = useAuth();
  const { toast } = useToast();
  const { executeRequest, isRequestLoading } = useRequestManager();
  
  // Memoize githubService to prevent recreation on every render
  const githubService = useMemo(() => {
    return user ? new GitHubService() : null;
  }, [user]);

  const loadDashboardData = useCallback(async () => {
    if (!githubService) return;
    
    // Prevent duplicate requests
    if (isRequestLoading('dashboard')) return;
    
    try {
      setLoading(true);
      
      const results = await executeRequest(
        'dashboard',
        async () => Promise.all([
          githubService.getDashboardStats(),
          githubService.getSecurityScore(),
          githubService.getRecentScans(5),
        ]),
        { preventDuplicate: true }
      );
      
      const [statsData, scoreData, scansData] = results;
      setStats(statsData);
      setSecurityScore(scoreData);
      setRecentScans(scansData.scans);
      setLastUpdated(new Date());
    } catch (error: any) {
      // Don't show error if request was aborted
      if (error.name === 'AbortError' || error.message?.includes('aborted')) {
        return;
      }
      console.error('Failed to load dashboard data:', error);
      toast({
        title: "Failed to Load Dashboard",
        description: error.message || "Could not fetch dashboard data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [githubService, executeRequest, isRequestLoading, toast]);

  useEffect(() => {
    if (user && githubService) {
      loadDashboardData();
    }
    // Only run when user changes, not when githubService or loadDashboardData changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  const formatChangeText = (change: { value: number; period: string; type: string }) => {
    const sign = change.value >= 0 ? '+' : '';
    const period = change.period === 'week' ? 'this week' : change.period === 'month' ? 'this month' : '';
    return `${sign}${change.value} ${period}`;
  };

  const getChangeType = (change: { value: number; period: string; type: string }) => {
    return change.type || (change.value >= 0 ? 'positive' : 'negative');
  };

  if (!user) {
    return (
      <div className="container flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <ShieldAlert className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Authentication Required</h3>
            <p className="text-muted-foreground text-center">
              Please log in to view the dashboard.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading && !stats) {
    return (
      <div className="container space-y-8 p-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  const dashboardStats = [
    {
      title: "Total Projects",
      value: stats?.total_projects?.toString() || "0",
      icon: ShieldCheck,
      change: stats?.changes?.total_projects ? formatChangeText(stats.changes.total_projects) : "",
      changeType: stats?.changes?.total_projects ? getChangeType(stats.changes.total_projects) : "neutral",
    },
    {
      title: "Active Scans",
      value: stats?.active_scans?.toString() || "0",
      icon: Clock,
      change: "",
      changeType: "neutral",
    },
    {
      title: "Critical Issues",
      value: stats?.critical_issues?.toString() || "0",
      icon: AlertCircle,
      change: stats?.changes?.critical_issues ? formatChangeText(stats.changes.critical_issues) : "",
      changeType: stats?.changes?.critical_issues ? getChangeType(stats.changes.critical_issues) : "neutral",
    },
    {
      title: "Resolved Issues",
      value: stats?.resolved_issues?.toString() || "0",
      icon: CheckCircle2,
      change: stats?.changes?.resolved_issues ? formatChangeText(stats.changes.resolved_issues) : "",
      changeType: stats?.changes?.resolved_issues ? getChangeType(stats.changes.resolved_issues) : "neutral",
    },
  ];

  return (
    <div className="container space-y-8 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">
            Last updated: {lastUpdated.toLocaleTimeString()}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={loadDashboardData}
            disabled={loading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <ShieldAlert className="h-5 w-5 text-primary" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {dashboardStats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Card key={i} className="p-6">
              <div className="flex items-center gap-4">
                <Icon className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <h3 className="text-2xl font-bold">{stat.value}</h3>
                </div>
              </div>
              {stat.change && (
                <p className={`mt-2 text-sm ${
                  stat.changeType === "positive" ? "text-green-600" :
                  stat.changeType === "negative" ? "text-red-600" :
                  "text-muted-foreground"
                }`}>
                  {stat.change}
                </p>
              )}
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-6">
          <h2 className="mb-4 text-xl font-semibold">Security Score</h2>
          {securityScore ? (
            <div className="space-y-4">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm">Overall</span>
                  <span className="text-sm font-semibold">{securityScore.overall_score}%</span>
                </div>
                <Progress value={securityScore.overall_score} className="h-2" />
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm">Critical Issues</span>
                  <span className="text-sm font-semibold">{securityScore.critical_issues_score}%</span>
                </div>
                <Progress value={securityScore.critical_issues_score} className="h-2" />
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm">Code Coverage</span>
                  <span className="text-sm font-semibold">{securityScore.code_coverage}%</span>
                </div>
                <Progress value={securityScore.code_coverage} className="h-2" />
              </div>
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">Loading security scores...</div>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 text-xl font-semibold">Recent Scans</h2>
          {recentScans.length > 0 ? (
            <div className="space-y-4">
              {recentScans.map((scan) => (
                <div key={scan.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{scan.project_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatTimeAgo(scan.completed_at || scan.started_at)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm ${
                      scan.status === "completed" ? "text-green-600" :
                      scan.status === "running" ? "text-blue-600" :
                      scan.status === "failed" ? "text-red-600" :
                      "text-muted-foreground"
                    }`}>
                      {scan.status.charAt(0).toUpperCase() + scan.status.slice(1)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {scan.total_issues} issue{scan.total_issues !== 1 ? 's' : ''} found
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">No recent scans</div>
          )}
        </Card>
      </div>
    </div>
  );
}

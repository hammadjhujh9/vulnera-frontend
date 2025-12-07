"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertCircle, AlertTriangle, Info, Download, RefreshCw } from "lucide-react";
import { GitHubService, Vulnerability } from "@/lib/github-service";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useRequestManager } from "@/hooks/use-request-manager";

interface ExtendedVulnerability extends Vulnerability {
  vulnerability_id: string;
  project_name: string;
}

export default function ReportsPage() {
  const [vulnerabilities, setVulnerabilities] = useState<ExtendedVulnerability[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  const { user } = useAuth();
  const { toast } = useToast();
  const { executeRequest, isRequestLoading } = useRequestManager();
  
  // Memoize githubService to prevent recreation on every render
  const githubService = useMemo(() => {
    return user ? new GitHubService() : null;
  }, [user]);

  const loadVulnerabilities = useCallback(async (targetPage?: number) => {
    if (!githubService) return;

    const params: any = {
      page: targetPage !== undefined ? targetPage : page,
      page_size: 50,
      ordering: '-created_at',
    };

    if (severityFilter !== "all") {
      params.severity = severityFilter;
    }

    if (statusFilter !== "all") {
      params.status = statusFilter;
    }

    if (searchQuery) {
      params.search = searchQuery;
    }

    // Create a unique request key based on parameters to prevent duplicate requests
    const requestKey = `vulnerabilities-${JSON.stringify(params)}`;
    
    // Prevent duplicate requests
    if (isRequestLoading(requestKey)) {
      return;
    }

    try {
      setLoading(true);
      
      const data = await executeRequest(
        requestKey,
        () => githubService.getAllVulnerabilities(params),
        { preventDuplicate: true }
      );
      
      setVulnerabilities(data.results);
      setHasMore(!!data.next);
      setTotalCount(data.count);
    } catch (error: any) {
      // Don't show error if request was aborted or cancelled
      if (error.name === 'AbortError' || error.message?.includes('aborted')) {
        return;
      }
      console.error('Failed to load vulnerabilities:', error);
      toast({
        title: "Failed to Load Vulnerabilities",
        description: error.message || "Could not fetch vulnerabilities",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [githubService, page, severityFilter, statusFilter, searchQuery, toast, executeRequest, isRequestLoading]);

  // Load only on initial mount
  useEffect(() => {
    if (user && githubService) {
      loadVulnerabilities(1);
    }
    // Only run when user changes, not when githubService or loadVulnerabilities changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleSearch = () => {
    setPage(1);
    loadVulnerabilities();
  };

  const handleRefresh = () => {
    loadVulnerabilities();
  };

  const handleFilterChange = () => {
    setPage(1);
    // Don't auto-load, user needs to click Search
  };

  const handleExport = async () => {
    if (!githubService) return;

    try {
      const params: any = {
        format: "pdf",
      };

      if (severityFilter !== "all") {
        params.severity = severityFilter;
      }

      if (statusFilter !== "all") {
        params.status = statusFilter;
      }

      if (searchQuery) {
        params.search = searchQuery;
      }

      const blob = await githubService.exportVulnerabilities(params);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `vulnerability-report-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Export Successful",
        description: "Vulnerability report has been exported successfully",
      });
    } catch (error: any) {
      toast({
        title: "Export Failed",
        description: error.message || "Could not export report",
        variant: "destructive",
      });
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "critical":
        return <AlertCircle className="h-4 w-4 text-destructive" />;
      case "high":
        return <AlertTriangle className="h-4 w-4 text-orange-500" />;
      case "medium":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      default:
        return <Info className="h-4 w-4 text-blue-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open":
        return "bg-red-100 text-red-800";
      case "in_progress":
        return "bg-blue-100 text-blue-800";
      case "resolved":
        return "bg-green-100 text-green-800";
      case "false_positive":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (!user) {
    return (
      <div className="container flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <h3 className="text-lg font-semibold mb-2">Authentication Required</h3>
          <p className="text-muted-foreground">Please log in to view reports.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container space-y-8 p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Vulnerability Reports</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {totalCount > 0 && `${totalCount} total vulnerabilities`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={handleExport} disabled={loading}>
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <Input
          placeholder="Search vulnerabilities..."
          className="max-w-sm"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <Select value={severityFilter} onValueChange={(value) => {
          setSeverityFilter(value);
          handleFilterChange();
        }}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Severity" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Severities</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={(value) => {
          setStatusFilter(value);
          handleFilterChange();
        }}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
            <SelectItem value="false_positive">False Positive</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={handleSearch} disabled={loading}>
          Search
        </Button>
      </div>

      <div className="rounded-md border">
        {loading && vulnerabilities.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : vulnerabilities.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            No vulnerabilities found
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Discovered</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vulnerabilities.map((vuln) => (
                <TableRow key={vuln.id}>
                  <TableCell className="font-medium">
                    {vuln.vulnerability_id || `VUL-${vuln.id}`}
                  </TableCell>
                  <TableCell>{vuln.vulnerability_type}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getSeverityIcon(vuln.severity)}
                      <span className="capitalize">{vuln.severity}</span>
                    </div>
                  </TableCell>
                  <TableCell>{vuln.project_name || 'N/A'}</TableCell>
                  <TableCell>
                    {vuln.file_path}
                    {vuln.line_number && `:${vuln.line_number}`}
                  </TableCell>
                  <TableCell>
                    <span className={`rounded-full px-2 py-1 text-xs ${getStatusColor(vuln.status)}`}>
                      {vuln.status.replace('_', ' ')}
                    </span>
                  </TableCell>
                  <TableCell>{formatDate(vuln.created_at)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        {hasMore && (
          <div className="p-4 text-center border-t">
            <Button
              variant="outline"
              onClick={() => {
                const nextPage = page + 1;
                setPage(nextPage);
                loadVulnerabilities(nextPage);
              }}
              disabled={loading}
            >
              Load More
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

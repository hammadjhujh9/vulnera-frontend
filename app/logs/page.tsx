"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Download, Search, RefreshCw } from "lucide-react";
import { GitHubService } from "@/lib/github-service";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useDebounce } from "@/hooks/use-debounce";
import { useRequestManager } from "@/hooks/use-request-manager";

interface LogEntry {
  id: number;
  timestamp: string;
  level: string;
  project_id?: number;
  project_name?: string;
  message: string;
  analysis_id?: number;
  vulnerability_id?: number;
  metadata: Record<string, any>;
}

export default function LogsPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  const { user } = useAuth();
  const { toast } = useToast();
  const { executeRequest, isRequestLoading } = useRequestManager();
  const isInitialMount = useRef(true);
  
  // Memoize githubService to prevent recreation on every render
  const githubService = useMemo(() => {
    return user ? new GitHubService() : null;
  }, [user]);

  const loadLogs = useCallback(async (search?: string) => {
    if (!githubService) return;

    const params: any = {
      page,
      page_size: 50,
    };

    if (levelFilter !== "all") {
      params.level = levelFilter;
    }

    // Use provided search or current searchQuery state
    const searchValue = search !== undefined ? search : searchQuery;
    if (searchValue) {
      params.search = searchValue;
    }

    // Create a unique request key based on parameters to prevent duplicate requests
    const requestKey = `logs-${JSON.stringify(params)}`;
    
    // Prevent duplicate requests
    if (isRequestLoading(requestKey)) {
      return;
    }

    try {
      setLoading(true);
      
      const data = await executeRequest(
        requestKey,
        () => githubService.getLogs(params),
        { preventDuplicate: true }
      );
      
      setLogs(data.results);
      setHasMore(!!data.next);
      setTotalCount(data.count);
    } catch (error: any) {
      // Don't show error if request was aborted
      if (error.name === 'AbortError' || error.message?.includes('aborted')) {
        return;
      }
      console.error('Failed to load logs:', error);
      toast({
        title: "Failed to Load Logs",
        description: error.message || "Could not fetch logs",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
    // Note: searchQuery is intentionally not in deps - we pass it as parameter when needed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [githubService, page, levelFilter, executeRequest, isRequestLoading, toast]);

  // Debounced search - waits 500ms after user stops typing
  const debouncedLoadLogs = useDebounce(loadLogs, 500);

  // Load logs when page or filter changes (not search query)
  useEffect(() => {
    if (user && githubService) {
      // Skip initial mount - let search effect handle it if needed
      if (isInitialMount.current) {
        isInitialMount.current = false;
        // Only load if searchQuery is empty (initial state)
        if (!searchQuery) {
          loadLogs();
        }
        return;
      }
      loadLogs();
    }
    // Only run when user, page, or levelFilter changes, not when githubService changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, page, levelFilter]);

  // Handle search query changes with debouncing (separate effect)
  useEffect(() => {
    // Skip on initial mount if searchQuery is empty (handled by filter effect)
    if (isInitialMount.current && !searchQuery) {
      return;
    }
    
    if (user && githubService) {
      // Only debounce if searchQuery actually changed and is not empty
      if (searchQuery) {
        setPage(1);
        debouncedLoadLogs(searchQuery);
      } else if (searchQuery === '' && !isInitialMount.current) {
        // If search is cleared (and not initial mount), load immediately
        setPage(1);
        loadLogs('');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]);

  const handleSearch = useCallback((e?: React.MouseEvent) => {
    e?.preventDefault();
    setPage(1);
    loadLogs(searchQuery);
  }, [searchQuery, loadLogs]);

  const handleExport = async () => {
    if (!githubService) return;

    try {
      const params: any = {
        format: "csv",
      };

      if (levelFilter !== "all") {
        params.level = levelFilter;
      }

      if (searchQuery) {
        params.search = searchQuery;
      }

      const blob = await githubService.exportLogs(params);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `logs-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Export Successful",
        description: "Logs have been exported successfully",
      });
    } catch (error: any) {
      toast({
        title: "Export Failed",
        description: error.message || "Could not export logs",
        variant: "destructive",
      });
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case "ERROR":
        return "bg-red-100 text-red-800";
      case "WARNING":
        return "bg-orange-100 text-orange-800";
      case "INFO":
        return "bg-blue-100 text-blue-800";
      case "DEBUG":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (!user) {
    return (
      <div className="container flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <h3 className="text-lg font-semibold mb-2">Authentication Required</h3>
          <p className="text-muted-foreground">Please log in to view logs.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container space-y-8 p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">System Logs</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {totalCount > 0 && `${totalCount} total log entries`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => loadLogs(searchQuery)}
            disabled={loading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Download Logs
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search logs..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSearch();
              }
            }}
          />
        </div>
        <Select value={levelFilter} onValueChange={setLevelFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Log Level" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Levels</SelectItem>
            <SelectItem value="INFO">INFO</SelectItem>
            <SelectItem value="WARNING">WARNING</SelectItem>
            <SelectItem value="ERROR">ERROR</SelectItem>
            <SelectItem value="DEBUG">DEBUG</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={handleSearch} disabled={loading}>
          Search
        </Button>
      </div>

      <ScrollArea className="h-[600px] rounded-md border bg-muted p-4">
        {loading && logs.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No logs found
          </div>
        ) : (
          <div className="space-y-4 font-mono">
            {logs.map((log) => (
              <div
                key={log.id}
                className={`rounded-lg bg-card p-3 ${
                  log.level === "ERROR" ? "border-l-4 border-destructive" :
                  log.level === "WARNING" ? "border-l-4 border-orange-500" :
                  ""
                }`}
              >
                <div className="flex items-center gap-4 flex-wrap">
                  <span className="text-sm text-muted-foreground">
                    {formatTimestamp(log.timestamp)}
                  </span>
                  <span className={`rounded px-2 py-0.5 text-xs ${getLevelColor(log.level)}`}>
                    {log.level}
                  </span>
                  {log.project_name && (
                    <span className="text-sm font-semibold">{log.project_name}</span>
                  )}
                </div>
                <p className="mt-2 text-sm">{log.message}</p>
                {log.metadata && Object.keys(log.metadata).length > 0 && (
                  <div className="mt-2 text-xs text-muted-foreground">
                    {log.metadata.file_path && (
                      <span>File: {log.metadata.file_path}</span>
                    )}
                    {log.metadata.line_number && (
                      <span className="ml-4">Line: {log.metadata.line_number}</span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        {hasMore && (
          <div className="mt-4 text-center">
            <Button
              variant="outline"
              onClick={() => setPage(page + 1)}
              disabled={loading}
            >
              Load More
            </Button>
          </div>
        )}
      </ScrollArea>
    </div>
  );
}

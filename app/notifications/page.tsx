"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  Info,
  Shield,
  Trash2,
  RefreshCw,
} from "lucide-react";
import { GitHubService } from "@/lib/github-service";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useRequestManager } from "@/hooks/use-request-manager";

interface Notification {
  id: number;
  type: string;
  title: string;
  message: string;
  project_id?: number;
  project_name?: string;
  vulnerability_id?: number;
  analysis_id?: number;
  read: boolean;
  created_at: string;
  read_at?: string;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const { user } = useAuth();
  const { toast } = useToast();
  const githubService = user ? new GitHubService() : null;
  const { executeRequest, isRequestLoading } = useRequestManager();

  const loadNotifications = useCallback(async () => {
    if (!githubService) return;
    
    // Prevent duplicate requests
    if (isRequestLoading('notifications')) return;

    try {
      setLoading(true);
      const data = await executeRequest(
        'notifications',
        () => githubService.getNotifications({
          page_size: 50,
        }),
        { preventDuplicate: true }
      );
      setNotifications(data.results);
      setUnreadCount(data.unread_count);
    } catch (error: any) {
      // Don't show error if request was aborted
      if (error.name === 'AbortError' || error.message?.includes('aborted')) {
        return;
      }
      console.error('Failed to load notifications:', error);
      toast({
        title: "Failed to Load Notifications",
        description: error.message || "Could not fetch notifications",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [githubService, executeRequest, isRequestLoading, toast]);

  useEffect(() => {
    if (user && githubService) {
      loadNotifications();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, githubService]);

  const handleMarkAsRead = async (notificationId: number) => {
    if (!githubService) return;

    try {
      await githubService.markNotificationAsRead(notificationId);
      setNotifications(notifications.map(n =>
        n.id === notificationId ? { ...n, read: true, read_at: new Date().toISOString() } : n
      ));
      setUnreadCount(Math.max(0, unreadCount - 1));
    } catch (error: any) {
      toast({
        title: "Failed to Update Notification",
        description: error.message || "Could not mark notification as read",
        variant: "destructive",
      });
    }
  };

  const handleMarkAllAsRead = async () => {
    if (!githubService) return;

    try {
      const result = await githubService.markAllNotificationsAsRead();
      setNotifications(notifications.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
      toast({
        title: "Success",
        description: `${result.updated_count} notifications marked as read`,
      });
    } catch (error: any) {
      toast({
        title: "Failed",
        description: error.message || "Could not mark all as read",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (notificationId: number) => {
    if (!githubService) return;

    try {
      await githubService.deleteNotification(notificationId);
      const notification = notifications.find(n => n.id === notificationId);
      if (notification && !notification.read) {
        setUnreadCount(Math.max(0, unreadCount - 1));
      }
      setNotifications(notifications.filter(n => n.id !== notificationId));
      toast({
        title: "Notification Deleted",
        description: "Notification has been deleted successfully",
      });
    } catch (error: any) {
      toast({
        title: "Failed to Delete",
        description: error.message || "Could not delete notification",
        variant: "destructive",
      });
    }
  };

  const handleDeleteAll = async () => {
    if (!githubService) return;

    try {
      const result = await githubService.deleteAllNotifications();
      setNotifications([]);
      setUnreadCount(0);
      toast({
        title: "All Notifications Deleted",
        description: `${result.deleted_count} notifications deleted`,
      });
    } catch (error: any) {
      toast({
        title: "Failed to Delete",
        description: error.message || "Could not delete all notifications",
        variant: "destructive",
      });
    }
  };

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

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "critical":
        return <AlertCircle className="h-5 w-5 text-destructive" />;
      case "success":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case "info":
        return <Info className="h-5 w-5 text-blue-500" />;
      default:
        return <Bell className="h-5 w-5 text-primary" />;
    }
  };

  if (!user) {
    return (
      <div className="container flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <h3 className="text-lg font-semibold mb-2">Authentication Required</h3>
          <p className="text-muted-foreground">Please log in to view notifications.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container space-y-8 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-bold">Notifications</h1>
          {unreadCount > 0 && (
            <span className="rounded-full bg-primary px-2 py-1 text-xs text-primary-foreground">
              {unreadCount} unread
            </span>
          )}
        </div>
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={loadNotifications}
            disabled={loading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          {unreadCount > 0 && (
            <Button variant="outline" onClick={handleMarkAllAsRead}>
              Mark all as read
            </Button>
          )}
          {notifications.length > 0 && (
            <Button variant="outline" onClick={handleDeleteAll}>
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {loading && notifications.length === 0 ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : notifications.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Bell className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Notifications</h3>
            <p className="text-muted-foreground text-center">
              You don't have any notifications yet.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {notifications.map((notification) => (
            <Card
              key={notification.id}
              className={`flex items-start gap-4 p-4 ${
                !notification.read ? "border-l-4 border-primary" : ""
              }`}
            >
              {getNotificationIcon(notification.type)}
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className={`font-medium ${!notification.read ? 'font-semibold' : ''}`}>
                      {notification.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {notification.message}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {formatTimeAgo(notification.created_at)}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(notification.id)}
                      className="h-6 w-6 p-0"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                {notification.project_name && (
                  <div className="mt-2 flex items-center gap-2">
                    <Shield className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      {notification.project_name}
                    </span>
                  </div>
                )}
                {!notification.read && (
                  <div className="mt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleMarkAsRead(notification.id)}
                    >
                      Mark as read
                    </Button>
                  </div>
                )}
            </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

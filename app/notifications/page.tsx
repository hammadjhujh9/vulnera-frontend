"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  Info,
  Shield,
  Trash2,
} from "lucide-react";

const notifications = [
  {
    id: 1,
    type: "critical",
    title: "Critical Vulnerability Detected",
    message: "SQL injection vulnerability found in E-commerce API",
    project: "E-commerce API",
    time: "2 hours ago",
    unread: true,
  },
  {
    id: 2,
    type: "success",
    title: "Scan Completed",
    message: "No vulnerabilities found in latest scan",
    project: "Auth Service",
    time: "4 hours ago",
    unread: false,
  },
  {
    id: 3,
    type: "info",
    title: "New Scan Started",
    message: "Automated scan initiated for Payment Gateway",
    project: "Payment Gateway",
    time: "5 hours ago",
    unread: true,
  },
];

export default function NotificationsPage() {
  return (
    <div className="container space-y-8 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-bold">Notifications</h1>
          <span className="rounded-full bg-primary px-2 py-1 text-xs text-primary-foreground">
            2 unread
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="outline">Mark all as read</Button>
          <Button variant="outline">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {notifications.map((notification) => (
          <Card
            key={notification.id}
            className={`flex items-start gap-4 p-4 ${
              notification.unread ? "border-l-4 border-primary" : ""
            }`}
          >
            {notification.type === "critical" ? (
              <AlertCircle className="h-5 w-5 text-destructive" />
            ) : notification.type === "success" ? (
              <CheckCircle2 className="h-5 w-5 text-green-500" />
            ) : notification.type === "info" ? (
              <Info className="h-5 w-5 text-blue-500" />
            ) : (
              <Bell className="h-5 w-5 text-primary" />
            )}

            <div className="flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-medium">{notification.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {notification.message}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">
                  {notification.time}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {notification.project}
                </span>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
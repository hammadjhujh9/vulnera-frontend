"use client";

import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

const stats = [
  {
    title: "Total Projects",
    value: "12",
    icon: ShieldCheck,
    change: "+2 this month",
    changeType: "positive",
  },
  {
    title: "Active Scans",
    value: "3",
    icon: Clock,
    change: "2 completed today",
    changeType: "neutral",
  },
  {
    title: "Critical Issues",
    value: "5",
    icon: AlertCircle,
    change: "-3 since last week",
    changeType: "positive",
  },
  {
    title: "Resolved Issues",
    value: "28",
    icon: CheckCircle2,
    change: "+12 this week",
    changeType: "positive",
  },
];

const recentScans = [
  {
    project: "E-commerce API",
    status: "Completed",
    issues: 3,
    timestamp: "2 hours ago",
  },
  {
    project: "Auth Service",
    status: "In Progress",
    issues: 1,
    timestamp: "5 minutes ago",
  },
  {
    project: "Payment Gateway",
    status: "Scheduled",
    issues: 0,
    timestamp: "In 30 minutes",
  },
];

export default function DashboardPage() {
  return (
    <div className="container space-y-8 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Last updated: Just now</span>
          <ShieldAlert className="h-5 w-5 text-primary" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => {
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
              <p className={`mt-2 text-sm ${
                stat.changeType === "positive" ? "text-green-600" :
                stat.changeType === "negative" ? "text-red-600" :
                "text-muted-foreground"
              }`}>
                {stat.change}
              </p>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-6">
          <h2 className="mb-4 text-xl font-semibold">Security Score</h2>
          <div className="space-y-4">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm">Overall</span>
                <span className="text-sm font-semibold">85%</span>
              </div>
              <Progress value={85} className="h-2" />
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm">Critical Issues</span>
                <span className="text-sm font-semibold">92%</span>
              </div>
              <Progress value={92} className="h-2" />
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm">Code Coverage</span>
                <span className="text-sm font-semibold">78%</span>
              </div>
              <Progress value={78} className="h-2" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 text-xl font-semibold">Recent Scans</h2>
          <div className="space-y-4">
            {recentScans.map((scan, i) => (
              <div key={i} className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{scan.project}</p>
                  <p className="text-sm text-muted-foreground">{scan.timestamp}</p>
                </div>
                <div className="text-right">
                  <p className={`text-sm ${
                    scan.status === "Completed" ? "text-green-600" :
                    scan.status === "In Progress" ? "text-blue-600" :
                    "text-muted-foreground"
                  }`}>
                    {scan.status}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {scan.issues} issues found
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
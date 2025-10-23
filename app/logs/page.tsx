"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download, Search } from "lucide-react";

const logs = [
  {
    timestamp: "2024-03-20 14:30:25",
    level: "INFO",
    project: "E-commerce API",
    message: "Started vulnerability scan",
  },
  {
    timestamp: "2024-03-20 14:30:26",
    level: "WARNING",
    project: "E-commerce API",
    message: "Potential SQL injection vulnerability detected in users.ts",
  },
  {
    timestamp: "2024-03-20 14:30:27",
    level: "ERROR",
    project: "E-commerce API",
    message: "Critical security issue found: Unhandled user input in API endpoint",
  },
  {
    timestamp: "2024-03-20 14:30:28",
    level: "INFO",
    project: "Auth Service",
    message: "Scan completed successfully",
  },
];

export default function LogsPage() {
  return (
    <div className="container space-y-8 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">System Logs</h1>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Download Logs
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search logs..." className="pl-9" />
        </div>
      </div>

      <ScrollArea className="h-[600px] rounded-md border bg-muted p-4">
        <div className="space-y-4 font-mono">
          {logs.map((log, i) => (
            <div
              key={i}
              className={`rounded-lg bg-card p-3 ${
                log.level === "ERROR" ? "border-l-4 border-destructive" :
                log.level === "WARNING" ? "border-l-4 border-orange-500" :
                ""
              }`}
            >
              <div className="flex items-center gap-4">
                <span className="text-sm text-muted-foreground">
                  {log.timestamp}
                </span>
                <span className={`rounded px-2 py-0.5 text-xs ${
                  log.level === "ERROR" ? "bg-red-100 text-red-800" :
                  log.level === "WARNING" ? "bg-orange-100 text-orange-800" :
                  "bg-blue-100 text-blue-800"
                }`}>
                  {log.level}
                </span>
                <span className="text-sm font-semibold">{log.project}</span>
              </div>
              <p className="mt-2 text-sm">{log.message}</p>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
"use client";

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
import { AlertCircle, AlertTriangle, Info } from "lucide-react";

const vulnerabilities = [
  {
    id: "VUL-001",
    type: "SQL Injection",
    severity: "Critical",
    project: "E-commerce API",
    file: "src/api/users.ts",
    line: 156,
    status: "Open",
    discovered: "2024-03-20",
  },
  {
    id: "VUL-002",
    type: "XSS",
    severity: "High",
    project: "Auth Service",
    file: "src/components/Form.tsx",
    line: 89,
    status: "In Progress",
    discovered: "2024-03-19",
  },
  {
    id: "VUL-003",
    type: "Weak Encryption",
    severity: "Medium",
    project: "Payment Gateway",
    file: "src/utils/crypto.ts",
    line: 45,
    status: "Resolved",
    discovered: "2024-03-18",
  },
];

export default function ReportsPage() {
  return (
    <div className="container space-y-8 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Vulnerability Reports</h1>
        <Button>Export Report</Button>
      </div>

      <div className="flex items-center gap-4">
        <Input placeholder="Search vulnerabilities..." className="max-w-sm" />
        <Select defaultValue="all">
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
        <Select defaultValue="all">
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="in-progress">In Progress</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-md border">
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
                <TableCell className="font-medium">{vuln.id}</TableCell>
                <TableCell>{vuln.type}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {vuln.severity === "Critical" ? (
                      <AlertCircle className="h-4 w-4 text-destructive" />
                    ) : vuln.severity === "High" ? (
                      <AlertTriangle className="h-4 w-4 text-orange-500" />
                    ) : (
                      <Info className="h-4 w-4 text-blue-500" />
                    )}
                    {vuln.severity}
                  </div>
                </TableCell>
                <TableCell>{vuln.project}</TableCell>
                <TableCell>
                  {vuln.file}:{vuln.line}
                </TableCell>
                <TableCell>
                  <span className={`rounded-full px-2 py-1 text-xs ${
                    vuln.status === "Open" ? "bg-red-100 text-red-800" :
                    vuln.status === "In Progress" ? "bg-blue-100 text-blue-800" :
                    "bg-green-100 text-green-800"
                  }`}>
                    {vuln.status}
                  </span>
                </TableCell>
                <TableCell>{vuln.discovered}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
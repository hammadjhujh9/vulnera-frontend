'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Play, Shield, Database, Code, Lock, FileWarning, Eye, FileText, Key, Users } from 'lucide-react';

interface ScanOption {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  category: 'injection' | 'authentication' | 'data' | 'configuration' | 'access';
  onClick: () => void;
}

interface ScanSelectorProps {
  onStartScan: (scanType: string) => void;
  loading: boolean;
  variant?: 'default' | 'compact';
}

const scanOptions: Omit<ScanOption, 'onClick'>[] = [
  {
    id: 'sql-injection',
    label: 'SQL Injection',
    icon: Database,
    category: 'injection',
  },
  {
    id: 'xss',
    label: 'XSS (Cross-Site Scripting)',
    icon: Code,
    category: 'injection',
  },
  {
    id: 'insecure-deserialization',
    label: 'Insecure Deserialization',
    icon: FileText,
    category: 'injection',
  },
  {
    id: 'csrf',
    label: 'CSRF (Cross-Site Request Forgery)',
    icon: Lock,
    category: 'authentication',
  },
  {
    id: 'broken-authentication',
    label: 'Broken Authentication',
    icon: Key,
    category: 'authentication',
  },
  {
    id: 'idor',
    label: 'IDOR (Insecure Direct Object Reference)',
    icon: Users,
    category: 'access',
  },
  {
    id: 'sensitive-data-exposure',
    label: 'Sensitive Data Exposure',
    icon: Eye,
    category: 'data',
  },
  {
    id: 'security-misconfiguration',
    label: 'Security Misconfiguration',
    icon: FileWarning,
    category: 'configuration',
  },
  {
    id: 'insufficient-logging',
    label: 'Insufficient Logging',
    icon: FileText,
    category: 'configuration',
  },
];

const categoryLabels = {
  injection: 'Injection Attacks',
  authentication: 'Authentication & Session',
  data: 'Data Protection',
  configuration: 'Configuration & Logging',
  access: 'Access Control',
};

export function ScanSelector({ onStartScan, loading, variant = 'default' }: ScanSelectorProps) {
  const groupedScans = scanOptions.reduce((acc, scan) => {
    if (!acc[scan.category]) {
      acc[scan.category] = [];
    }
    acc[scan.category].push(scan);
    return acc;
  }, {} as Record<string, typeof scanOptions>);

  if (variant === 'compact') {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button disabled={loading} className="flex items-center gap-2">
            <Play className="h-4 w-4" />
            {loading ? 'Starting...' : 'Start Scan'}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel>Select Scan Type</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {Object.entries(groupedScans).map(([category, scans]) => (
            <React.Fragment key={category}>
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                {categoryLabels[category as keyof typeof categoryLabels]}
              </DropdownMenuLabel>
              {scans.map((scan) => {
                const Icon = scan.icon;
                return (
                  <DropdownMenuItem
                    key={scan.id}
                    onClick={() => onStartScan(scan.id)}
                    disabled={loading}
                    className="flex items-center gap-2"
                  >
                    <Icon className="h-4 w-4" />
                    {scan.label}
                  </DropdownMenuItem>
                );
              })}
              <DropdownMenuSeparator />
            </React.Fragment>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 flex-wrap">
        <Button
          onClick={() => onStartScan('all')}
          disabled={loading}
          className="flex items-center gap-2"
        >
          <Shield className="h-4 w-4" />
          {loading ? 'Starting...' : 'Full Security Scan'}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button disabled={loading} variant="outline" className="flex items-center gap-2">
              <Play className="h-4 w-4" />
              {loading ? 'Starting...' : 'Targeted Scan'}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72">
            <DropdownMenuLabel>Select Vulnerability Type</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {Object.entries(groupedScans).map(([category, scans]) => (
              <React.Fragment key={category}>
                <DropdownMenuLabel className="text-xs text-muted-foreground">
                  {categoryLabels[category as keyof typeof categoryLabels]}
                </DropdownMenuLabel>
                {scans.map((scan) => {
                  const Icon = scan.icon;
                  return (
                    <DropdownMenuItem
                      key={scan.id}
                      onClick={() => onStartScan(scan.id)}
                      disabled={loading}
                      className="flex items-center gap-2"
                    >
                      <Icon className="h-4 w-4" />
                      {scan.label}
                    </DropdownMenuItem>
                  );
                })}
                <DropdownMenuSeparator />
              </React.Fragment>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}


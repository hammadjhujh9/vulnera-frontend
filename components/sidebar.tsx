"use client";

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Shield,
  FileText,
  Settings,
  Bell,
  Menu,
  ChevronLeft,
  Github,
  ScrollText,
  User,
  LogOut,
  ScanSearch,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { GitHubService } from '@/lib/github-service';

const sidebarItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Projects', href: '/projects', icon: Github },
  { name: 'Scans', href: '/scans', icon: ScanSearch },
  { name: 'Reports', href: '/reports', icon: FileText },
  { name: 'Logs', href: '/logs', icon: ScrollText },
  { name: 'Profile', href: '/profile', icon: User },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { toast } = useToast();
  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      toast({
        title: "Logged out successfully",
        description: "You have been logged out of your account.",
      });
    } catch (error) {
      console.error('Logout error:', error);
      toast({
        title: "Network error",
        description: "Unable to connect to the server. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div
      className={cn(
        'border-r bg-card text-card-foreground transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="flex h-16 items-center justify-between px-4">
        <div className={cn('flex items-center gap-2', collapsed && 'hidden')}>
          <Shield className="h-6 w-6 text-primary" />
          <span className="font-semibold">Vulnera Guard</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          className="h-8 w-8"
        >
          {collapsed ? <Menu /> : <ChevronLeft />}
        </Button>
      </div>

      <nav className="space-y-1 px-2">
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                pathname === item.href
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-accent',
                collapsed && 'justify-center'
              )}
            >
              <Icon className="h-5 w-5" />
              {!collapsed && <span>{item.name}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="absolute bottom-4 left-0 right-0 px-2 space-y-2">
        <Link
          href="/notifications"
          className={cn(
            'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-accent',
            pathname === '/notifications' && 'bg-primary text-primary-foreground',
            collapsed && 'justify-center'
          )}
        >
          <Bell className="h-5 w-5" />
          {!collapsed && (
            <>
              <span>Notifications</span>
              <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-destructive-foreground text-xs">
                3
              </span>
            </>
          )}
        </Link>
        
        <Button
          onClick={handleLogout}
          variant="ghost"
          className={cn(
            'w-full justify-start gap-3 text-sm transition-colors hover:bg-destructive hover:text-destructive-foreground',
            collapsed && 'justify-center'
          )}
        >
          <LogOut className="h-5 w-5" />
          {!collapsed && <span>Logout</span>}
        </Button>
      </div>
    </div>
  );
}
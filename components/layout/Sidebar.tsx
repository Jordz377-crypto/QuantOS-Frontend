'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  TrendingUp,
  BookOpen,
  FlaskConical,
  GitBranch,
  FileText,
  Brain,
  Database,
  Activity,
  Heart,
  Settings,
  Bot,
  Briefcase,
  Layers,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useNavStore } from '@/stores/useNavStore';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/trading', label: 'Trading', icon: TrendingUp },
  { href: '/portfolio', label: 'Portfolio', icon: Briefcase },
  { href: '/positions', label: 'Positions', icon: Layers },
  { href: '/bots', label: 'Bots', icon: Bot },
  { href: '/journal', label: 'Journal', icon: BookOpen },
  { href: '/research', label: 'Research', icon: FlaskConical },
  { href: '/strategies', label: 'Strategies', icon: GitBranch },
  { href: '/reports', label: 'Reports', icon: FileText },
  { href: '/ai', label: 'AI Workspace', icon: Brain },
  { href: '/knowledge', label: 'Knowledge', icon: Database },
  { href: '/telemetry', label: 'Telemetry', icon: Activity },
  { href: '/health', label: 'System Health', icon: Heart },
  { href: '/capabilities', label: 'Capabilities', icon: Layers },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useNavStore();

  return (
    <aside
      className={`fixed left-0 top-0 h-full bg-surface border-r border-border transition-all duration-300 z-40 ${
        sidebarCollapsed ? 'w-16' : 'w-56'
      }`}
    >
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between h-12 px-4 border-b border-border">
          {!sidebarCollapsed && (
            <span className="text-sm font-semibold text-primary">QuantOS</span>
          )}
          <button
            onClick={toggleSidebar}
            className="p-1 rounded hover:bg-surface-hover text-text-secondary hover:text-text-primary transition-colors"
          >
            {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-2 text-xs transition-colors ${
                  isActive
                    ? 'bg-primary-muted text-primary'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
                } ${sidebarCollapsed ? 'justify-center' : ''}`}
              >
                <Icon size={16} />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border p-4">
          {sidebarCollapsed ? (
            <div className="flex justify-center">
              <div className="w-2 h-2 rounded-full bg-success" />
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-success" />
              <span className="text-2xs text-text-muted uppercase">System Online</span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

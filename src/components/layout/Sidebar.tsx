'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  LineChart,
  Briefcase,
  BarChart3,
  Bot,
  FlaskConical,
  GraduationCap,
  Settings,
  ChevronLeft,
  ChevronRight,
  Coins,
  Activity,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useStore } from '@/store/useStore';
import { useTranslation } from '@/hooks/useTranslation';

const navItems = [
  { href: '/', icon: LayoutDashboard, labelKey: 'dashboard' },
  { href: '/trade', icon: LineChart, labelKey: 'trade' },
  { href: '/portfolio', icon: Briefcase, labelKey: 'portfolio' },
  { href: '/analysis', icon: BarChart3, labelKey: 'analysis' },
  { href: '/bots', icon: Bot, labelKey: 'bots' },
  { href: '/backtest', icon: FlaskConical, labelKey: 'backtest' },
  { href: '/whales', icon: Activity, labelKey: 'whales' },
  { href: '/learn', icon: GraduationCap, labelKey: 'learn' },
  { href: '/settings', icon: Settings, labelKey: 'settings' },
] as const;

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarOpen, toggleSidebar } = useStore();
  const { t } = useTranslation();

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-screen bg-[#0d1117] border-r border-[#30363d] transition-all duration-300',
        sidebarOpen ? 'w-64' : 'w-16'
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-[#30363d]">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#58a6ff]">
            <Coins className="h-5 w-5 text-white" />
          </div>
          {sidebarOpen && (
            <span className="font-semibold text-white">CryptoBot Pro</span>
          )}
        </Link>
        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-lg hover:bg-[#21262d] text-[#8b949e] hover:text-white transition-colors"
        >
          {sidebarOpen ? (
            <ChevronLeft className="h-5 w-5" />
          ) : (
            <ChevronRight className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1 p-3">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const label = t.nav[item.labelKey as keyof typeof t.nav];
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors',
                isActive
                  ? 'bg-[#58a6ff]/10 text-[#58a6ff]'
                  : 'text-[#8b949e] hover:bg-[#21262d] hover:text-white'
              )}
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              {sidebarOpen && (
                <span className="font-medium">{label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom section - Risk disclaimer */}
      {sidebarOpen && (
        <div className="absolute bottom-4 left-4 right-4">
          <div className="p-3 bg-[#f85149]/10 border border-[#f85149]/20 rounded-lg">
            <p className="text-xs text-[#f85149]/80">
              {t.disclaimer.message.slice(0, 80)}...
            </p>
          </div>
        </div>
      )}
    </aside>
  );
}

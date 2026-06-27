import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  CreditCard,
  Search,
  Calendar,
  Shield,
  BookOpen,
  Settings,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '../lib/utils';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/subscriptions', label: 'Subscriptions', icon: CreditCard },
  { to: '/candidates', label: 'Review Candidates', icon: Search },
  { to: '/calendar', label: 'Calendar', icon: Calendar },
  { to: '/proof-vault', label: 'Proof Vault', icon: Shield },
  { to: '/guides', label: 'Cancellation Guides', icon: BookOpen },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-bg-surface border-r border-border flex flex-col z-30">
      <div className="p-5 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-text-primary tracking-tight">TrialGuard</h1>
            <p className="text-xs text-text-secondary">Subscription tracker</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-accent/10 text-accent'
                  : 'text-text-secondary hover:text-text-primary hover:bg-bg-secondary'
              )
            }
          >
            <item.icon className="w-4 h-4 flex-shrink-0" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-border">
        <NavLink
          to="/settings"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-colors"
        >
          <AlertTriangle className="w-4 h-4" />
          <span>Need help?</span>
        </NavLink>
      </div>
    </aside>
  );
}

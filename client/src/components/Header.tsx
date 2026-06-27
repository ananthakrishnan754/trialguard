import { Bell, Search, ChevronDown, LogOut, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="h-16 border-b border-border bg-bg-surface flex items-center justify-between px-6">
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <Search className="w-4 h-4 text-text-secondary" />
        <input
          type="text"
          placeholder="Search subscriptions..."
          className="bg-transparent border-none outline-none text-sm text-text-primary placeholder:text-text-secondary flex-1"
        />
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2 rounded-lg hover:bg-bg-secondary transition-colors">
          <Bell className="w-4 h-4 text-text-secondary" />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-accent" />
        </button>

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-bg-secondary transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-bg-secondary flex items-center justify-center">
              <User className="w-4 h-4 text-text-secondary" />
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-sm font-medium text-text-primary leading-tight">{user?.name}</p>
              <p className="text-xs text-text-secondary">{user?.email}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-text-secondary hidden sm:block" />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-bg-surface border border-border rounded-lg shadow-sm py-1 z-50">
              <button
                onClick={() => { setShowMenu(false); navigate('/settings'); }}
                className="flex items-center gap-3 px-4 py-2.5 text-sm text-text-primary hover:bg-bg-secondary w-full text-left"
              >
                <User className="w-4 h-4" />
                Profile & Settings
              </button>
              <hr className="border-border mx-2" />
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-2.5 text-sm text-danger hover:bg-bg-secondary w-full text-left"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

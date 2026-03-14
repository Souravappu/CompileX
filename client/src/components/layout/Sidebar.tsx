import { Link, useLocation } from 'react-router-dom';
import { Home, Code, Settings, History, BookOpen, User } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Sidebar() {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/editor', label: 'Editor', icon: Code },
    { path: '/interview', label: 'Interview Practice', icon: BookOpen },
    { path: '/dashboard', label: 'Dashboard', icon: Settings },
    { path: '/history', label: 'History', icon: History },
    { path: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <aside className="w-64 bg-white/70 dark:bg-gray-900/40 backdrop-blur-md border-r border-gray-200/70 dark:border-white/10 min-h-[calc(100vh-4rem)]">
      <nav className="p-4">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`group relative flex items-center space-x-3 px-4 py-2 rounded-lg transition-colors ${
                    isActive
                      ? 'text-white bg-gradient-to-r from-primary to-fuchsia-500'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-900/5 dark:hover:bg-white/5'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active"
                      className="absolute inset-0 rounded-lg"
                      style={{ boxShadow: '0 0 0 1px rgba(255,255,255,0.06) inset' }}
                    />
                  )}
                  <motion.span whileHover={{ x: 2 }} className="relative z-[1]">
                    <Icon className="h-5 w-5" />
                  </motion.span>
                  <span className="relative z-[1]">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}


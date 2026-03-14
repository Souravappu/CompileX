import { Link, useLocation } from 'react-router-dom';
import { Code2, Moon, Sun, User, Home, BookOpen, Settings, History } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTheme } from '../../hooks/useTheme';

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/editor', label: 'Editor', icon: Code2 },
    { path: '/interview', label: 'Interview Practice', icon: BookOpen },
    { path: '/dashboard', label: 'Dashboard', icon: Settings },
    { path: '/history', label: 'History', icon: History },
  ];

  return (
    <nav className="relative border-b border-transparent bg-white/80 dark:bg-gray-900/70 backdrop-blur-md">
      <div className="absolute inset-x-0 -bottom-[1px] h-[1px] bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <motion.div
            className="flex items-center"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Link to="/" className="group flex items-center space-x-2">
              <motion.span whileHover={{ rotate: 10 }} whileTap={{ scale: 0.95 }}>
                <Code2 className="h-8 w-8 text-primary drop-shadow-sm" />
              </motion.span>
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-fuchsia-500 bg-clip-text text-transparent">
                CompileX
              </span>
            </Link>
          </motion.div>
          {/* Navigation items - moved from sidebar */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`group relative flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                    isActive
                      ? 'text-white bg-gradient-to-r from-primary to-fuchsia-500'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-900/5 dark:hover:bg-white/5'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active"
                      className="absolute inset-0 rounded-lg"
                      style={{ boxShadow: '0 0 0 1px rgba(255,255,255,0.06) inset' }}
                    />
                  )}
                  <Icon className="h-4 w-4 relative z-[1]" />
                  <span className="relative z-[1] text-sm font-medium">{item.label}</span>
                </Link>
              );
            })}
          </div>
          {/* Mobile menu button - simplified for now */}
          <div className="md:hidden flex items-center gap-2">
            <Link
              to="/dashboard"
              className="p-2 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-900/5 dark:hover:bg-white/5"
            >
              <User className="h-5 w-5" />
            </Link>
          </div>
          {/* Right side actions */}
          <div className="hidden md:flex items-center space-x-1 sm:space-x-2">
            <motion.button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-900/5 dark:hover:bg-white/5 transition-colors"
              aria-label="Toggle theme"
              whileTap={{ scale: 0.9 }}
              whileHover={{ y: -1 }}
            >
              {theme === 'dark' ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </motion.button>
            <Link
              to="/profile"
              className="group p-2 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-900/5 dark:hover:bg-white/5 transition-colors"
              title="Profile"
            >
              <User className="h-5 w-5 group-hover:scale-105 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}


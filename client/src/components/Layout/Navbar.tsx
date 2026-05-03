import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Vote, Menu, X } from 'lucide-react';
import { useAuthStore, useUIStore } from '../../store';
import { useAuth } from '../../hooks/useAuth';

const Navbar = () => {
  const { user } = useAuthStore();
  const { logout } = useAuth();
  const { sidebarOpen, toggleSidebar } = useUIStore();
  const location = useLocation();

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Learn', path: '/learn' },
    { name: 'Timeline', path: '/timeline' },
    { name: 'Ask CivicGuide', path: '/chat' },
  ];

  const isActive = (path: string) => {
    if (path === '/' && location.pathname !== '/') return false;
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="bg-civic-blue text-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <Vote className="h-8 w-8 text-ballot-gold" />
              <span className="text-xl font-bold tracking-tight">VoteIQ</span>
            </Link>
            <div className="hidden md:flex ml-10 space-x-8">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors ${
                    isActive(link.path)
                      ? 'border-ballot-gold text-white'
                      : 'border-transparent text-blue-100 hover:text-white hover:border-blue-300'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <Link to="/dashboard" className="text-sm font-medium hover:text-ballot-gold transition-colors">
                  Dashboard
                </Link>
                <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center font-bold text-sm border-2 border-white">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <button
                  onClick={logout}
                  className="text-sm font-medium text-blue-200 hover:text-white"
                >
                  Logout
                </button>
              </div>
            ) : (
              <>
                <Link to="/auth" className="text-sm font-medium text-white hover:text-ballot-gold">
                  Log in
                </Link>
                <Link
                  to="/auth"
                  className="bg-ballot-gold hover:bg-yellow-500 text-slate-900 px-4 py-2 rounded-md text-sm font-semibold transition-colors shadow-sm"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
          <div className="flex items-center md:hidden">
            <button
              onClick={toggleSidebar}
              className="text-white hover:text-blue-200 focus:outline-none"
            >
              {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {sidebarOpen && (
        <div className="md:hidden bg-blue-900 pb-3 pt-2">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              onClick={toggleSidebar}
              className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${
                isActive(link.path)
                  ? 'border-ballot-gold text-white bg-blue-800'
                  : 'border-transparent text-blue-100 hover:bg-blue-800 hover:text-white'
              }`}
            >
              {link.name}
            </Link>
          ))}
          <div className="mt-4 pt-4 border-t border-blue-800 pb-1">
            {user ? (
              <div className="pl-3 pr-4">
                <p className="text-base font-medium text-white mb-2">Hello, {user.name}</p>
                <Link
                  to="/dashboard"
                  onClick={toggleSidebar}
                  className="block py-2 text-base font-medium text-blue-100 hover:text-white"
                >
                  Dashboard
                </Link>
                <button
                  onClick={() => {
                    logout();
                    toggleSidebar();
                  }}
                  className="block w-full text-left py-2 text-base font-medium text-blue-100 hover:text-white"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="pl-3 pr-4 space-y-2">
                <Link
                  to="/auth"
                  onClick={toggleSidebar}
                  className="block w-full text-center py-2 border border-white rounded-md text-base font-medium text-white"
                >
                  Log in
                </Link>
                <Link
                  to="/auth"
                  onClick={toggleSidebar}
                  className="block w-full text-center py-2 bg-ballot-gold rounded-md text-base font-medium text-slate-900"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;

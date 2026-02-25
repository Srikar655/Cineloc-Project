import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  Film, Menu, X, Bell, User, LogOut, Settings, 
  LayoutDashboard, MapPin, ChevronDown, Search
} from 'lucide-react';
import { logoutUser } from '../../store/slices/authSlice';
import { fetchUnreadCount } from '../../store/slices/notificationSlice';
import toast from 'react-hot-toast';

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useSelector(state => state.auth);
  const { unreadCount } = useSelector(state => state.notifications);
  
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchUnreadCount());
    }
  }, [isAuthenticated, dispatch]);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsUserMenuOpen(false);
  }, [location]);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    toast.success('Logged out successfully');
    navigate('/');
  };

  const isAdmin = user?.role === 'admin';

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled ? 'bg-dark-900/95 backdrop-blur-md shadow-lg border-b border-dark-700' : 'bg-transparent'
    }`}>
      <div className="page-container">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-glow group-hover:scale-110 transition-transform">
              <Film className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold font-display">
              <span className="text-white">CINE</span>
              <span className="gradient-text">LOC</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link 
              to="/locations" 
              className={`text-sm font-medium transition-colors hover:text-primary-400 ${
                location.pathname === '/locations' ? 'text-primary-400' : 'text-gray-300'
              }`}
            >
              Browse Locations
            </Link>
            {isAdmin && (
              <Link 
                to="/admin" 
                className={`text-sm font-medium transition-colors hover:text-primary-400 ${
                  location.pathname.startsWith('/admin') ? 'text-primary-400' : 'text-gray-300'
                }`}
              >
                Admin Panel
              </Link>
            )}
          </div>

          {/* Right Side */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                {/* Notifications */}
                <Link to="/notifications" className="relative p-2 text-gray-400 hover:text-white transition-colors">
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>

                {/* User Menu */}
                <div className="relative">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-2 bg-dark-700 hover:bg-dark-600 rounded-xl px-3 py-2 transition-colors"
                  >
                    <div className="w-7 h-7 bg-primary-500 rounded-lg flex items-center justify-center text-white text-xs font-bold">
                      {user?.first_name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <span className="text-sm text-white font-medium">{user?.first_name}</span>
                    <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isUserMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-56 card py-2 animate-scale-in">
                      <div className="px-4 py-2 border-b border-dark-700">
                        <p className="text-sm font-medium text-white">{user?.full_name}</p>
                        <p className="text-xs text-gray-400">{user?.email}</p>
                      </div>
                      
                      <Link to="/dashboard" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-dark-700 transition-colors">
                        <LayoutDashboard className="w-4 h-4" />
                        Dashboard
                      </Link>
                      <Link to="/bookings" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-dark-700 transition-colors">
                        <MapPin className="w-4 h-4" />
                        My Bookings
                      </Link>
                      <Link to="/profile" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-dark-700 transition-colors">
                        <Settings className="w-4 h-4" />
                        Profile Settings
                      </Link>
                      
                      {isAdmin && (
                        <>
                          <div className="border-t border-dark-700 my-1" />
                          <Link to="/admin" className="flex items-center gap-3 px-4 py-2 text-sm text-primary-400 hover:text-primary-300 hover:bg-dark-700 transition-colors">
                            <LayoutDashboard className="w-4 h-4" />
                            Admin Panel
                          </Link>
                        </>
                      )}
                      
                      <div className="border-t border-dark-700 my-1" />
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-dark-700 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-ghost text-sm">Sign In</Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-5">Get Started</Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-gray-400 hover:text-white transition-colors"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-dark-900/98 backdrop-blur-md border-t border-dark-700 animate-slide-down">
          <div className="page-container py-4 space-y-2">
            <Link to="/locations" className="block py-3 text-gray-300 hover:text-white font-medium border-b border-dark-700">
              Browse Locations
            </Link>
            
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="block py-3 text-gray-300 hover:text-white">Dashboard</Link>
                <Link to="/bookings" className="block py-3 text-gray-300 hover:text-white">My Bookings</Link>
                <Link to="/notifications" className="flex items-center justify-between py-3 text-gray-300 hover:text-white">
                  <span>Notifications</span>
                  {unreadCount > 0 && (
                    <span className="badge-primary">{unreadCount}</span>
                  )}
                </Link>
                <Link to="/profile" className="block py-3 text-gray-300 hover:text-white">Profile</Link>
                {isAdmin && (
                  <Link to="/admin" className="block py-3 text-primary-400 hover:text-primary-300">Admin Panel</Link>
                )}
                <button
                  onClick={handleLogout}
                  className="block w-full text-left py-3 text-red-400 hover:text-red-300"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="flex gap-3 pt-2">
                <Link to="/login" className="btn-secondary flex-1 text-center text-sm">Sign In</Link>
                <Link to="/register" className="btn-primary flex-1 text-center text-sm">Get Started</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;

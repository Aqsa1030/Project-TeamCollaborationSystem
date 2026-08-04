import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  CheckSquare, 
  Bell, 
  User, 
  LogOut, 
  Menu, 
  X,
  Settings,
  Search,
  ChevronRight,
  HardDrive
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

const Layout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Projects', icon: Briefcase, path: '/projects' },
    { name: 'Tasks', icon: CheckSquare, path: '/tasks' },
    { name: 'Teams', icon: Users, path: '/teams' },
    { name: 'Files', icon: HardDrive, path: '/files' },
    { name: 'Notifications', icon: Bell, path: '/notifications' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex font-sans selection:bg-primary-100 selection:text-primary-700">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200/60 transform transition-all duration-500 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-full flex flex-col">
          <div className="p-8 flex items-center gap-4">
            <div className="w-12 h-12 bg-primary-600 rounded-[1.25rem] flex items-center justify-center text-white shadow-xl shadow-primary-200 rotate-3 hover:rotate-0 transition-transform cursor-pointer">
              <Users size={28} />
            </div>
            <div>
              <span className="text-2xl font-black text-slate-900 tracking-tighter">CollabHub</span>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active</span>
              </div>
            </div>
          </div>

          <nav className="flex-1 px-6 space-y-2 mt-4">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setIsSidebarOpen(false)}
                  className={`flex items-center justify-between px-5 py-4 rounded-2xl text-sm font-bold transition-all group ${
                    isActive 
                      ? 'bg-primary-600 text-white shadow-lg shadow-primary-200 scale-[1.02]' 
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <item.icon size={22} className={isActive ? 'text-white' : 'text-slate-400 group-hover:text-primary-500'} />
                    {item.name}
                  </div>
                  {isActive && <motion.div layoutId="active" className="w-1.5 h-1.5 bg-white rounded-full" />}
                </Link>
              );
            })}
          </nav>

          <div className="p-6 mt-auto">
            <div className="bg-slate-50 rounded-3xl p-5 border border-slate-100">
              <Link to="/profile" className="flex items-center gap-4 group">
                <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-primary-600 font-bold shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{user?.name}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">Settings</p>
                </div>
                <ChevronRight size={16} className="text-slate-300 group-hover:translate-x-1 transition-transform" />
              </Link>
              <button
                onClick={handleLogout}
                className="w-full mt-4 flex items-center justify-center gap-3 px-4 py-3.5 rounded-2xl text-xs font-black uppercase tracking-widest text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/60 px-6 py-4 sticky top-0 z-40">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4 lg:hidden">
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="p-2.5 text-slate-600 bg-slate-50 rounded-xl hover:bg-slate-100"
              >
                <Menu size={24} />
              </button>
              <span className="text-xl font-black text-slate-900 tracking-tighter">CH</span>
            </div>
            
            <div className="hidden md:flex items-center bg-slate-100/50 border border-slate-200/60 rounded-2xl px-4 py-2 w-96 group focus-within:bg-white focus-within:ring-4 focus-within:ring-primary-500/10 transition-all">
              <Search size={18} className="text-slate-400 group-focus-within:text-primary-500" />
              <input 
                type="text" 
                placeholder="Quick search anything..." 
                className="bg-transparent border-none focus:ring-0 text-sm font-medium w-full ml-3 text-slate-900 placeholder:text-slate-400"
              />
            </div>

            <div className="flex items-center gap-4">
              {/* Bell button - Navigates to Notifications */}
              <button 
                onClick={() => navigate('/notifications')}
                className="p-2.5 text-slate-500 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all relative"
              >
                <Bell size={22} />
                <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-rose-500 border-2 border-white rounded-full" />
              </button>
              
              {/* Settings button - Navigates to Profile */}
              <button 
                onClick={() => navigate('/profile')}
                className="p-2.5 text-slate-500 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all"
              >
                <Settings size={22} />
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-10 lg:p-12">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[45] lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Layout;
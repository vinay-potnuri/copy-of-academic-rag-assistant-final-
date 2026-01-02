import React from 'react';
import { UserProfile, UserRole } from '../types';
import { authService } from '../services/firebase';
import { LogOut, BookOpen, UserCircle, Shield, LayoutDashboard, MessageSquare, ChevronDown } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  user: UserProfile | null;
  currentView?: 'admin' | 'student';
  onViewChange?: (view: 'admin' | 'student') => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, user, currentView, onViewChange }) => {
  const handleLogout = () => {
    authService.logout();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-brand-100 selection:text-brand-900 relative">
      {/* Abstract Background Shapes */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-indigo-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-[-10%] left-[20%] w-[600px] h-[600px] bg-purple-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
      </div>

      <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 border-b border-white/20 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.05)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo Section */}
          <div className="flex items-center space-x-3 group cursor-pointer">
            <div className="bg-gradient-to-br from-brand-600 to-indigo-700 p-2 rounded-xl shadow-lg shadow-brand-500/20 group-hover:shadow-brand-500/40 transition-all duration-300 ring-1 ring-white/50">
              <BookOpen className="h-5 w-5 text-white" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-lg font-bold tracking-tight text-slate-900 group-hover:text-brand-600 transition-colors leading-tight">
                Academic<span className="text-brand-600">RAG</span>
              </h1>
              <span className="text-[10px] font-medium text-slate-500 tracking-wide uppercase">University Assistant</span>
            </div>
          </div>
          
          {user && (
            <div className="flex items-center gap-6">
              {/* ADMIN NAVIGATION TABS */}
              {user.role === UserRole.ADMIN && onViewChange && (
                <div className="hidden md:flex bg-slate-100/80 p-1 rounded-full border border-slate-200 backdrop-blur-sm">
                    <button
                        onClick={() => onViewChange('admin')}
                        className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                            currentView === 'admin' 
                            ? 'bg-white text-brand-700 shadow-sm ring-1 ring-black/5' 
                            : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                        }`}
                    >
                        <LayoutDashboard className="h-3.5 w-3.5" />
                        Manage Data
                    </button>
                    <button
                        onClick={() => onViewChange('student')}
                        className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                            currentView === 'student' 
                            ? 'bg-white text-brand-700 shadow-sm ring-1 ring-black/5' 
                            : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                        }`}
                    >
                        <MessageSquare className="h-3.5 w-3.5" />
                        Test Chat
                    </button>
                </div>
              )}

              {/* User Profile Section */}
              <div className="hidden md:flex items-center gap-3 pl-6 border-l border-slate-200">
                <div className="text-right hidden lg:block">
                  <p className="text-sm font-semibold text-slate-800 leading-none mb-1">{user.displayName || user.email?.split('@')[0]}</p>
                  <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider flex items-center justify-end gap-1">
                    {user.role}
                    {user.role === UserRole.ADMIN ? <Shield className="h-3 w-3 text-indigo-500" /> : <UserCircle className="h-3 w-3 text-emerald-500" />}
                  </p>
                </div>
                
                <button 
                  onClick={handleLogout}
                  className="group p-2 hover:bg-red-50 rounded-full border border-transparent hover:border-red-100 transition-all duration-200"
                  title="Sign Out"
                >
                  <LogOut className="h-5 w-5 text-slate-400 group-hover:text-red-500 transition-colors" />
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="relative z-10 flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex flex-col">
        {/* Mobile View Toggle for Admins */}
        {user?.role === UserRole.ADMIN && onViewChange && (
             <div className="md:hidden flex mb-6 bg-white p-1 rounded-xl shadow-sm border border-slate-200 sticky top-20 z-40">
                <button
                    onClick={() => onViewChange('admin')}
                    className={`flex-1 flex justify-center items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                        currentView === 'admin' 
                        ? 'bg-slate-50 text-brand-700 shadow-sm ring-1 ring-black/5' 
                        : 'text-slate-500'
                    }`}
                >
                    <LayoutDashboard className="h-4 w-4" /> Manage
                </button>
                <button
                    onClick={() => onViewChange('student')}
                    className={`flex-1 flex justify-center items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                        currentView === 'student' 
                        ? 'bg-slate-50 text-brand-700 shadow-sm ring-1 ring-black/5' 
                        : 'text-slate-500'
                    }`}
                >
                    <MessageSquare className="h-4 w-4" /> Chat
                </button>
             </div>
        )}
        {children}
      </main>
    </div>
  );
};
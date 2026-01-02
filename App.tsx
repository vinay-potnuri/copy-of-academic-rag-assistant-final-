import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Login } from './components/Login';
import { LandingPage } from './components/LandingPage';
import { AdminDashboard } from './components/AdminDashboard';
import { StudentDashboard } from './components/StudentDashboard';
import { authService } from './services/firebase';
import { UserProfile, UserRole } from './types';
import { Loader2 } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [showLanding, setShowLanding] = useState(true);
  
  // State to toggle views for Admins (defaults to 'admin' view)
  const [currentView, setCurrentView] = useState<'admin' | 'student'>('admin');

  useEffect(() => {
    const unsubscribe = authService.onAuthStateChanged((u) => {
      setUser(u);
      setLoading(false);
      
      // If a user is found (already logged in), skip the landing page
      if (u) {
        setShowLanding(false);
        if (u.role === UserRole.ADMIN) {
            setCurrentView('admin');
        } else {
            setCurrentView('student');
        }
      }
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  // 1. If User is NOT logged in and ShowLanding is true -> Show Landing Page
  if (!user && showLanding) {
    return <LandingPage onLoginClick={() => setShowLanding(false)} />;
  }

  // 2. Determine Authenticated Content
  let content;
  if (!user) {
    content = <Login />;
  } else if (user.role === UserRole.STUDENT) {
    // Students always see student dashboard
    content = <StudentDashboard />;
  } else {
    // Admins see based on toggle
    content = currentView === 'admin' ? <AdminDashboard /> : <StudentDashboard />;
  }

  // 3. Render Layout (Login or Dashboard)
  return (
    <Layout 
        user={user} 
        currentView={user?.role === UserRole.ADMIN ? currentView : undefined}
        onViewChange={user?.role === UserRole.ADMIN ? setCurrentView : undefined}
    >
      {content}
    </Layout>
  );
}
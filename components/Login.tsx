import React, { useState } from 'react';
import { authService } from '../services/firebase';
import { Lock, Mail, Key, AlertCircle, User, Book, Building, ShieldCheck, GraduationCap, WifiOff, ArrowLeft, Check } from 'lucide-react';
import { UserRole } from '../types';

type AuthMode = 'login' | 'register' | 'forgot';

export const Login: React.FC = () => {
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  
  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [department, setDepartment] = useState('');
  
  // Role Selection State
  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.STUDENT);
  const [adminCode, setAdminCode] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Helper to clear all form inputs
  const clearForm = () => {
    setEmail('');
    setPassword('');
    setFullName('');
    setStudentId('');
    setDepartment('');
    setAdminCode('');
    setError(null);
    setSuccessMsg(null);
  };

  // Switch Role and Clear Form
  const handleRoleSwitch = (role: UserRole) => {
    if (selectedRole !== role) {
      setSelectedRole(role);
      // Don't fully clear form to keep name/email if user switches back and forth
    }
  };

  const calculatePasswordStrength = (pass: string) => {
    let score = 0;
    if (!pass) return { score: 0, label: 'Enter password', color: 'bg-slate-200' };
    
    if (pass.length > 7) score++;
    if (pass.length > 10) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    if (score <= 2) return { score, label: 'Weak', color: 'bg-red-400' };
    if (score <= 4) return { score, label: 'Medium', color: 'bg-yellow-400' };
    return { score, label: 'Strong', color: 'bg-emerald-500' };
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      if (authMode === 'forgot') {
         if (!email) {
             setError("Please enter your email address.");
             setLoading(false);
             return;
         }
         await authService.sendPasswordReset(email);
         setSuccessMsg("Password reset link sent! Check your email.");
         setLoading(false);
         return;
      }

      if (authMode === 'register') {
        // Validation
        if (!fullName || !department) {
          setError("Please fill in name and department.");
          setLoading(false);
          return;
        }

        if (selectedRole === UserRole.STUDENT && !studentId) {
            setError("Student ID is required for students.");
            setLoading(false);
            return;
        }

        if (selectedRole === UserRole.ADMIN && adminCode !== 'ADMIN2024') {
            setError("Invalid Admin Access Code.");
            setLoading(false);
            return;
        }

        const strength = calculatePasswordStrength(password);
        if (strength.score < 2) {
             setError("Password is too weak.");
             setLoading(false);
             return;
        }

        // Perform Registration
        await authService.registerWithEmail(
            email, 
            password, 
            fullName, 
            selectedRole === UserRole.STUDENT ? studentId : 'ADMIN', 
            department,
            selectedRole
        );

        // Success Flow
        await authService.logout();
        setAuthMode('login');
        clearForm();
        setSuccessMsg("Account created successfully! Please sign in.");
        
      } else {
        await authService.loginWithEmail(email, password);
      }
    } catch (err: any) {
      if (err.code === 'auth/invalid-credential') setError("Invalid email or password.");
      else if (err.code === 'auth/email-already-in-use') setError("Email already registered.");
      else if (err.code === 'auth/weak-password') setError("Password should be at least 6 characters.");
      else if (err.code === 'auth/user-not-found') setError("No account found with this email.");
      else setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await authService.loginWithGoogle();
    } catch (err: any) {
      // Gracefully handle domain restrictions in preview environments
      if (err.code === 'auth/unauthorized-domain') {
        setError("unauthorized-domain"); 
      } else if (err.code === 'auth/popup-closed-by-user') {
        // User closed the popup, not an error state we need to alert loudly
        setError("Sign-in cancelled.");
      } else {
        console.error("Login failed:", err);
        setError("Google sign-in failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    try {
        await authService.loginAsDemoUser(selectedRole);
    } catch (e) {
        console.error(e);
        setError("Demo login failed.");
    } finally {
        setLoading(false);
    }
  };

  const switchMode = (mode: AuthMode) => {
    setAuthMode(mode);
    setError(null);
    setSuccessMsg(null);
    if (mode === 'login') {
        setSelectedRole(UserRole.STUDENT);
        // We keep email in 'forgot' -> 'login' flow for better UX
        if (authMode !== 'forgot') clearForm();
    }
  }

  const inputClass = "w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition-all text-slate-900 font-medium placeholder:text-slate-400 text-sm";
  const labelClass = "text-xs font-semibold text-slate-700 uppercase tracking-wide ml-1";
  
  const strengthInfo = calculatePasswordStrength(password);

  return (
    <div className="flex flex-col items-center justify-center min-h-[90vh] px-4 py-8">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl shadow-slate-200 overflow-hidden flex flex-col md:flex-row min-h-[650px] border border-white/50">
        
        {/* Left Side: Info Panel */}
        <div className="md:w-[45%] bg-slate-900 p-12 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
          
          {/* Gradients */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-600 rounded-full blur-[80px] opacity-40"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-600 rounded-full blur-[80px] opacity-40"></div>

          <div className="relative z-10">
            <div className="bg-white/10 w-14 h-14 rounded-2xl flex items-center justify-center mb-8 backdrop-blur-md border border-white/10 shadow-lg">
              <Lock className="h-7 w-7 text-brand-300" />
            </div>
            <h2 className="text-3xl font-bold mb-4 tracking-tight">Academic Portal</h2>
            <p className="text-slate-300 leading-relaxed font-medium text-base">
              Secure access to university regulations. AI-powered answers grounded in official documentation.
            </p>
          </div>
          
          <div className="relative z-10 mt-8 space-y-5">
            <div className="flex items-center space-x-3 text-sm text-slate-200 font-medium bg-white/5 p-3 rounded-xl border border-white/5 backdrop-blur-sm">
              <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.5)]"></div>
              <span>Zero-Hallucination RAG</span>
            </div>
            <div className="flex items-center space-x-3 text-sm text-slate-200 font-medium bg-white/5 p-3 rounded-xl border border-white/5 backdrop-blur-sm">
              <div className="w-2 h-2 rounded-full bg-brand-400 shadow-[0_0_10px_rgba(96,165,250,0.5)]"></div>
              <span>Real-time Document Indexing</span>
            </div>
          </div>
        </div>

        {/* Right Side: Auth Form */}
        <div className="md:w-[55%] p-8 md:p-14 bg-white flex flex-col justify-center">
          <div className="mb-8">
            <h3 className="text-3xl font-bold text-slate-900 mb-2 tracking-tight">
              {authMode === 'register' ? 'Create Account' : authMode === 'forgot' ? 'Reset Password' : 'Welcome Back'}
            </h3>
            <p className="text-slate-500 font-medium">
              {authMode === 'register' ? 'Enter your details to get started.' : authMode === 'forgot' ? 'We will send you a recovery link.' : 'Please enter your credentials to sign in.'}
            </p>
          </div>

          {error === 'unauthorized-domain' ? (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-8 mb-6 text-center animate-fade-in shadow-sm">
                <div className="bg-amber-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ring-4 ring-amber-50">
                    <WifiOff className="h-8 w-8 text-amber-600" />
                </div>
                <h4 className="text-amber-900 font-bold text-xl mb-2">Preview Mode Restricted</h4>
                <p className="text-amber-700 font-medium text-sm mb-6 leading-relaxed max-w-xs mx-auto">
                    Google Login is unavailable in this preview environment. Please continue as a Guest User.
                </p>
                <button
                    onClick={handleDemoLogin}
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-amber-600/20 flex items-center justify-center gap-2 hover:-translate-y-0.5"
                >
                    <User className="h-5 w-5" />
                    Continue as Guest
                </button>
                <button 
                    onClick={() => setError(null)}
                    className="mt-6 text-xs text-amber-700 font-bold hover:underline uppercase tracking-wide opacity-70 hover:opacity-100"
                >
                    Cancel
                </button>
            </div>
          ) : (
             <form onSubmit={handleEmailAuth} className="space-y-5">
                {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm flex items-start gap-3 font-semibold border border-red-100 animate-fade-in">
                    <AlertCircle className="h-5 w-5 flex-shrink-0" />
                    <span>{error}</span>
                </div>
                )}
                
                {successMsg && (
                <div className="bg-emerald-50 text-emerald-600 p-4 rounded-xl text-sm flex items-start gap-3 font-semibold border border-emerald-100 animate-fade-in">
                    <Check className="h-5 w-5 flex-shrink-0" />
                    <span>{successMsg}</span>
                </div>
                )}

                {authMode === 'register' && (
                <>
                    {/* Role Selection Tabs */}
                    <div className="flex p-1.5 bg-slate-50 rounded-xl mb-4 border border-slate-100">
                        <button
                            type="button"
                            onClick={() => handleRoleSwitch(UserRole.STUDENT)}
                            className={`flex-1 py-2.5 text-sm font-bold rounded-lg flex items-center justify-center gap-2 transition-all duration-200 ${
                                selectedRole === UserRole.STUDENT 
                                ? 'bg-white text-brand-700 shadow-sm ring-1 ring-black/5' 
                                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                            }`}
                        >
                            <GraduationCap className="h-4 w-4" /> Student
                        </button>
                        <button
                            type="button"
                            onClick={() => handleRoleSwitch(UserRole.ADMIN)}
                            className={`flex-1 py-2.5 text-sm font-bold rounded-lg flex items-center justify-center gap-2 transition-all duration-200 ${
                                selectedRole === UserRole.ADMIN 
                                ? 'bg-white text-brand-700 shadow-sm ring-1 ring-black/5' 
                                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                            }`}
                        >
                            <ShieldCheck className="h-4 w-4" /> Faculty
                        </button>
                    </div>

                    <div className="space-y-1.5">
                    <label className={labelClass}>Full Name</label>
                    <div className="relative">
                        <User className="absolute left-4 top-4 h-4 w-4 text-slate-400" />
                        <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className={inputClass}
                        placeholder="John Doe"
                        />
                    </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                    {selectedRole === UserRole.STUDENT && (
                        <div className="space-y-1.5">
                            <label className={labelClass}>Student ID</label>
                            <div className="relative">
                            <Book className="absolute left-4 top-4 h-4 w-4 text-slate-400" />
                            <input
                                type="text"
                                required
                                value={studentId}
                                onChange={(e) => setStudentId(e.target.value)}
                                className={inputClass}
                                placeholder="S12345"
                            />
                            </div>
                        </div>
                    )}
                    
                    <div className={`${selectedRole === UserRole.ADMIN ? 'col-span-2' : ''} space-y-1.5`}>
                        <label className={labelClass}>Department</label>
                        <div className="relative">
                        <Building className="absolute left-4 top-4 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            required
                            value={department}
                            onChange={(e) => setDepartment(e.target.value)}
                            className={inputClass}
                            placeholder="e.g. CSE"
                        />
                        </div>
                    </div>
                    </div>

                    {selectedRole === UserRole.ADMIN && (
                        <div className="space-y-1.5 bg-brand-50/50 p-4 rounded-xl border border-brand-100/50">
                            <label className="text-xs font-bold text-brand-800 uppercase tracking-wide">Admin Access Code</label>
                            <div className="relative mt-1">
                                <ShieldCheck className="absolute left-4 top-4 h-4 w-4 text-brand-400" />
                                <input
                                type="password"
                                required
                                value={adminCode}
                                onChange={(e) => setAdminCode(e.target.value)}
                                className="w-full pl-11 pr-4 py-3.5 bg-white border border-brand-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all text-brand-900 font-bold placeholder:text-brand-300 text-sm"
                                placeholder="Key: ADMIN2024"
                                />
                            </div>
                        </div>
                    )}
                </>
                )}

                <div className="space-y-1.5">
                <label className={labelClass}>Email Address</label>
                <div className="relative">
                    <Mail className="absolute left-4 top-4 h-4 w-4 text-slate-400" />
                    <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    placeholder="name@university.edu"
                    />
                </div>
                </div>

                {authMode !== 'forgot' && (
                    <div className="space-y-2">
                        <label className={labelClass}>Password</label>
                        <div className="relative">
                            <Key className="absolute left-4 top-4 h-4 w-4 text-slate-400" />
                            <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className={inputClass}
                            placeholder="••••••••"
                            minLength={6}
                            />
                        </div>

                        {authMode === 'login' && (
                             <div className="flex justify-end">
                                <button type="button" onClick={() => switchMode('forgot')} className="text-xs font-bold text-brand-600 hover:underline">
                                    Forgot Password?
                                </button>
                             </div>
                        )}

                        {authMode === 'register' && password.length > 0 && (
                            <div className="animate-fade-in mt-2 space-y-1">
                                <div className="flex gap-1 h-1">
                                    <div className={`flex-1 rounded-full transition-colors duration-300 ${strengthInfo.score >= 1 ? strengthInfo.color : 'bg-slate-200'}`}></div>
                                    <div className={`flex-1 rounded-full transition-colors duration-300 ${strengthInfo.score >= 3 ? strengthInfo.color : 'bg-slate-200'}`}></div>
                                    <div className={`flex-1 rounded-full transition-colors duration-300 ${strengthInfo.score >= 4 ? strengthInfo.color : 'bg-slate-200'}`}></div>
                                    <div className={`flex-1 rounded-full transition-colors duration-300 ${strengthInfo.score >= 5 ? strengthInfo.color : 'bg-slate-200'}`}></div>
                                </div>
                                <p className={`text-[10px] font-bold text-right ${strengthInfo.color.replace('bg-', 'text-')}`}>
                                    Strength: {strengthInfo.label}
                                </p>
                            </div>
                        )}
                    </div>
                )}

                <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-slate-200 hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed mt-4 text-sm tracking-wide"
                >
                {loading ? 'Processing...' : (authMode === 'register' ? 'Create Account' : authMode === 'forgot' ? 'Send Reset Link' : 'Sign In')}
                </button>
            </form>
          )}

          {error !== 'unauthorized-domain' && (
            <>
                {authMode !== 'forgot' && (
                    <>
                        <div className="relative my-8">
                            <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-slate-100"></div>
                            </div>
                            <div className="relative flex justify-center text-xs uppercase tracking-wide">
                            <span className="px-3 bg-white text-slate-400 font-semibold">Or continue with</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <button
                                onClick={handleGoogleLogin}
                                disabled={loading}
                                className="border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2 text-sm"
                            >
                                <svg className="h-4 w-4" viewBox="0 0 24 24">
                                <path
                                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                    fill="#4285F4"
                                />
                                <path
                                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                    fill="#34A853"
                                />
                                <path
                                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                    fill="#FBBC05"
                                />
                                <path
                                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                    fill="#EA4335"
                                />
                                </svg>
                                Google
                            </button>
                            
                            <button
                                onClick={handleDemoLogin}
                                disabled={loading}
                                className="border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2 text-sm"
                            >
                                <User className="h-4 w-4 text-slate-500" />
                                Guest Mode
                            </button>
                        </div>
                    </>
                )}

                <div className="mt-8 text-center">
                    {authMode === 'forgot' ? (
                        <button 
                            onClick={() => switchMode('login')}
                            className="text-slate-500 font-bold text-sm hover:text-slate-700 flex items-center justify-center gap-2 mx-auto transition-all"
                        >
                            <ArrowLeft className="h-4 w-4" /> Back to Login
                        </button>
                    ) : (
                        <button 
                            onClick={() => switchMode(authMode === 'register' ? 'login' : 'register')}
                            className="text-brand-600 font-bold text-sm hover:text-brand-700 hover:underline transition-all"
                        >
                            {authMode === 'register' ? "Already have an account? Sign In" : "Don't have an account? Register Now"}
                        </button>
                    )}
                </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
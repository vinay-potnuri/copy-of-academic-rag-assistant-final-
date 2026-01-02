import React from 'react';
import { BookOpen, ShieldCheck, Zap, ArrowRight, Library, GraduationCap, Globe, CheckCircle2 } from 'lucide-react';

interface LandingPageProps {
  onLoginClick: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onLoginClick }) => {
  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-blue-100 selection:text-blue-900 overflow-x-hidden">
      
      {/* Navigation */}
      <nav className="fixed w-full z-50 bg-slate-50/80 backdrop-blur-md border-b border-gray-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-slate-900 p-2 rounded-xl shadow-lg shadow-blue-900/10">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-extrabold text-slate-900 tracking-tight">
              Academic<span className="text-blue-600">RAG</span>
            </span>
          </div>
          <button 
            onClick={onLoginClick}
            className="px-6 py-2.5 text-sm font-bold text-slate-600 hover:text-blue-600 transition-colors"
          >
            Sign In
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden bg-slate-50">
        {/* Background Blobs - Adjusted for Slate Theme */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[600px] h-[600px] bg-blue-100 rounded-full blur-3xl opacity-40 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-[400px] h-[400px] bg-indigo-100 rounded-full blur-3xl opacity-40 pointer-events-none"></div>

        {/* Subtle Grid Pattern */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 text-slate-700 font-bold text-xs uppercase tracking-wide mb-8 animate-fade-in shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            System Online • v2.0
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight mb-8 leading-tight">
            The Intelligent Standard for <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-indigo-600">
              Academic Excellence
            </span>
          </h1>
          
          <p className="mt-4 max-w-2xl mx-auto text-xl text-slate-600 font-medium leading-relaxed mb-10">
            A secured, AI-driven platform for university regulations. 
            Instant answers, strictly grounded in official documentation.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button 
              onClick={onLoginClick}
              className="group px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-lg transition-all shadow-xl shadow-blue-200 hover:shadow-blue-500/30 flex items-center gap-2"
            >
              Access Portal
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button 
                onClick={onLoginClick}
                className="px-8 py-4 bg-white border border-gray-200 text-slate-700 hover:bg-gray-50 hover:border-gray-300 rounded-xl font-bold text-lg transition-all shadow-sm"
            >
              Learn More
            </button>
          </div>

          {/* Trust badges */}
          <div className="mt-12 flex items-center justify-center gap-8 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
             <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-slate-400" />
                <span className="font-bold text-slate-500">ISO 27001</span>
             </div>
             <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-slate-400" />
                <span className="font-bold text-slate-500">GDPR Compliant</span>
             </div>
          </div>
        </div>
      </div>

      {/* Features Grid - White Background for Contrast */}
      <div className="bg-white py-24 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
                <h2 className="text-3xl font-extrabold text-slate-900">Why Top Universities Choose Us</h2>
                <p className="mt-4 text-slate-500 font-medium">Built for accuracy, security, and scale.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Feature 1 */}
                <div className="bg-slate-50 p-8 rounded-2xl border border-slate-100 hover:border-blue-100 hover:shadow-lg transition-all group">
                    <div className="w-12 h-12 bg-white rounded-xl border border-slate-200 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-sm">
                        <ShieldCheck className="h-6 w-6 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">Verifiable Truth</h3>
                    <p className="text-slate-500 leading-relaxed font-medium">
                        Unlike generic chatbots, our RAG engine cites the specific PDF page and paragraph for every answer it provides.
                    </p>
                </div>

                {/* Feature 2 */}
                <div className="bg-slate-50 p-8 rounded-2xl border border-slate-100 hover:border-indigo-100 hover:shadow-lg transition-all group">
                    <div className="w-12 h-12 bg-white rounded-xl border border-slate-200 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-sm">
                        <Zap className="h-6 w-6 text-indigo-600" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">Real-time Indexing</h3>
                    <p className="text-slate-500 leading-relaxed font-medium">
                        Admins can upload new circulars instantly. The vector database updates in milliseconds to keep students informed.
                    </p>
                </div>

                {/* Feature 3 */}
                <div className="bg-slate-50 p-8 rounded-2xl border border-slate-100 hover:border-emerald-100 hover:shadow-lg transition-all group">
                    <div className="w-12 h-12 bg-white rounded-xl border border-slate-200 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-sm">
                        <Globe className="h-6 w-6 text-emerald-600" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">Enterprise Security</h3>
                    <p className="text-slate-500 leading-relaxed font-medium">
                        Role-based access control (RBAC) ensures sensitive exam data is only accessible to authorized faculty members.
                    </p>
                </div>
            </div>
        </div>
      </div>

      {/* Footer - Dark Theme */}
      <footer className="bg-slate-900 text-slate-300 py-16 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2">
                    <div className="bg-blue-600 p-1.5 rounded-lg">
                        <GraduationCap className="h-5 w-5 text-white" />
                    </div>
                    <span className="font-bold text-white text-lg">AcademicRAG</span>
                </div>
                <p className="text-slate-400 text-sm font-medium max-w-xs">
                    Empowering educational institutions with next-generation AI, grounded in truth and security.
                </p>
            </div>
            
            <div className="flex gap-8 text-sm font-bold">
                <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
                <a href="#" className="hover:text-white transition-colors">Contact Support</a>
            </div>

            <div className="text-slate-500 text-sm font-medium">
                © 2024 University AI Systems.
            </div>
        </div>
      </footer>
    </div>
  );
};
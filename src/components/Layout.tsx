import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, LayoutDashboard, PenSquare, Home as HomeIcon, User as UserIcon } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-[#137fec] rounded-lg flex items-center justify-center text-white font-bold">I</div>
              <span className="text-xl font-bold tracking-tight text-slate-900">InsightHub</span>
            </Link>

            <nav className="hidden md:flex items-center space-x-8">
              <Link to="/" className="text-sm font-medium text-slate-600 hover:text-[#137fec] transition-colors">Home</Link>
              {isAdmin && (
                <>
                  <Link to="/dashboard" className="text-sm font-medium text-slate-600 hover:text-[#137fec] transition-colors">Dashboard</Link>
                  <Link to="/editor" className="inline-flex items-center px-4 py-2 bg-[#137fec] text-white text-sm font-medium rounded-lg hover:bg-[#137fec]/90 transition-all shadow-sm">
                    <PenSquare className="w-4 h-4 mr-2" />
                    New Post
                  </Link>
                </>
              )}
              {!loading && (
                user ? (
                  <div className="flex items-center space-x-4">
                    <button onClick={handleLogout} className="text-sm font-medium text-slate-600 hover:text-red-600 transition-colors flex items-center">
                      <LogOut className="w-4 h-4 mr-1" />
                      Logout
                    </button>
                    {user.photoURL ? (
                      <img src={user.photoURL} alt="Profile" className="w-8 h-8 rounded-full border border-slate-200" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 border border-slate-200">
                        <UserIcon className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                ) : (
                  <Link to="/login" className="text-sm font-medium text-[#137fec] hover:text-[#137fec]/80 transition-colors">Sign In</Link>
                )
              )}
            </nav>

            <div className="md:hidden flex items-center">
              {/* Mobile menu button could go here */}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      <footer className="bg-white border-t border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <div className="w-6 h-6 bg-[#137fec] rounded flex items-center justify-center text-white font-bold text-xs">I</div>
              <span className="text-lg font-bold tracking-tight text-slate-900">InsightHub</span>
            </div>
            <p className="text-sm text-slate-500">© 2026 InsightHub. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;

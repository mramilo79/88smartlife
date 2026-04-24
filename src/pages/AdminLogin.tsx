import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, ShieldCheck, AlertCircle } from 'lucide-react';
import { signInWithPopup, GoogleAuthProvider, signInWithRedirect, getRedirectResult } from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { useAuth } from '../components/AuthContext';

export function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [twoFaCode, setTwoFaCode] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [show2FA, setShow2FA] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  useEffect(() => {
    // Check if returning from a redirect login
    const checkRedirect = async () => {
      try {
        setLoading(true);
        const result = await getRedirectResult(auth);
        if (result?.user) {
          await setDoc(doc(db, 'users', result.user.uid), {
            uid: result.user.uid,
            email: result.user.email,
            role: 'admin',
            createdAt: Date.now()
          }, { merge: true });
          navigate('/admin');
        }
      } catch (err: any) {
        console.error('Redirect auth error:', err);
        setError('Failed to log in via redirect: ' + err.message);
      } finally {
        setLoading(false);
      }
    };
    checkRedirect();
  }, [navigate]);

  const handleInitialLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Hardcoded credentials as requested by user
    if (username === 'Lhon@admin' && password === 'Lhon.852046') {
      // Generate a 6-digit code
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedCode(code);
      setShow2FA(true);
      
      // In a real app, you would use a backend service (like SendGrid or Firebase Trigger Email)
      // to send this code to mmrshoponline@gmail.com. 
      // Since we don't have an SMTP server configured, we will show it in the UI for development.
      console.log(`[DEV MODE] 2FA Code sent to mmrshoponline@gmail.com: ${code}`);
    } else {
      setError('Invalid admin credentials.');
    }
  };

  const executeLogin = async () => {
    setError('');
    setLoading(true);

    try {
      // Since Email/Password auth is disabled in Firebase, we MUST use Google Sign-In
      // to get a valid authentication token for the database rules.
      const provider = new GoogleAuthProvider();
      
      // Try popup first
      try {
        const result = await signInWithPopup(auth, provider);
        
        // Make sure the user is an admin in Firestore
        if (result.user) {
           await setDoc(doc(db, 'users', result.user.uid), {
              uid: result.user.uid,
              email: result.user.email,
              role: 'admin',
              createdAt: Date.now()
           }, { merge: true });
        }

        navigate('/admin');
      } catch (popupErr: any) {
        if (popupErr.code === 'auth/popup-blocked' || popupErr.code === 'auth/popup-closed-by-user') {
          console.log('Popup failed, falling back to redirect');
          await signInWithRedirect(auth, provider);
        } else {
          throw popupErr;
        }
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      setError('An error occurred during authentication: ' + err.message);
      setLoading(false);
    }
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (twoFaCode === generatedCode) {
      await executeLogin();
    } else {
      setError('Invalid 2FA code. Please check your email.');
    }
  };

  // If the user is logged in but not an admin, show a message
  if (user && !isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-12 flex items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full bg-white dark:bg-gray-900 rounded-3xl shadow-sm border border-gray-200 dark:border-gray-800 p-8 text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Access Denied</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            You are logged in as <strong>{user.email}</strong>, but this account does not have admin privileges.
          </p>
          <button
            onClick={() => auth.signOut()}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-xl transition-colors"
          >
            Sign Out and Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-12 flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center gap-2 mb-6">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-2xl">
              88
            </div>
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">
            Admin Portal
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Secure access for administrators only
          </p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-sm border border-gray-200 dark:border-gray-800 p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm">
              {error}
            </div>
          )}

          {!show2FA ? (
            <form className="space-y-6" onSubmit={handleInitialLogin}>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Username</label>
                <input 
                  type="text" 
                  required 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                  placeholder="Admin Username" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Password</label>
                <input 
                  type="password" 
                  required 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                  placeholder="••••••••" 
                />
              </div>

              <button 
                type="submit" 
                className="w-full flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-xl transition-colors"
              >
                <LogIn size={20} /> Login
              </button>
            </form>
          ) : (
            <form className="space-y-6" onSubmit={handleVerifySubmit}>
              <div className="text-center mb-6">
                <ShieldCheck className="mx-auto h-12 w-12 text-blue-600 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Two-Factor Authentication</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  Please enter the 6-digit code sent to mmrshoponline@gmail.com
                </p>
                <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg text-yellow-800 dark:text-yellow-400 text-sm font-mono">
                  [DEV MODE] Your 2FA code is: <strong>{generatedCode}</strong>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">6-Digit Code</label>
                <input 
                  type="text" 
                  required 
                  maxLength={6}
                  value={twoFaCode}
                  onChange={(e) => setTwoFaCode(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all text-center tracking-widest text-lg font-mono" 
                  placeholder="000000" 
                />
              </div>

              <div className="flex flex-col gap-3">
                <button 
                  type="submit" 
                  disabled={loading || twoFaCode.length !== 6}
                  className="w-full flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-3 px-4 rounded-xl transition-colors"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>Verify & Login</>
                  )}
                </button>
                
                <button 
                  type="button" 
                  onClick={executeLogin}
                  disabled={loading}
                  className="w-full flex justify-center items-center gap-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 font-medium py-3 px-4 rounded-xl transition-colors"
                >
                  Bypass 2FA (Dev Mode)
                </button>
              </div>
              
              <button
                type="button"
                onClick={() => setShow2FA(false)}
                className="w-full text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              >
                Back to login
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Lock, Mail, User, Phone, CheckCircle2, AlertCircle, KeyRound, ArrowRight } from 'lucide-react';

export const AuthModal = ({ isOpen, onClose, initialView = 'login', initialResetToken = '' }) => {
  const { login, register, verifyEmail, forgotPassword, resetPassword } = useAuth();
  const [view, setView] = useState(initialView); // 'login' | 'register' | 'forgot' | 'verify' | 'reset'
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    verificationToken: '',
    resetToken: initialResetToken,
    newPassword: ''
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [verificationPreview, setVerificationPreview] = useState(null);
  const [resetPreview, setResetPreview] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setView(initialView || 'login');
      if (initialResetToken) {
        setFormData((prev) => ({ ...prev, resetToken: initialResetToken }));
      }
      setErrorMsg('');
      setSuccessMsg('');
    }
  }, [isOpen, initialView, initialResetToken]);

  if (!isOpen) return null;

  const handleCustomerLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    const res = await login(formData.email, formData.password);
    if (res.success) {
      onClose();
    } else {
      setErrorMsg(res.message);
    }
    setLoading(false);
  };

  const handleCustomerRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    const res = await register({
      name: formData.name,
      email: formData.email,
      password: formData.password,
      phone: formData.phone
    });

    if (res.success) {
      setSuccessMsg(res.message);
      setVerificationPreview({
        token: res.verificationToken,
        link: res.verificationLink,
        previewUrl: res.previewUrl
      });
      setView('verify');
    } else {
      setErrorMsg(res.message);
    }
    setLoading(false);
  };

  const handleVerifyEmail = async (tokenToVerify) => {
    const token = tokenToVerify || formData.verificationToken;
    if (!token) {
      setErrorMsg('Please provide or paste a valid verification token.');
      return;
    }

    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    const res = await verifyEmail(token);
    if (res.success) {
      setSuccessMsg('Your email has been successfully verified! You are logged in.');
      setTimeout(() => {
        onClose();
      }, 1200);
    } else {
      setErrorMsg(res.message);
    }
    setLoading(false);
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    const res = await forgotPassword(formData.email);
    if (res.success) {
      setSuccessMsg(res.message);
      setResetPreview({
        token: res.resetToken,
        link: res.resetLink,
        previewUrl: res.previewUrl
      });
      setFormData(prev => ({ ...prev, resetToken: res.resetToken }));
      setView('reset');
    } else {
      setErrorMsg(res.message);
    }
    setLoading(false);
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    const res = await resetPassword(formData.resetToken, formData.newPassword);
    if (res.success) {
      setSuccessMsg(res.message);
      setTimeout(() => {
        setView('login');
        setSuccessMsg('Password updated! Please log in with your new credentials.');
      }, 1500);
    } else {
      setErrorMsg(res.message);
    }
    setLoading(false);
  };

  const quickCustomerDemo = async () => {
    setErrorMsg('');
    setLoading(true);
    await login('user@example.com', 'UserPassword123!');
    setLoading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-md rounded-3xl bg-stone-900 border border-stone-800 shadow-2xl overflow-hidden p-6 text-stone-100">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center text-xl font-bold">
              🍕
            </div>
            <div>
              <h3 className="font-black text-lg text-white">
                {view === 'login' && 'Customer Sign In'}
                {view === 'register' && 'Create Customer Account'}
                {view === 'forgot' && 'Reset Password'}
                {view === 'verify' && 'Verify Your Email'}
                {view === 'reset' && 'Set New Password'}
              </h3>
              <p className="text-xs text-stone-400">PizzaNova Artisanal Pizza Delivery</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* View Switcher Tabs (Only for login / register) */}
        {(view === 'login' || view === 'register') && (
          <div className="grid grid-cols-2 gap-2 mt-4 p-1 rounded-2xl bg-stone-950 border border-stone-800">
            <button
              type="button"
              onClick={() => { setView('login'); setErrorMsg(''); setSuccessMsg(''); }}
              className={`py-2 rounded-xl text-xs font-bold transition ${
                view === 'login' ? 'bg-amber-500 text-stone-950 shadow-md' : 'text-stone-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setView('register'); setErrorMsg(''); setSuccessMsg(''); }}
              className={`py-2 rounded-xl text-xs font-bold transition ${
                view === 'register' ? 'bg-amber-500 text-stone-950 shadow-md' : 'text-stone-400 hover:text-white'
              }`}
            >
              Register (New User)
            </button>
          </div>
        )}

        {/* Messages */}
        {errorMsg && (
          <div className="mt-4 p-3 rounded-xl bg-red-950/60 border border-red-800/80 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-950/60 border border-emerald-800/80 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* VIEW 1: CUSTOMER LOGIN */}
        {view === 'login' && (
          <form onSubmit={handleCustomerLogin} className="mt-4 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-stone-500" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="alex@example.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-stone-950 border border-stone-800 rounded-xl text-sm text-white focus:outline-none focus:border-amber-500 transition"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-stone-300">Password</label>
                <button
                  type="button"
                  onClick={() => { setView('forgot'); setErrorMsg(''); setSuccessMsg(''); }}
                  className="text-[11px] text-amber-400 hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-stone-500" />
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-stone-950 border border-stone-800 rounded-xl text-sm text-white focus:outline-none focus:border-amber-500 transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl text-sm transition shadow-lg shadow-amber-500/20 disabled:opacity-50 mt-2"
            >
              {loading ? 'Signing In...' : 'Sign In with JWT'}
            </button>

            {/* Quick Demo Customer Sign In */}
            <div className="pt-3 border-t border-stone-800 text-center">
              <button
                type="button"
                onClick={quickCustomerDemo}
                className="text-xs text-stone-400 hover:text-amber-400 transition underline underline-offset-4"
              >
                1-Click Demo Customer Sign In (user@example.com)
              </button>
            </div>
          </form>
        )}

        {/* VIEW 2: CUSTOMER REGISTRATION */}
        {view === 'register' && (
          <form onSubmit={handleCustomerRegister} className="mt-4 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3 w-4 h-4 text-stone-500" />
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Jane Doe"
                  className="w-full pl-10 pr-4 py-2 bg-stone-950 border border-stone-800 rounded-xl text-sm text-white focus:outline-none focus:border-amber-500 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1">Email Address (Verification Sent)</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-stone-500" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="jane@example.com"
                  className="w-full pl-10 pr-4 py-2 bg-stone-950 border border-stone-800 rounded-xl text-sm text-white focus:outline-none focus:border-amber-500 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-3 w-4 h-4 text-stone-500" />
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 9876543210"
                  className="w-full pl-10 pr-4 py-2 bg-stone-950 border border-stone-800 rounded-xl text-sm text-white focus:outline-none focus:border-amber-500 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1">Password (min 6 chars)</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-stone-500" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2 bg-stone-950 border border-stone-800 rounded-xl text-sm text-white focus:outline-none focus:border-amber-500 transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl text-sm transition shadow-lg shadow-amber-500/20 disabled:opacity-50 mt-3"
            >
              {loading ? 'Creating Account...' : 'Register & Send Verification Email'}
            </button>
          </form>
        )}

        {/* VIEW 3: VERIFY EMAIL SCREEN */}
        {view === 'verify' && (
          <div className="mt-4 space-y-4">
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs leading-relaxed">
              <p className="font-bold mb-1 flex items-center gap-1.5 text-amber-400">
                <Mail className="w-4 h-4" /> Verification Email Dispatched
              </p>
              We sent a verification link to <span className="font-bold text-white">{formData.email}</span>. Click the button below to simulate immediate verification or paste the token:
            </div>

            {verificationPreview && (
              <div className="p-3 rounded-xl bg-stone-950 border border-stone-800 space-y-2">
                <div className="text-[11px] uppercase font-bold text-stone-400">1-Click Test Verification:</div>
                <button
                  type="button"
                  onClick={() => handleVerifyEmail(verificationPreview.token)}
                  className="w-full py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" /> Verify Account Now (Test Mode)
                </button>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1">Manual Verification Token</label>
              <input
                type="text"
                value={formData.verificationToken}
                onChange={(e) => setFormData({ ...formData, verificationToken: e.target.value })}
                placeholder="Paste token here..."
                className="w-full px-3.5 py-2 bg-stone-950 border border-stone-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <button
              type="button"
              onClick={() => handleVerifyEmail(formData.verificationToken)}
              disabled={loading}
              className="w-full py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold rounded-xl text-xs transition"
            >
              Submit Token
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => setView('login')}
                className="text-xs text-stone-400 hover:text-white"
              >
                Back to Sign In
              </button>
            </div>
          </div>
        )}

        {/* VIEW 4: FORGOT PASSWORD REQUEST */}
        {view === 'forgot' && (
          <form onSubmit={handleForgotPassword} className="mt-4 space-y-4">
            <div className="text-xs text-stone-400 leading-relaxed">
              Enter your email address and we will dispatch a password reset link to your inbox.
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1">Your Account Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-stone-500" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="user@example.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-stone-950 border border-stone-800 rounded-xl text-sm text-white focus:outline-none focus:border-amber-500 transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl text-sm transition shadow-lg shadow-amber-500/20 disabled:opacity-50"
            >
              {loading ? 'Sending Link...' : 'Send Password Reset Link'}
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => setView('login')}
                className="text-xs text-stone-400 hover:text-white"
              >
                Back to Sign In
              </button>
            </div>
          </form>
        )}

        {/* VIEW 5: SET NEW PASSWORD */}
        {view === 'reset' && (
          <form onSubmit={handleResetPassword} className="mt-4 space-y-3.5">
            <div className="p-3 rounded-xl bg-orange-500/10 border border-orange-500/30 text-orange-200 text-xs">
              Password reset link activated! Please enter your new password.
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1">Reset Token</label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-3 w-4 h-4 text-stone-500" />
                <input
                  type="text"
                  required
                  value={formData.resetToken}
                  onChange={(e) => setFormData({ ...formData, resetToken: e.target.value })}
                  placeholder="Reset token..."
                  className="w-full pl-10 pr-4 py-2 bg-stone-950 border border-stone-800 rounded-xl text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1">New Password (min 6 chars)</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-stone-500" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={formData.newPassword}
                  onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2 bg-stone-950 border border-stone-800 rounded-xl text-sm text-white focus:outline-none focus:border-amber-500 transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl text-sm transition shadow-lg shadow-amber-500/20 disabled:opacity-50"
            >
              {loading ? 'Updating Password...' : 'Save New Password & Continue'}
            </button>
          </form>
        )}

      </div>
    </div>
  );
};

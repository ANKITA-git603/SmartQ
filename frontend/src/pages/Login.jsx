import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Layers, Mail, Lock, Eye, EyeOff, ArrowRight, CheckCircle2, ShieldCheck, AlertCircle, Smartphone, Sparkles, User, UserCheck } from 'lucide-react';

export default function Login() {
  const { login, loginUser, loginWithGoogle, loginWithFacebook, sendOtp, verifyOtp, loginDemoUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const fromRoute = location.state?.from?.pathname;

  const [authMode, setAuthMode] = useState('email'); // 'email', 'phone'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Phone OTP State
  const [phone, setPhone] = useState('+91 98765 43210');
  const [otpCode, setOtpCode] = useState('');
  const [otpStep, setOtpStep] = useState(1);

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);

  // Role Redirection Helper
  const redirectByRole = (userRole) => {
    const roleUpper = (userRole || 'CUSTOMER').toUpperCase();
    if (fromRoute && fromRoute !== '/login') {
      navigate(fromRoute);
      return;
    }
    if (roleUpper === 'ADMIN') navigate('/admin');
    else if (roleUpper === 'STAFF') navigate('/staff');
    else navigate('/customer');
  };

  // Submit Login
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!email.trim() || !password) {
      setErrorMessage('Please enter both email address and password.');
      return;
    }

    setLoading(true);

    const res = await login(email.trim(), password);
    setLoading(false);

    if (res.success) {
      redirectByRole(res.role);
    } else {
      setErrorMessage(res.message || 'Invalid email or password.');
    }
  };

  // Demo Login Quick Handler
  const handleDemoLogin = (demoRole) => {
    const user = loginDemoUser(demoRole);
    redirectByRole(user.role);
  };

  // Phone OTP Handlers
  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!phone) return;
    setLoading(true);
    const data = await sendOtp(phone);
    setLoading(false);
    if (data.success) {
      setOtpStep(2);
      setSuccessMessage(data.message || 'OTP Sent! Use dev code 123456');
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpCode) return;
    setLoading(true);
    const data = await verifyOtp(phone, otpCode);
    setLoading(false);
    if (data.success) {
      redirectByRole(data.user?.role || 'USER');
    } else {
      setErrorMessage(data.message || 'Invalid OTP code.');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-10 pb-24">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-card">
        {/* Logo & Heading */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center mx-auto shadow-sm mb-3">
            <Layers className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Welcome back to SmartQ
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Digital Queue Management & Service Booking System
          </p>
        </div>

        {/* Banners */}
        {errorMessage && (
          <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Social Login Buttons */}
        <div className="space-y-2 mb-5">
          <button
            type="button"
            onClick={async () => {
              const res = await loginWithGoogle();
              if (res.success) redirectByRole(res.user?.role);
            }}
            className="w-full py-2.5 px-4 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition flex items-center justify-center gap-3 shadow-sm"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="relative my-4 text-center">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200"></div></div>
            <span className="relative bg-white px-3 text-[11px] font-semibold text-slate-400 uppercase">Or login with</span>
          </div>
        </div>

        {/* Login Mode Tabs */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl mb-5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setAuthMode('email')}
            className={`py-2 rounded-lg transition ${
              authMode === 'email' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Email & Password
          </button>

          <button
            type="button"
            onClick={() => setAuthMode('phone')}
            className={`py-2 rounded-lg transition ${
              authMode === 'phone' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Phone OTP
          </button>
        </div>

        {/* Email & Password Form */}
        {authMode === 'email' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student.demo@smartq.local"
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-medium focus:outline-none focus:border-blue-600"
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-slate-700 font-semibold">Password</label>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-blue-600 hover:underline font-medium text-[11px]"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-medium focus:outline-none focus:border-blue-600"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Remember me</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="saas-button-primary w-full py-3 text-xs shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{loading ? 'Logging in...' : 'Login'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* Phone OTP Mode */}
        {authMode === 'phone' && (
          <div className="space-y-4 text-xs">
            {otpStep === 1 ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Mobile Phone Number</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-medium focus:outline-none focus:border-blue-600"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">Dev Code: 123456</p>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="saas-button-primary w-full py-3 text-xs shadow-md"
                >
                  Send OTP Code
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Enter 6-Digit OTP</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="123456"
                    className="w-full text-center tracking-widest text-lg py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 font-bold focus:outline-none focus:border-blue-600"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="saas-button-primary w-full py-3 text-xs shadow-md"
                >
                  Verify & Login
                </button>
              </form>
            )}
          </div>
        )}

        {/* Link to Register */}
        <div className="mt-6 pt-4 border-t border-slate-100 text-center text-xs">
          <span className="text-slate-500">Don't have an account? </span>
          <Link to="/register" className="text-blue-600 hover:underline font-semibold">
            Create account
          </Link>
        </div>

        {/* Clearly Labeled Demo Launcher Section */}
        <div className="mt-6 pt-5 border-t border-dashed border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Live Demo Account Switcher
            </span>
            <Link to="/demo" className="text-[11px] text-blue-600 font-semibold hover:underline">
              Open Demo Hub →
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleDemoLogin('CUSTOMER')}
              className="py-2 px-1 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-[11px] font-bold transition"
            >
              Demo Customer
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('STAFF')}
              className="py-2 px-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-[11px] font-bold transition"
            >
              Demo Staff
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('ADMIN')}
              className="py-2 px-1 rounded-lg bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 text-cyan-700 text-[11px] font-bold transition"
            >
              Demo Admin
            </button>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full shadow-2xl text-center">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Reset Password</h3>
            <p className="text-xs text-slate-500 mt-1">
              In Live Demo Mode, use demo credentials or reset via your registered email address.
            </p>
            <div className="mt-5">
              <button
                onClick={() => setShowForgotModal(false)}
                className="saas-button-primary w-full py-2.5 text-xs font-bold"
              >
                Back to Login
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

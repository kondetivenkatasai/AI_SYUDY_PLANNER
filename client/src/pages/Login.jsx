import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, AlertCircle, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

export default function Login({ onSwitchToRegister, onContinueAsGuest }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeField, setActiveField] = useState(null); // 'email' | 'password' | null

  const slides = [
    "Finally, all your work in one place...",
    "Track your study goals & AI schedules effortlessly...",
    "Boost your grades with smart personalized assistance..."
  ];

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login({ email, password });
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid credentials or server error.');
    } finally {
      setLoading(false);
    }
  };

  // 2D Character Eye Tracking Calculations
  const textLength = email ? email.length : 0;
  const pupilX = activeField === 'email' ? Math.min(Math.max((textLength - 8) * 0.4, -6), 6) : 0;
  const pupilY = activeField === 'email' ? 3 : activeField === 'password' ? -1 : 0;
  
  // Hand cover states
  const isHandsCovering = activeField === 'password' && !showPassword;
  const isHandsPeeking = activeField === 'password' && showPassword;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 md:p-8 bg-gradient-to-br from-[#724d57] via-[#8c5c68] to-[#52333b] relative overflow-hidden font-sans select-none">
      {/* Background Soft Glows & 2D Floating Particles */}
      <div className="absolute top-10 left-10 w-96 h-96 bg-[#a87481]/20 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-[#4a2e36]/30 rounded-full blur-3xl pointer-events-none animate-pulse" />

      {/* Main Container Card */}
      <div className="w-full max-w-4xl bg-[#f6f6f9] rounded-[32px] shadow-2xl p-3 md:p-4 border border-white/20 flex flex-col md:flex-row relative z-10 overflow-hidden min-h-[540px]">
        
        {/* Left Side - Form Section with Interactive 2D Character Header */}
        <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col justify-between">
          <div>
            {/* 2D Interactive Animated Character Header (Dribbble Idealink Style) */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-3xl md:text-4xl font-extrabold text-[#1e1e24] tracking-tight mb-1">
                  Hello Again!
                </h1>
                <p className="text-xs md:text-sm text-[#7e7e8f] font-medium">
                  Welcome back to your study planner
                </p>
              </div>

              {/* 2D Animated Mascot SVG */}
              <div className="relative w-20 h-20 flex-shrink-0 bg-gradient-to-br from-[#f0dce3] to-[#e2c7d2] rounded-2xl p-1.5 shadow-inner border border-white/60 flex items-center justify-center overflow-hidden">
                <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md overflow-visible">
                  <defs>
                    <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#8c5c68" />
                      <stop offset="100%" stopColor="#5c3842" />
                    </linearGradient>
                    <linearGradient id="earGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#b58290" />
                      <stop offset="100%" stopColor="#754753" />
                    </linearGradient>
                  </defs>

                  {/* Animated Ears */}
                  <ellipse cx="28" cy="22" rx="10" ry="16" fill="url(#earGrad)" className="transition-transform duration-300 origin-bottom" style={{ transform: activeField ? 'rotate(-6deg)' : 'rotate(0deg)' }} />
                  <ellipse cx="72" cy="22" rx="10" ry="16" fill="url(#earGrad)" className="transition-transform duration-300 origin-bottom" style={{ transform: activeField ? 'rotate(6deg)' : 'rotate(0deg)' }} />

                  {/* Main Head Body */}
                  <rect x="18" y="26" width="64" height="60" rx="30" fill="url(#bodyGrad)" />

                  {/* Cute Blushing Cheeks */}
                  <circle cx="30" cy="58" r="6" fill="#f87171" opacity="0.4" />
                  <circle cx="70" cy="58" r="6" fill="#f87171" opacity="0.4" />

                  {/* EYES CONTAINER */}
                  <g className="transition-all duration-300">
                    {/* Left Eye Socket */}
                    <circle cx="36" cy="46" r="11" fill="#ffffff" />
                    {/* Left Pupil (Tracks email input) */}
                    {!isHandsCovering && (
                      <circle
                        cx={36 + pupilX}
                        cy={46 + pupilY}
                        r={isHandsPeeking ? 3.5 : 5}
                        fill="#1e1e24"
                        className="transition-all duration-150"
                      />
                    )}
                    {/* Left Eye Reflection */}
                    {!isHandsCovering && <circle cx={34 + pupilX} cy={44 + pupilY} r="1.8" fill="#ffffff" />}

                    {/* Right Eye Socket */}
                    <circle cx="64" cy="46" r="11" fill="#ffffff" />
                    {/* Right Pupil (Tracks email input) */}
                    {!isHandsCovering && (
                      <circle
                        cx={64 + pupilX}
                        cy={46 + pupilY}
                        r={isHandsPeeking ? 3.5 : 5}
                        fill="#1e1e24"
                        className="transition-all duration-150"
                      />
                    )}
                    {/* Right Eye Reflection */}
                    {!isHandsCovering && <circle cx={62 + pupilX} cy={44 + pupilY} r="1.8" fill="#ffffff" />}
                  </g>

                  {/* Mouth - Changes shape on field focus / loading */}
                  {loading ? (
                    <circle cx="50" cy="64" r="4" fill="#ffffff" className="animate-ping" />
                  ) : activeField === 'password' ? (
                    <ellipse cx="50" cy="64" rx="4" ry="2" fill="#ffffff" />
                  ) : (
                    <path d="M 44 62 Q 50 68 56 62" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                  )}

                  {/* HANDS (2D Cover Eyes Animation on Password Input) */}
                  <g className="transition-all duration-300 ease-out" style={{
                    transformOrigin: '50px 58px',
                    transform: isHandsCovering 
                      ? 'translateY(-16px)' 
                      : isHandsPeeking 
                      ? 'translateY(-10px) scaleX(0.7)' 
                      : 'translateY(18px)'
                  }}>
                    {/* Left Hand Paws */}
                    <circle cx="34" cy="58" r="10" fill="#724551" stroke="#52303a" strokeWidth="1.5" />
                    {/* Right Hand Paws */}
                    <circle cx="66" cy="58" r="10" fill="#724551" stroke="#52303a" strokeWidth="1.5" />
                  </g>
                </svg>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center gap-3 text-rose-600 text-xs font-medium animate-bounce">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Quick Demo Credentials Pill */}
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="text-[11px] font-medium text-slate-500">Demo account:</span>
              <button
                type="button"
                onClick={() => {
                  setEmail('student@studymind.ai');
                  setPassword('password123');
                }}
                className="text-[11px] font-semibold text-[#8c5c68] hover:underline cursor-pointer bg-[#8c5c68]/10 hover:bg-[#8c5c68]/20 px-2.5 py-0.5 rounded-full transition"
              >
                Auto-fill student@studymind.ai
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 mt-4">
              <div>
                <input
                  type="email"
                  required
                  value={email}
                  onFocus={() => setActiveField('email')}
                  onBlur={() => setActiveField(null)}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full bg-white shadow-[0_4px_16px_rgba(0,0,0,0.03)] border border-slate-200/80 rounded-2xl px-5 py-3.5 text-sm text-[#1e1e24] placeholder-[#a0a0b0] focus:outline-none focus:ring-2 focus:ring-[#8c5c68]/50 focus:border-transparent transition"
                />
              </div>

              <div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onFocus={() => setActiveField('password')}
                    onBlur={() => setActiveField(null)}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="w-full bg-white shadow-[0_4px_16px_rgba(0,0,0,0.03)] border border-slate-200/80 rounded-2xl px-5 py-3.5 pr-12 text-sm text-[#1e1e24] placeholder-[#a0a0b0] focus:outline-none focus:ring-2 focus:ring-[#8c5c68]/50 focus:border-transparent transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#a0a0b0] hover:text-[#5e5f6e] transition p-1 cursor-pointer"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <button
                  type="button"
                  className="block ml-auto text-[11px] font-semibold text-[#8b8c9c] hover:text-[#5e5f6e] transition mt-1.5 cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-[#8c5c68] to-[#6d4551] hover:from-[#784d58] hover:to-[#5c3843] text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-[#8c5c68]/30 active:scale-[0.99] transition-all duration-200 text-sm flex items-center justify-center gap-2 disabled:opacity-50 mt-4 cursor-pointer"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Signing in...
                  </span>
                ) : (
                  <>
                    <span>Sign In</span>
                    <Sparkles className="w-4 h-4 opacity-80" />
                  </>
                )}
              </button>

              {/* Instant Guest / Skip Auth Bypass Button */}
              <button
                type="button"
                onClick={onContinueAsGuest || (() => login({ email: 'student@studymind.ai', password: 'password123' }))}
                className="w-full mt-2.5 py-3 rounded-2xl border-2 border-[#8c5c68]/30 hover:border-[#8c5c68] bg-white hover:bg-slate-50 text-[#6d4551] font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-xs active:scale-[0.99]"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#8c5c68]" />
                <span>⚡ Continue as Guest (Skip Authentication)</span>
              </button>
            </form>
          </div>

          <div>
            {/* Social Divider */}
            <div className="text-center text-xs text-[#a0a0b0] font-medium my-4 relative flex items-center justify-center before:flex-1 before:border-t before:border-slate-200 after:flex-1 after:border-t after:border-slate-200 before:mr-3 after:ml-3">
              Or continue with
            </div>

            {/* Social Buttons */}
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={onContinueAsGuest || (() => login({ email: 'student@studymind.ai', password: 'password123' }))}
                className="w-16 h-11 bg-white rounded-2xl border border-slate-100 shadow-[0_4px_12px_rgba(0,0,0,0.03)] hover:bg-slate-50 flex items-center justify-center transition hover:scale-105 cursor-pointer"
                title="Sign in with Google"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.9C6.2 7.3 8.9 5 12 5z" />
                  <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z" />
                  <path fill="#FBBC05" d="M5.3 14.7c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.6 7.2C.6 9.2 0 10.5 0 12s.6 2.8 1.6 4.8l3.7-2.1z" />
                  <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.3-6.7-5.3L1.6 16C3.5 19.8 7.4 23 12 23z" />
                </svg>
              </button>

              <button
                type="button"
                onClick={onContinueAsGuest || (() => login({ email: 'student@studymind.ai', password: 'password123' }))}
                className="w-16 h-11 bg-white rounded-2xl border border-slate-200/60 shadow-md hover:shadow-lg flex items-center justify-center transition hover:scale-105 cursor-pointer"
                title="Sign in with Apple"
              >
                <svg className="w-5 h-5 fill-slate-900" viewBox="0 0 24 24">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.68-.83 1.14-1.99.98-3.15-.98.04-2.18.66-2.88 1.47-.63.73-1.18 1.91-1.03 3.04 1.1.09 2.25-.53 2.93-1.36z" />
                </svg>
              </button>

              <button
                type="button"
                onClick={onContinueAsGuest || (() => login({ email: 'student@studymind.ai', password: 'password123' }))}
                className="w-16 h-11 bg-white rounded-2xl border border-slate-100 shadow-[0_4px_12px_rgba(0,0,0,0.03)] hover:bg-slate-50 flex items-center justify-center transition hover:scale-105 cursor-pointer"
                title="Sign in with Facebook"
              >
                <svg className="w-5 h-5 fill-[#1877F2]" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </button>
            </div>

            {/* Switch View Link */}
            <div className="mt-5 text-center text-xs text-[#8c8c9a]">
              Don't have an account?{' '}
              <button
                type="button"
                onClick={onSwitchToRegister}
                className="font-bold text-[#8c5c68] hover:underline cursor-pointer"
              >
                Create one now
              </button>
            </div>
          </div>
        </div>

        {/* Right Side - Idealink Style 2D Animated Artwork & Vector Scene */}
        <div className="hidden md:flex w-1/2 rounded-[24px] relative overflow-hidden bg-gradient-to-b from-[#e3d0d8] via-[#a285a4] to-[#36253c] p-8 flex-col justify-end min-h-[480px] shadow-inner select-none">
          
          {/* Animated 2D Vector Landscape & Floating Badges */}
          <div className="absolute inset-0 pointer-events-none">
            <svg
              className="w-full h-full object-cover"
              viewBox="0 0 500 600"
              preserveAspectRatio="xMidYMid slice"
            >
              <defs>
                <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#f5d6ce" />
                  <stop offset="40%" stopColor="#d5aab9" />
                  <stop offset="80%" stopColor="#825c84" />
                  <stop offset="100%" stopColor="#3d2847" />
                </linearGradient>

                <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                  <stop offset="30%" stopColor="#fff7db" stopOpacity="0.9" />
                  <stop offset="70%" stopColor="#ffd8b3" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#ffd8b3" stopOpacity="0" />
                </radialGradient>

                <linearGradient id="mountainFar" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#8f6385" />
                  <stop offset="100%" stopColor="#4f334d" />
                </linearGradient>

                <linearGradient id="mountainMid" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#674465" />
                  <stop offset="100%" stopColor="#341f33" />
                </linearGradient>

                <linearGradient id="cliffSurface" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#e8dce7" />
                  <stop offset="60%" stopColor="#baa8bb" />
                  <stop offset="100%" stopColor="#755a79" />
                </linearGradient>

                <linearGradient id="cliffWall" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#311f38" />
                  <stop offset="100%" stopColor="#1a0f1f" />
                </linearGradient>

                <pattern id="stripes" width="10" height="10" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                  <line x1="0" y1="0" x2="0" y2="10" stroke="#25162b" strokeWidth="4" />
                </pattern>
              </defs>

              {/* Sky Background */}
              <rect width="500" height="600" fill="url(#skyGrad)" />

              {/* Glowing Pulsing Sun */}
              <g className="animate-pulse duration-1000">
                <circle cx="120" cy="200" r="100" fill="url(#sunGlow)" />
                <circle cx="120" cy="200" r="42" fill="#fffef7" />
              </g>

              {/* Floating 2D Clouds */}
              <g fill="#ffffff" opacity="0.35" className="animate-pulse">
                <path d="M 60 110 Q 75 90 95 100 Q 115 85 135 100 Q 150 110 140 125 L 50 125 Z" />
                <path d="M 320 80 Q 335 65 355 75 Q 370 60 390 75 Q 405 85 395 100 L 310 100 Z" />
              </g>

              {/* Mountains & Cliff Scene */}
              <path d="M 0 380 Q 150 280 300 350 T 500 300 L 500 600 L 0 600 Z" fill="url(#mountainFar)" opacity="0.85" />
              <g transform="translate(330, 240)">
                <circle cx="25" cy="25" r="25" fill="url(#stripes)" />
                <path d="M 0 25 A 25 25 0 0 1 50 25 Z" fill="#25162b" />
              </g>

              <path d="M 120 420 Q 280 310 440 370 Q 480 385 500 400 L 500 600 L 120 600 Z" fill="url(#mountainMid)" />
              <path d="M 180 350 C 260 300 380 290 500 310 L 500 460 C 420 440 320 400 240 460 C 200 490 180 540 180 600 L 500 600 L 500 310 Z" fill="url(#cliffWall)" />
              <path d="M 180 350 C 260 300 380 290 500 310 L 500 430 C 400 410 320 380 240 450 C 210 475 190 510 180 550 Z" fill="url(#cliffSurface)" />
              <path d="M 240 450 C 320 380 400 410 500 430 L 500 470 C 410 450 330 420 250 480 Z" fill="#241429" />

              {/* Vector Trees */}
              <g stroke="#241429" strokeWidth="2.5" strokeLinecap="round" fill="none">
                <line x1="260" y1="420" x2="260" y2="470" />
                <line x1="260" y1="430" x2="250" y2="425" />
                <line x1="260" y1="440" x2="270" y2="435" />

                <line x1="290" y1="410" x2="290" y2="475" />
                <line x1="290" y1="420" x2="280" y2="415" />
                <line x1="290" y1="430" x2="302" y2="425" />

                <line x1="330" y1="425" x2="330" y2="480" />
                <line x1="330" y1="435" x2="322" y2="430" />
                <line x1="330" y1="445" x2="340" y2="440" />
              </g>
            </svg>
          </div>

          {/* Floating Glassmorphism 2D Badge */}
          <div className="absolute top-6 left-6 z-20 bg-white/20 backdrop-blur-md border border-white/30 rounded-2xl px-4 py-2 text-white flex items-center gap-2 shadow-lg animate-bounce">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-xs font-semibold tracking-wide">2D Animated Auth</span>
          </div>

          {/* Slide Text Content & Pagination Controls */}
          <div className="relative z-10">
            <p className="text-white text-base md:text-lg font-semibold tracking-wide drop-shadow-md mb-6 transition-all duration-300">
              {slides[currentSlide]}
            </p>

            {/* Pagination Controls */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handlePrevSlide}
                className="w-8 h-8 rounded-full border border-white/60 hover:border-white text-white flex items-center justify-center hover:bg-white/20 transition cursor-pointer backdrop-blur-sm"
                title="Previous slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextSlide}
                className="w-8 h-8 rounded-full border border-white/60 hover:border-white text-white flex items-center justify-center hover:bg-white/20 transition cursor-pointer backdrop-blur-sm"
                title="Next slide"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


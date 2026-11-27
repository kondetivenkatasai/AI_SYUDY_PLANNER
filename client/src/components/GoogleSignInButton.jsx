import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';

/**
 * Google / Gmail OAuth Sign-In button using Google Identity Services (GIS).
 * Verifies the returned Google ID token against `/api/auth/google` to issue a signed JWT.
 */
export default function GoogleSignInButton({ label = 'Continue with Gmail', onError, onSuccess }) {
  const { loginWithGoogle } = useAuth();
  const buttonContainerRef = useRef(null);
  const [gisReady, setGisReady] = useState(false);
  const [loading, setLoading] = useState(false);

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId) return;

    const initGis = () => {
      if (!window.google?.accounts?.id || !buttonContainerRef.current) return false;

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          if (!response?.credential) {
            onError?.('Google sign-in did not return a valid credential.');
            return;
          }
          setLoading(true);
          try {
            await loginWithGoogle(response.credential);
            onSuccess?.();
          } catch (err) {
            onError?.(err.response?.data?.error || 'Gmail authentication failed.');
          } finally {
            setLoading(false);
          }
        },
      });

      buttonContainerRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(buttonContainerRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        text: 'continue_with',
        width: 320,
      });
      setGisReady(true);
      return true;
    };

    if (!initGis()) {
      const interval = setInterval(() => {
        if (initGis()) clearInterval(interval);
      }, 300);
      return () => clearInterval(interval);
    }
  }, [clientId, loginWithGoogle, onError, onSuccess]);

  const handleFallbackClick = () => {
    if (!clientId) {
      onError?.(
        'Gmail OAuth requires VITE_GOOGLE_CLIENT_ID in client/.env (and GOOGLE_CLIENT_ID in server/.env).'
      );
      return;
    }
    if (window.google?.accounts?.id) {
      window.google.accounts.id.prompt();
    } else {
      onError?.('Google Identity Services script is still loading. Please try again.');
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {clientId && <div ref={buttonContainerRef} className={gisReady ? 'w-full flex justify-center' : 'hidden'} />}

      {(!clientId || !gisReady) && (
        <button
          type="button"
          onClick={handleFallbackClick}
          disabled={loading}
          className="w-full py-3 px-4 bg-white rounded-2xl border border-slate-200 shadow-[0_4px_12px_rgba(0,0,0,0.03)] hover:bg-slate-50 flex items-center justify-center gap-3 transition hover:scale-[1.01] active:scale-[0.99] cursor-pointer disabled:opacity-50"
          title="Sign in with Gmail"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.9C6.2 7.3 8.9 5 12 5z" />
            <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z" />
            <path fill="#FBBC05" d="M5.3 14.7c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.6 7.2C.6 9.2 0 10.5 0 12s.6 2.8 1.6 4.8l3.7-2.1z" />
            <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.3-6.7-5.3L1.6 16C3.5 19.8 7.4 23 12 23z" />
          </svg>
          <span className="text-xs font-bold text-[#1e1e24]">
            {loading ? 'Verifying Gmail...' : label}
          </span>
        </button>
      )}
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { api } from '../services/api';

export default function Auth({ initialMode = 'login', onLogin, navigate, showToast }) {
  const [mode, setMode] = useState(initialMode);
  
  // Inputs
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [bio, setBio] = useState('');
  
  const [loading, setLoading] = useState(false);

  // Sync mode with route parameters
  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const validateEmail = (emailStr) => {
    return /\S+@\S+\.\S+/.test(emailStr);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      showToast('Please fill out all required fields.', 'error');
      return;
    }

    if (!validateEmail(email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }

    if (mode === 'register') {
      if (!username.trim()) {
        showToast('Username is required.', 'error');
        return;
      }
      if (password.length < 6) {
        showToast('Password must be at least 6 characters long.', 'error');
        return;
      }
      if (password !== confirmPassword) {
        showToast('Passwords do not match.', 'error');
        return;
      }
    }

    try {
      setLoading(true);
      if (mode === 'login') {
        const data = await api.login(email.trim(), password);
        onLogin(data.token, data.user);
      } else {
        const avatarUrl = `https://api.dicebear.com/7.x/adventurer/svg?seed=${username.trim()}`;
        const data = await api.register(username.trim(), email.trim(), password, bio.trim(), avatarUrl);
        onLogin(data.token, data.user);
      }
    } catch (err) {
      console.error('Auth error:', err);
      showToast(err.message || 'Authentication failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Realtime avatar seed generator URL
  const avatarPreviewUrl = username.trim() 
    ? `https://api.dicebear.com/7.x/adventurer/svg?seed=${username.trim()}`
    : 'https://api.dicebear.com/7.x/adventurer/svg?seed=placeholder';

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '40px 20px 80px',
      animation: 'zoomIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)'
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '460px',
        borderRadius: 'var(--radius-lg)',
        padding: '40px',
        backgroundColor: 'var(--bg-secondary)',
        boxShadow: 'var(--shadow-lg)',
        position: 'relative',
        border: '1px solid var(--border-color)'
      }}>
        
        {/* Toggle Mode Buttons */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '20px',
          marginBottom: '32px',
          borderBottom: '1px solid var(--border-color)',
          paddingBottom: '12px'
        }}>
          <button
            onClick={() => setMode('login')}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.2rem',
              fontWeight: 700,
              cursor: 'pointer',
              color: mode === 'login' ? 'var(--primary)' : 'var(--text-muted)',
              borderBottom: mode === 'login' ? '3px solid var(--primary)' : '3px solid transparent',
              paddingBottom: '8px',
              transition: 'all var(--transition-fast)'
            }}
          >
            Sign In
          </button>
          <button
            onClick={() => setMode('register')}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.2rem',
              fontWeight: 700,
              cursor: 'pointer',
              color: mode === 'register' ? 'var(--primary)' : 'var(--text-muted)',
              borderBottom: mode === 'register' ? '3px solid var(--primary)' : '3px solid transparent',
              paddingBottom: '8px',
              transition: 'all var(--transition-fast)'
            }}
          >
            Create Account
          </button>
        </div>

        {/* Dynamic Avatar Preview for Registration */}
        {mode === 'register' && (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginBottom: '24px',
            animation: 'fadeIn 0.3s ease-out'
          }}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              overflow: 'hidden',
              border: '3px solid var(--primary)',
              backgroundColor: 'var(--bg-tertiary)',
              boxShadow: 'var(--shadow-sm)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <img 
                src={avatarPreviewUrl} 
                alt="Avatar Preview" 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>
              Your dynamic adventurer avatar
            </span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {/* Username (Register Only) */}
          {mode === 'register' && (
            <div className="form-group" style={{ animation: 'slideDown 0.3s ease-out' }}>
              <label className="form-label">Username</label>
              <input
                type="text"
                placeholder="e.g. JohnDoe"
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/\s+/g, ''))}
                className="form-input"
                required={mode === 'register'}
                maxLength={20}
              />
            </div>
          )}

          {/* Email */}
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
              required
            />
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
              required
            />
          </div>

          {/* Confirm Password (Register Only) */}
          {mode === 'register' && (
            <div className="form-group" style={{ animation: 'slideDown 0.3s ease-out' }}>
              <label className="form-label">Confirm Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="form-input"
                required={mode === 'register'}
              />
            </div>
          )}

          {/* Bio (Register Only) */}
          {mode === 'register' && (
            <div className="form-group" style={{ animation: 'slideDown 0.3s ease-out' }}>
              <label className="form-label">Short Bio (Optional)</label>
              <textarea
                placeholder="Write a line about yourself..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="form-input"
                maxLength={120}
                style={{ minHeight: '60px', resize: 'none' }}
              />
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', height: '48px', fontSize: '1rem', marginTop: '10px' }}
          >
            {loading ? 'Authenticating...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>

      <style>{`
        @keyframes zoomIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

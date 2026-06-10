import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import PostDetail from './pages/PostDetail';
import CreateEditPost from './pages/CreateEditPost';
import Auth from './pages/Auth';
import { api } from './services/api';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [route, setRoute] = useState({ page: 'home', params: {} });
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [toast, setToast] = useState(null);

  // Apply theme to html body
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Load user profile on startup if token exists
  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const data = await api.getMe();
        setUser(data.user);
      } catch (err) {
        console.error('Error auto-logging in user:', err);
        localStorage.removeItem('token');
        setUser(null);
        showToast('Session expired. Please log in again.', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const navigate = (page, params = {}) => {
    setRoute({ page, params });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = (token, userData) => {
    localStorage.setItem('token', token);
    setUser(userData);
    navigate('home');
    showToast(`Welcome back, ${userData.username}!`);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    navigate('home');
    showToast('Logged out successfully.');
  };

  // Render correct page view
  const renderPage = () => {
    if (loading) {
      return (
        <div style={{
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '70vh', 
          fontSize: '1.2rem',
          color: 'var(--text-muted)'
        }}>
          <div className="spinner">Loading Platform...</div>
        </div>
      );
    }

    switch (route.page) {
      case 'home':
        return <Home navigate={navigate} user={user} showToast={showToast} />;
      case 'post-detail':
        return <PostDetail postId={route.params.id} navigate={navigate} user={user} showToast={showToast} />;
      case 'create-post':
        return <CreateEditPost navigate={navigate} user={user} showToast={showToast} />;
      case 'edit-post':
        return <CreateEditPost postId={route.params.id} navigate={navigate} user={user} showToast={showToast} />;
      case 'auth':
        return <Auth initialMode={route.params.mode || 'login'} onLogin={handleLogin} navigate={navigate} showToast={showToast} />;
      default:
        return <Home navigate={navigate} user={user} showToast={showToast} />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar 
        user={user} 
        theme={theme} 
        toggleTheme={toggleTheme} 
        navigate={navigate} 
        onLogout={handleLogout} 
      />
      
      <main style={{ flex: 1, paddingBottom: '60px' }}>
        {renderPage()}
      </main>

      {/* Footer */}
      <footer style={{ 
        borderTop: '1px solid var(--border-color)', 
        padding: '30px 0', 
        backgroundColor: 'var(--bg-secondary)', 
        color: 'var(--text-muted)',
        textAlign: 'center',
        fontSize: '0.9rem'
      }}>
        <div className="container">
          <p>© 2026 Blogify. Designed for neatness, built with premium aesthetics.</p>
        </div>
      </footer>

      {/* Global Glassmorphic Toast Notification */}
      {toast && (
        <div className={`toast-notification glass-panel ${toast.type === 'error' ? 'toast-error' : 'toast-success'}`}
          style={{
            position: 'fixed',
            bottom: '30px',
            right: '30px',
            padding: '16px 24px',
            borderRadius: 'var(--radius-md)',
            color: 'var(--text-primary)',
            boxShadow: 'var(--shadow-lg)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            animation: 'slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
            borderLeft: `5px solid ${toast.type === 'error' ? 'var(--danger)' : 'var(--success)'}`
          }}
        >
          <span>{toast.message}</span>
        </div>
      )}

      {/* Global CSS for spinner and toast entry */}
      <style>{`
        .spinner {
          position: relative;
          font-weight: 500;
          letter-spacing: 0.05em;
        }
        .spinner::after {
          content: '';
          display: block;
          width: 30px;
          height: 30px;
          margin: 15px auto 0;
          border-radius: 50%;
          border: 3px solid var(--border-color);
          border-top-color: var(--primary);
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes slideIn {
          from {
            transform: translateY(100px) scale(0.9);
            opacity: 0;
          }
          to {
            transform: translateY(0) scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}

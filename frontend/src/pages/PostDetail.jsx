import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import CommentSection from '../components/CommentSection';

export default function PostDetail({ postId, navigate, user, showToast }) {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        const data = await api.getPost(postId);
        setPost(data.post);
      } catch (err) {
        console.error('Error fetching post:', err);
        setError(err.message || 'Post not found.');
        showToast(err.message || 'Error loading post.', 'error');
      } finally {
        setLoading(false);
      }
    };
    if (postId) {
      fetchPost();
    }
  }, [postId]);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this blog post? This action cannot be undone.')) return;
    try {
      await api.deletePost(postId);
      showToast('Post deleted successfully.');
      navigate('home');
    } catch (err) {
      console.error('Error deleting post:', err);
      showToast(err.message || 'Failed to delete post.', 'error');
    }
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (e) {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
        <div className="spinner">Reading post details...</div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '100px 20px' }}>
        <h2 style={{ fontSize: '2rem', color: 'var(--danger)', marginBottom: '16px' }}>Error loading article</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{error || 'The requested post could not be retrieved.'}</p>
        <button onClick={() => navigate('home')} className="btn btn-primary">
          Back to Home
        </button>
      </div>
    );
  }

  const isAuthor = user && post.author?.id === user.id;

  return (
    <div className="container" style={{ maxWidth: '800px', animation: 'fadeIn 0.4s ease-out' }}>
      {/* Back button */}
      <button 
        onClick={() => navigate('home')} 
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--text-muted)',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          fontWeight: 500,
          cursor: 'pointer',
          marginBottom: '24px',
          transition: 'color var(--transition-fast)'
        }}
        onMouseEnter={(e) => e.target.style.color = 'var(--primary)'}
        onMouseLeave={(e) => e.target.style.color = 'var(--text-muted)'}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
        </svg>
        Back to articles
      </button>

      {/* Article Header */}
      <header style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <span className="badge">{post.category || 'General'}</span>
        </div>

        <h1 style={{
          fontSize: '2.8rem',
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          color: 'var(--text-primary)',
          lineHeight: '1.2',
          letterSpacing: '-0.02em',
          marginBottom: '24px'
        }}>
          {post.title}
        </h1>

        {/* Author details & metadata */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
          borderBottom: '1px solid var(--border-color)',
          paddingBottom: '24px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <img 
              src={post.author?.avatar} 
              alt={post.author?.username} 
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '50%',
                backgroundColor: 'var(--bg-tertiary)',
                border: '2px solid var(--primary)'
              }}
            />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '1rem' }}>
                {post.author?.username || 'Author'}
              </span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Published on {formatDate(post.created_at)}
              </span>
            </div>
          </div>

          {/* Edit / Delete Options */}
          {isAuthor && (
            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                onClick={() => navigate('edit-post', { id: post.id })} 
                className="btn btn-secondary"
                style={{ padding: '8px 16px', fontSize: '0.85rem' }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}>
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                </svg>
                Edit
              </button>
              <button 
                onClick={handleDelete} 
                className="btn btn-danger"
                style={{ padding: '8px 16px', fontSize: '0.85rem' }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}>
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
                Delete
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Cover Image Banner */}
      <div style={{
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        boxShadow: 'var(--shadow-md)',
        marginBottom: '40px',
        backgroundColor: 'var(--bg-tertiary)'
      }}>
        <img 
          src={post.cover_image} 
          alt={post.title} 
          style={{
            width: '100%',
            maxHeight: '450px',
            objectFit: 'cover',
            display: 'block'
          }}
        />
      </div>

      {/* Post Content */}
      <article style={{
        fontSize: '1.1rem',
        lineHeight: '1.8',
        color: 'var(--text-secondary)',
        marginBottom: '60px'
      }}>
        {post.content.split('\n\n').map((paragraph, idx) => (
          <p key={idx} style={{ marginBottom: '20px', whiteSpace: 'pre-wrap' }}>
            {paragraph}
          </p>
        ))}
      </article>

      {/* Render Comment Section */}
      <CommentSection 
        postId={post.id} 
        postAuthorId={post.author?.id} 
        user={user} 
        showToast={showToast} 
      />

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

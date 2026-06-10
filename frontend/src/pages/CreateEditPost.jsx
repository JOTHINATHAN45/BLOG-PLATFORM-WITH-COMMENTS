import React, { useState, useEffect } from 'react';
import { api } from '../services/api';

export default function CreateEditPost({ postId, navigate, user, showToast }) {
  const isEditMode = !!postId;
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [coverImage, setCoverImage] = useState('');
  const [excerpt, setExcerpt] = useState('');
  
  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      showToast('You must be logged in to access this editor.', 'error');
      navigate('auth', { mode: 'login' });
    }
  }, [user]);

  // Load post details if in edit mode
  useEffect(() => {
    const fetchPostDetails = async () => {
      try {
        const data = await api.getPost(postId);
        const p = data.post;
        
        // Ownership check
        if (p.author?.id !== user?.id) {
          showToast('Access denied. You do not own this post.', 'error');
          navigate('home');
          return;
        }
        
        setTitle(p.title);
        setContent(p.content);
        setCategory(p.category || 'General');
        setCoverImage(p.cover_image || '');
        setExcerpt(p.excerpt || '');
      } catch (err) {
        console.error('Error loading post details:', err);
        showToast('Failed to load post details.', 'error');
        navigate('home');
      } finally {
        setLoading(false);
      }
    };

    if (isEditMode && user) {
      fetchPostDetails();
    }
  }, [postId, isEditMode, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      showToast('Title and content are required.', 'error');
      return;
    }

    const postPayload = {
      title: title.trim(),
      content: content.trim(),
      category,
      cover_image: coverImage.trim(),
      excerpt: excerpt.trim()
    };

    try {
      setSubmitting(true);
      if (isEditMode) {
        await api.updatePost(postId, postPayload);
        showToast('Post updated successfully.');
        navigate('post-detail', { id: postId });
      } else {
        const result = await api.createPost(postPayload);
        showToast('Post published successfully.');
        navigate('post-detail', { id: result.post.id });
      }
    } catch (err) {
      console.error('Error saving post:', err);
      showToast(err.message || 'Error saving your post.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
        <div className="spinner">Fetching article editor...</div>
      </div>
    );
  }

  const categories = ['General', 'Technology', 'Design', 'Lifestyle', 'Travel'];

  return (
    <div className="container" style={{ maxWidth: '800px', animation: 'fadeIn 0.4s ease-out' }}>
      
      {/* Editor Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '32px',
        borderBottom: '1px solid var(--border-color)',
        paddingBottom: '20px'
      }}>
        <h1 style={{ fontSize: '2rem', color: 'var(--text-primary)' }}>
          {isEditMode ? 'Edit Article' : 'Draft New Article'}
        </h1>
        
        {/* Toggle between Edit/Preview */}
        <button
          type="button"
          onClick={() => setPreviewMode(!previewMode)}
          className="btn btn-secondary"
          style={{ padding: '8px 16px', fontSize: '0.85rem' }}
        >
          {previewMode ? (
            <>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
              Return to Editor
            </>
          ) : (
            <>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              Live Preview
            </>
          )}
        </button>
      </div>

      {previewMode ? (
        /* Preview Screen */
        <div style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '30px', backgroundColor: 'var(--bg-secondary)', marginBottom: '30px' }}>
          <span className="badge" style={{ marginBottom: '16px' }}>{category}</span>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '16px', color: 'var(--text-primary)' }}>
            {title || 'Untitled Post'}
          </h1>
          
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '24px' }}>
            By {user?.username} • Real-time preview mode
          </div>
          
          {coverImage ? (
            <img 
              src={coverImage} 
              alt={title} 
              style={{ width: '100%', maxHeight: '380px', objectFit: 'cover', borderRadius: 'var(--radius-md)', marginBottom: '30px' }} 
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          ) : (
            <div style={{ 
              width: '100%', 
              height: '200px', 
              backgroundColor: 'var(--bg-tertiary)', 
              borderRadius: 'var(--radius-md)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: 'var(--text-muted)',
              marginBottom: '30px',
              border: '1px dashed var(--border-color)'
            }}>
              Auto-generated Random cover image will be set on publish
            </div>
          )}

          <div style={{ fontSize: '1.05rem', lineHeight: '1.8', color: 'var(--text-secondary)' }}>
            {content ? content.split('\n\n').map((p, idx) => (
              <p key={idx} style={{ marginBottom: '16px', whiteSpace: 'pre-wrap' }}>{p}</p>
            )) : <p style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>No content written yet.</p>}
          </div>
        </div>
      ) : (
        /* Edit Form */
        <form onSubmit={handleSubmit}>
          {/* Title */}
          <div className="form-group">
            <label className="form-label">Title</label>
            <input
              type="text"
              placeholder="e.g. Master React in 2026: A complete styling guide"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="form-input"
              required
              maxLength={120}
              style={{ fontSize: '1.1rem', fontWeight: 500 }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            {/* Category selection */}
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="form-input"
                style={{ height: '48px', cursor: 'pointer' }}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Excerpt optional */}
            <div className="form-group">
              <label className="form-label">Excerpt (Optional)</label>
              <input
                type="text"
                placeholder="Brief summary shown on grids..."
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className="form-input"
                maxLength={200}
              />
            </div>
          </div>

          {/* Cover image URL */}
          <div className="form-group">
            <label className="form-label">Cover Image URL (Optional)</label>
            <input
              type="url"
              placeholder="https://images.unsplash.com/... or leave blank for a random seed image"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              className="form-input"
            />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
              Tip: Leaving this field empty will auto-assign a professional design stock image matching your title.
            </span>
          </div>

          {/* Post Content */}
          <div className="form-group">
            <label className="form-label">Post Content</label>
            <textarea
              placeholder="Start sharing your thoughts here... Use double enters for paragraphs."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="form-input"
              required
              style={{ minHeight: '300px', fontSize: '1rem', lineHeight: '1.6' }}
            />
          </div>

          {/* Submit Actions */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            borderTop: '1px solid var(--border-color)',
            paddingTop: '24px',
            marginTop: '20px'
          }}>
            <button
              type="button"
              onClick={() => isEditMode ? navigate('post-detail', { id: postId }) : navigate('home')}
              className="btn btn-secondary"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Publishing...' : isEditMode ? 'Update Post' : 'Publish Post'}
            </button>
          </div>
        </form>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

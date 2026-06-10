import React, { useState, useEffect } from 'react';
import { api } from '../services/api';

export default function CommentSection({ postId, postAuthorId, user, showToast }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch comments
  const fetchComments = async () => {
    try {
      setLoading(true);
      const data = await api.getComments(postId);
      setComments(data.comments || []);
    } catch (err) {
      console.error('Error fetching comments:', err);
      showToast('Could not load comments.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (postId) {
      fetchComments();
    }
  }, [postId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      setSubmitting(true);
      const data = await api.createComment(postId, newComment.trim());
      setComments((prev) => [...prev, data.comment]);
      setNewComment('');
      showToast('Comment posted.');
    } catch (err) {
      console.error('Error posting comment:', err);
      showToast(err.message || 'Could not post comment.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;

    try {
      await api.deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      showToast('Comment deleted.');
    } catch (err) {
      console.error('Error deleting comment:', err);
      showToast(err.message || 'Could not delete comment.', 'error');
    }
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return dateString;
    }
  };

  return (
    <div style={{ marginTop: '40px', borderTop: '1px solid var(--border-color)', paddingTop: '40px' }}>
      <h3 style={{ fontSize: '1.4rem', marginBottom: '24px', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        Discussion ({comments.length})
      </h3>

      {/* Comment Input */}
      {user ? (
        <form onSubmit={handleSubmit} style={{ marginBottom: '32px' }}>
          <div className="form-group" style={{ position: 'relative' }}>
            <textarea
              className="form-input"
              placeholder="Join the discussion... write your thoughts respectfully."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              disabled={submitting}
              style={{
                minHeight: '100px',
                paddingRight: '120px',
                borderColor: 'var(--border-color)',
                backgroundColor: 'var(--bg-secondary)'
              }}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || !newComment.trim()}
              style={{
                position: 'absolute',
                bottom: '12px',
                right: '12px',
                padding: '8px 18px',
                fontSize: '0.85rem'
              }}
            >
              {submitting ? 'Posting...' : 'Comment'}
            </button>
          </div>
        </form>
      ) : (
        <div className="glass-panel" style={{
          padding: '24px',
          borderRadius: 'var(--radius-lg)',
          textAlign: 'center',
          marginBottom: '32px',
          backgroundColor: 'var(--bg-secondary)',
          border: '1px dashed var(--border-color)'
        }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '16px', fontSize: '0.95rem' }}>
            You need to be logged in to leave a comment.
          </p>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              window.navigate && window.navigate('auth', { mode: 'login' });
            }}
            className="btn btn-primary"
            style={{ padding: '8px 20px', fontSize: '0.85rem' }}
          >
            Login to Comment
          </a>
        </div>
      )}

      {/* Comments List */}
      {loading ? (
        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '20px 0' }}>
          Loading comments...
        </div>
      ) : comments.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', textAlign: 'center', padding: '30px 0', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-md)' }}>
          No comments yet. Be the first to share your thoughts!
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {comments.map((comment) => {
            const isCommentOwner = user && comment.author?.id === user.id;
            const isPostOwner = user && postAuthorId === user.id;
            const canDelete = isCommentOwner || isPostOwner;

            return (
              <div 
                key={comment.id} 
                className="glass-panel"
                style={{
                  padding: '20px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-secondary)',
                  display: 'flex',
                  gap: '16px',
                  position: 'relative'
                }}
              >
                {/* Commenter Avatar */}
                <img 
                  src={comment.author?.avatar} 
                  alt={comment.author?.username}
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--bg-tertiary)',
                    border: '1px solid var(--border-color)',
                    flexShrink: 0
                  }}
                />

                {/* Comment Content */}
                <div style={{ flexGrow: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                      {comment.author?.username}
                    </span>
                    {postAuthorId === comment.author?.id && (
                      <span className="badge" style={{ fontSize: '0.65rem', padding: '2px 6px', verticalAlign: 'middle' }}>
                        Author
                      </span>
                    )}
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {formatDate(comment.created_at)}
                    </span>
                  </div>

                  <p style={{ 
                    color: 'var(--text-secondary)', 
                    fontSize: '0.95rem', 
                    lineHeight: '1.5',
                    whiteSpace: 'pre-wrap'
                  }}>
                    {comment.content}
                  </p>
                </div>

                {/* Delete button */}
                {canDelete && (
                  <button
                    onClick={() => handleDelete(comment.id)}
                    className="btn-icon"
                    title="Delete comment"
                    style={{
                      position: 'absolute',
                      top: '16px',
                      right: '16px',
                      color: 'var(--danger)',
                      opacity: 0.7,
                      padding: '4px'
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      <line x1="10" y1="11" x2="10" y2="17" />
                      <line x1="14" y1="11" x2="14" y2="17" />
                    </svg>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

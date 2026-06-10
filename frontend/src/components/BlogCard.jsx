import React from 'react';

export default function BlogCard({ post, onClick }) {
  // Format readable date
  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (e) {
      return dateString;
    }
  };

  // Helper to determine reading time based on content length
  const getReadingTime = (text) => {
    const wordsPerMinute = 200;
    const words = text ? text.split(/\s+/).length : 0;
    const minutes = Math.ceil(words / wordsPerMinute);
    return `${minutes} min read`;
  };

  // Category specific styles
  const getCategoryColor = (cat) => {
    const c = cat ? cat.toLowerCase() : 'general';
    if (c === 'technology' || c === 'tech') return { bg: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)' };
    if (c === 'design' || c === 'art') return { bg: 'rgba(236, 72, 153, 0.1)', color: 'var(--accent)' };
    if (c === 'lifestyle' || c === 'wellness') return { bg: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' };
    if (c === 'travel' || c === 'adventure') return { bg: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' };
    return { bg: 'var(--primary-light)', color: 'var(--primary)' };
  };

  const catStyle = getCategoryColor(post.category);

  return (
    <article 
      onClick={onClick}
      className="glass-card" 
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        cursor: 'pointer',
        overflow: 'hidden',
        position: 'relative'
      }}
    >
      {/* Cover Image Container */}
      <div style={{
        position: 'relative',
        width: '100%',
        paddingBottom: '56.25%', // 16:9 Aspect Ratio
        overflow: 'hidden',
        backgroundColor: 'var(--bg-tertiary)'
      }}>
        <img 
          src={post.cover_image} 
          alt={post.title}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform var(--transition-slow)'
          }}
          className="blog-card-img"
        />
        {/* Category Overlay */}
        <span 
          style={{
            position: 'absolute',
            top: '16px',
            left: '16px',
            backgroundColor: catStyle.bg,
            color: catStyle.color,
            padding: '4px 12px',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.75rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            backdropFilter: 'blur(8px)',
            border: `1px solid ${catStyle.color}22`
          }}
        >
          {post.category || 'General'}
        </span>
      </div>

      {/* Post Text Metadata */}
      <div style={{
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        flexGrow: 1
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          color: 'var(--text-muted)',
          fontSize: '0.8rem',
          fontWeight: 500,
          marginBottom: '10px'
        }}>
          <span>{formatDate(post.created_at)}</span>
          <span>•</span>
          <span>{getReadingTime(post.content)}</span>
        </div>

        <h3 style={{
          fontSize: '1.25rem',
          color: 'var(--text-primary)',
          marginBottom: '10px',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          lineHeight: '1.3'
        }}>
          {post.title}
        </h3>

        <p style={{
          color: 'var(--text-secondary)',
          fontSize: '0.9rem',
          lineHeight: '1.5',
          marginBottom: '20px',
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          flexGrow: 1
        }}>
          {post.excerpt}
        </p>

        {/* Author Footer Info */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          borderTop: '1px solid var(--border-color)',
          paddingTop: '16px',
          marginTop: 'auto'
        }}>
          <img 
            src={post.author?.avatar} 
            alt={post.author?.username} 
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: 'var(--bg-tertiary)',
              border: '1px solid var(--border-color)'
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              {post.author?.username || 'Author'}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Creator
            </span>
          </div>
        </div>
      </div>

      {/* Global CSS for the Hover Card Image Scaling */}
      <style>{`
        .glass-card:hover .blog-card-img {
          transform: scale(1.05);
        }
      `}</style>
    </article>
  );
}

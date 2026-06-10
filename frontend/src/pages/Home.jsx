import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import BlogCard from '../components/BlogCard';

export default function Home({ navigate, user, showToast }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  // Debounced search trigger
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        const data = await api.getPosts(search, category);
        setPosts(data.posts || []);
      } catch (err) {
        console.error('Error fetching posts:', err);
        showToast('Failed to load posts.', 'error');
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(() => {
      fetchPosts();
    }, 300); // Debounce search

    return () => clearTimeout(timer);
  }, [search, category]);

  const categories = ['all', 'technology', 'design', 'lifestyle', 'travel', 'general'];

  return (
    <div className="container" style={{ animation: 'fadeIn 0.5s ease-out' }}>
      {/* Hero Section */}
      <section style={{
        textAlign: 'center',
        padding: '60px 20px 80px',
        borderRadius: 'var(--radius-xl)',
        background: 'linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%)',
        border: '1px solid var(--border-color)',
        marginBottom: '60px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Aesthetic background glow spheres */}
        <div style={{
          position: 'absolute',
          top: '-10%',
          left: '-10%',
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, var(--primary-light) 0%, transparent 70%)',
          filter: 'blur(50px)',
          zIndex: 1
        }}></div>
        <div style={{
          position: 'absolute',
          bottom: '-10%',
          right: '-10%',
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, var(--accent-light) 0%, transparent 70%)',
          filter: 'blur(50px)',
          zIndex: 1
        }}></div>

        <div style={{ position: 'relative', zIndex: 2 }}>
          <span className="badge" style={{ marginBottom: '16px' }}>The voice of creators</span>
          <h1 style={{
            fontSize: '3.2rem',
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            marginBottom: '16px',
            lineHeight: '1.15',
            letterSpacing: '-0.03em',
            background: 'linear-gradient(135deg, var(--text-primary) 30%, var(--primary) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Insights, Stories & Ideas.
          </h1>
          <p style={{
            color: 'var(--text-secondary)',
            fontSize: '1.2rem',
            maxWidth: '600px',
            margin: '0 auto 40px',
            fontWeight: 400
          }}>
            A clean, responsive platform to write your mind, explore beautiful thoughts, and comment on ideas that matter.
          </p>

          {/* Search bar inside hero */}
          <div style={{
            maxWidth: '500px',
            margin: '0 auto',
            position: 'relative'
          }}>
            <input 
              type="text" 
              placeholder="Search posts by title or keywords..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input"
              style={{
                paddingLeft: '48px',
                borderRadius: 'var(--radius-full)',
                boxShadow: 'var(--shadow-md)',
                height: '54px',
                fontSize: '1rem',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-secondary)'
              }}
            />
            <svg 
              width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
              style={{
                position: 'absolute',
                top: '50%',
                left: '18px',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)'
              }}
            >
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
        </div>
      </section>

      {/* Categories Toolbar */}
      <section style={{ marginBottom: '40px' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '12px',
          flexWrap: 'wrap'
        }}>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className="btn"
              style={{
                borderRadius: 'var(--radius-full)',
                padding: '8px 20px',
                fontSize: '0.85rem',
                textTransform: 'capitalize',
                backgroundColor: category === cat ? 'var(--primary)' : 'var(--bg-secondary)',
                color: category === cat ? 'white' : 'var(--text-secondary)',
                border: `1px solid ${category === cat ? 'var(--primary)' : 'var(--border-color)'}`,
                boxShadow: category === cat ? '0 4px 10px rgba(99, 102, 241, 0.3)' : 'none'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Blogs Grid */}
      <section>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
            <div className="spinner">Loading blogs...</div>
          </div>
        ) : posts.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '60px 20px',
            border: '2px dashed var(--border-color)',
            borderRadius: 'var(--radius-lg)',
            backgroundColor: 'var(--bg-secondary)'
          }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '16px' }}>
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>No blog posts found</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '0.95rem' }}>
              {search || category !== 'all' 
                ? 'Try broadening your search keywords or choosing another category capsule.' 
                : 'There are no publications yet on the platform.'
              }
            </p>
            {user ? (
              <button onClick={() => navigate('create-post')} className="btn btn-primary">
                Write the First Post
              </button>
            ) : (
              <button onClick={() => navigate('auth', { mode: 'login' })} className="btn btn-primary">
                Login to Post
              </button>
            )}
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '30px'
          }}>
            {posts.map((post) => (
              <BlogCard 
                key={post.id} 
                post={post} 
                onClick={() => navigate('post-detail', { id: post.id })} 
              />
            ))}
          </div>
        )}
      </section>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

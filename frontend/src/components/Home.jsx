import React, { useState, useEffect } from 'react';
import { postsAPI } from '../utils/authAPI';
import './Home.css';

const Home = ({ user, token, getToken }) => {
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isPosting, setIsPosting] = useState(false);
  const [showAIDraft, setShowAIDraft] = useState(false);
  const [aiDraft, setAiDraft] = useState('');
  const [draftPrompt, setDraftPrompt] = useState('');
  const [draftTopic, setDraftTopic] = useState('');
  const [draftMood, setDraftMood] = useState('');
  const [editingPost, setEditingPost] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [showComments, setShowComments] = useState({});
  const [newComment, setNewComment] = useState({});

  // Load posts when user or token changes
  useEffect(() => {
    if (user && token) {
      loadPosts();
    } else {
      setPosts([]);
    }
  }, [user, token]);

  // Listen for token expiration events and reload posts
  useEffect(() => {
    const handleTokenRefresh = () => {
      if (user && token) {
        loadPosts();
      }
    };

    window.addEventListener('tokenRefreshed', handleTokenRefresh);
    
    return () => {
      window.removeEventListener('tokenRefreshed', handleTokenRefresh);
    };
  }, [user, token]);

  const loadPosts = async () => {
    try {
      setIsLoading(true);
      const currentToken = getToken();
      
      if (!currentToken) {
        console.log('No token available, skipping posts load');
        setPosts([]);
        return;
      }

      const response = await postsAPI.getPosts({}, currentToken);
      if (response.success) {
        setPosts(response.data.posts || []);
      } else {
        console.error('Failed to load posts:', response.data.message);
        // If it's an authentication error, don't show error to user
        if (response.status === 401) {
          console.log('Authentication failed, posts will be loaded after re-authentication');
          setPosts([]);
        }
      }
    } catch (error) {
      console.error('Error loading posts:', error);
      setPosts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    if (!newPost.trim()) return;

    try {
      setIsPosting(true);
      const response = await postsAPI.createPost(
        { content: newPost.trim() },
        getToken()
      );

      if (response.success) {
        setNewPost('');
        loadPosts(); // Reload posts to get the latest
      } else {
        console.error('Failed to create post:', response.data.message);
      }
    } catch (error) {
      console.error('Error creating post:', error);
    } finally {
      setIsPosting(false);
    }
  };

  const handleAIDraftGenerate = async () => {
    try {
      const response = await postsAPI.generateAIDraft({
        prompt: draftPrompt,
        topic: draftTopic,
        mood: draftMood
      });

      if (response.success) {
        setAiDraft(response.data.draft);
        setNewPost(response.data.draft);
        setShowAIDraft(false);
      }
    } catch (error) {
      console.error('Error generating AI draft:', error);
    }
  };

  const handleLike = async (postId) => {
    try {
      const response = await postsAPI.toggleLike(postId, getToken());
      if (response.success) {
        loadPosts(); // Reload to get updated like status
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleEditPost = (post) => {
    setEditingPost(post._id);
    setEditContent(post.content);
  };

  const handleUpdatePost = async (postId) => {
    try {
      const response = await postsAPI.updatePost(
        postId,
        { content: editContent.trim() },
        getToken()
      );

      if (response.success) {
        setEditingPost(null);
        setEditContent('');
        loadPosts();
      }
    } catch (error) {
      console.error('Error updating post:', error);
    }
  };

  const handleDeletePost = async (postId) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        const response = await postsAPI.deletePost(postId, getToken());
        if (response.success) {
          loadPosts();
        }
      } catch (error) {
        console.error('Error deleting post:', error);
      }
    }
  };

  const handleAddComment = async (postId) => {
    const commentContent = newComment[postId];
    if (!commentContent || !commentContent.trim()) return;

    try {
      const response = await postsAPI.addComment(
        postId,
        { content: commentContent.trim() },
        getToken()
      );

      if (response.success) {
        setNewComment({ ...newComment, [postId]: '' });
        loadPosts();
      }
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleDeleteComment = async (postId, commentId) => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      try {
        const response = await postsAPI.deleteComment(postId, commentId, getToken());
        if (response.success) {
          loadPosts();
        }
      } catch (error) {
        console.error('Error deleting comment:', error);
      }
    }
  };

  const toggleComments = (postId) => {
    setShowComments({
      ...showComments,
      [postId]: !showComments[postId]
    });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));

    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    return date.toLocaleDateString();
  };

  const isPostLiked = (post) => {
    return post.likes?.some(like => like.user._id === user.id || like.user === user.id);
  };

  if (isLoading) {
    return (
      <div className="home-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading posts...</p>
        </div>
      </div>
    );
  }

  // If user is not authenticated, show a message
  if (!user || !token) {
    return (
      <div className="home-container">
        <div className="welcome-section">
          <h2>Welcome to Social Media App! 👋</h2>
          <p>Please log in to view and create posts.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="home-container">
      <div className="home-content">
        {/* Welcome Section */}
        <div className="welcome-section">
          <h2>Welcome back, {user.name}! 👋</h2>
          <p>What's on your mind today?</p>
        </div>

        {/* Create Post Section */}
        <div className="create-post-section">
          <form onSubmit={handlePostSubmit} className="create-post-form">
            <div className="post-input-container">
              <div className="user-avatar">👤</div>
              <textarea
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
                placeholder="Share something with the community..."
                className="post-textarea"
                rows="3"
                disabled={isPosting}
              />
            </div>
            <div className="post-actions">
              <button
                type="button"
                className="ai-draft-btn"
                onClick={() => setShowAIDraft(!showAIDraft)}
              >
                🤖 Generate Draft
              </button>
              <button
                type="submit"
                className="post-submit-btn"
                disabled={!newPost.trim() || isPosting}
              >
                {isPosting ? 'Posting...' : 'Post'}
              </button>
            </div>
          </form>

          {/* AI Draft Section */}
          {showAIDraft && (
            <div className="ai-draft-section">
              <h4>Generate AI Draft</h4>
              <div className="draft-inputs">
                <input
                  type="text"
                  placeholder="Topic (e.g., technology, life, work)"
                  value={draftTopic}
                  onChange={(e) => setDraftTopic(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Mood (e.g., excited, thoughtful, grateful)"
                  value={draftMood}
                  onChange={(e) => setDraftMood(e.target.value)}
                />
                <textarea
                  placeholder="Additional prompt (optional)"
                  value={draftPrompt}
                  onChange={(e) => setDraftPrompt(e.target.value)}
                  rows="2"
                />
              </div>
              <div className="draft-actions">
                <button onClick={handleAIDraftGenerate} className="generate-btn">
                  Generate Draft
                </button>
                <button onClick={() => setShowAIDraft(false)} className="cancel-btn">
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Posts Feed */}
        <div className="posts-feed">
          <h3>Recent Posts</h3>
          {posts.length === 0 ? (
            <div className="no-posts">
              <p>No posts yet. Be the first to share something!</p>
            </div>
          ) : (
            posts.map(post => (
              <div key={post._id} className="post-card">
                <div className="post-header">
                  <div className="post-author">
                    <div className="author-avatar">👤</div>
                    <div className="author-info">
                      <h4>{post.user?.name || 'Unknown User'}</h4>
                      <span className="post-timestamp">{formatDate(post.createdAt)}</span>
                      {post.isAIGenerated && <span className="ai-badge">🤖 AI Generated</span>}
                    </div>
                  </div>
                  {(post.user?._id === user.id || post.user === user.id) && (
                    <div className="post-menu">
                      <button onClick={() => handleEditPost(post)} className="edit-btn">
                        ✏️
                      </button>
                      <button onClick={() => handleDeletePost(post._id)} className="delete-btn">
                        🗑️
                      </button>
                    </div>
                  )}
                </div>
                
                <div className="post-content">
                  {editingPost === post._id ? (
                    <div className="edit-form">
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="edit-textarea"
                        rows="3"
                      />
                      <div className="edit-actions">
                        <button onClick={() => handleUpdatePost(post._id)} className="save-btn">
                          Save
                        </button>
                        <button onClick={() => setEditingPost(null)} className="cancel-btn">
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                  <p>{post.content}</p>
                  )}
                </div>
                
                <div className="post-actions">
                  <button
                    className={`action-btn like-btn ${isPostLiked(post) ? 'liked' : ''}`}
                    onClick={() => handleLike(post._id)}
                  >
                    <span>❤️</span>
                    <span>{post.likeCount || 0}</span>
                  </button>
                  <button 
                    className="action-btn comment-btn"
                    onClick={() => toggleComments(post._id)}
                  >
                    <span>💬</span>
                    <span>{post.commentCount || 0}</span>
                  </button>
                  <button className="action-btn share-btn">
                    <span>📤</span>
                    <span>Share</span>
                  </button>
                </div>

                {/* Comments Section */}
                {showComments[post._id] && (
                  <div className="comments-section">
                    <div className="add-comment">
                      <textarea
                        placeholder="Write a comment..."
                        value={newComment[post._id] || ''}
                        onChange={(e) => setNewComment({
                          ...newComment,
                          [post._id]: e.target.value
                        })}
                        className="comment-textarea"
                        rows="2"
                      />
                      <button
                        onClick={() => handleAddComment(post._id)}
                        className="comment-submit-btn"
                        disabled={!newComment[post._id] || !newComment[post._id].trim()}
                      >
                        Comment
                      </button>
                    </div>
                    
                    <div className="comments-list">
                      {post.comments?.map(comment => (
                        <div key={comment._id} className="comment">
                          <div className="comment-author">
                            <strong>{comment.user?.name || 'Unknown User'}</strong>
                            <span className="comment-time">
                              {formatDate(comment.createdAt)}
                            </span>
                          </div>
                          <div className="comment-content">
                            <p>{comment.content}</p>
                            {(comment.user?._id === user.id || comment.user === user.id) && (
                              <button
                                onClick={() => handleDeleteComment(post._id, comment._id)}
                                className="delete-comment-btn"
                              >
                                🗑️
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;

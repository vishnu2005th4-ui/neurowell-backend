import { useState, useEffect } from 'react';
import { useAuth } from '../store/AuthContext';
import Page from '../components/Page';
import {
  getPosts,
  getPost,
  createPost,
  deletePost,
  addComment,
  deleteComment,
  togglePostLike,
  hasUserLikedPost
} from '../api/community';

const categories = ['All', 'General', 'Support', 'Tips', 'Success Stories', 'Questions', 'Resources'];

export default function Community() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [postLikes, setPostLikes] = useState({});

  useEffect(() => {
    loadPosts();
  }, [selectedCategory]);

  async function loadPosts() {
    setLoading(true);
    const res = await getPosts({ category: selectedCategory === 'All' ? null : selectedCategory });
    if (res.ok) {
      setPosts(res.data || []);
      // Load like status for each post
      if (user) {
        const likes = {};
        for (const post of res.data || []) {
          const likeRes = await hasUserLikedPost(post.id);
          likes[post.id] = likeRes.liked;
        }
        setPostLikes(likes);
      }
    }
    setLoading(false);
  }

  async function handleCreatePost(formData) {
    const res = await createPost(formData);
    if (res.ok) {
      setShowCreatePost(false);
      loadPosts();
    } else {
      alert('Error creating post: ' + res.error);
    }
  }

  async function handleDeletePost(postId) {
    if (!confirm('Are you sure you want to delete this post?')) return;
    const res = await deletePost(postId);
    if (res.ok) {
      loadPosts();
      if (selectedPost?.id === postId) {
        setSelectedPost(null);
      }
    } else {
      alert('Error deleting post: ' + res.error);
    }
  }

  async function handleToggleLike(postId) {
    if (!user) {
      alert('Please log in to like posts');
      return;
    }
    const res = await togglePostLike(postId);
    if (res.ok) {
      setPostLikes(prev => ({ ...prev, [postId]: res.liked }));
      loadPosts(); // Reload to update like count
    }
  }

  async function handleViewPost(postId) {
    const res = await getPost(postId);
    if (res.ok) {
      const likeRes = await hasUserLikedPost(postId);
      setPostLikes(prev => ({ ...prev, [postId]: likeRes.liked }));
      setSelectedPost(res.data);
    } else {
      alert('Error loading post: ' + res.error);
    }
  }

  if (selectedPost) {
    return (
      <PostDetail
        post={selectedPost}
        onBack={() => setSelectedPost(null)}
        onDelete={handleDeletePost}
        onLike={handleToggleLike}
        isLiked={postLikes[selectedPost.id] || false}
        user={user}
      />
    );
  }

  return (
    <Page
      title="Community Support"
      actions={
        user && (
          <button
            className="btn btn-primary"
            onClick={() => setShowCreatePost(true)}
          >
            + New Post
          </button>
        )
      }
    >
      {showCreatePost && (
        <CreatePostForm
          onClose={() => setShowCreatePost(false)}
          onSubmit={handleCreatePost}
        />
      )}

      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          {categories.map(cat => (
            <button
              key={cat}
              className={`btn ${selectedCategory === cat ? 'btn-primary' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <div className="loading-spinner" />
          <p style={{ color: 'var(--muted)', marginTop: 16 }}>Loading posts...</p>
        </div>
      ) : posts.length === 0 ? (
        <div className="feature-card" style={{ padding: 40, textAlign: 'center' }}>
          <p style={{ color: 'var(--muted)', fontSize: 18 }}>No posts yet.</p>
          {user && (
            <button
              className="btn btn-primary"
              onClick={() => setShowCreatePost(true)}
              style={{ marginTop: 16 }}
            >
              Create the first post
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 16 }}>
          {posts.map(post => (
            <PostCard
              key={post.id}
              post={post}
              onView={() => handleViewPost(post.id)}
              onDelete={() => handleDeletePost(post.id)}
              onLike={() => handleToggleLike(post.id)}
              isLiked={postLikes[post.id] || false}
              isOwner={user && post.user_id === user.id}
            />
          ))}
        </div>
      )}
    </Page>
  );
}

function PostCard({ post, onView, onDelete, onLike, isLiked, isOwner }) {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  return (
    <div className="feature-card" style={{ padding: 20, cursor: 'pointer' }} onClick={onView}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 16 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 8 }}>
            <h3 style={{ margin: 0, fontSize: 18, color:'#000000' }}>{post.title}</h3>
            <span
              style={{
                padding: '4px 8px',
                background: 'var(--brand)',
                color: 'white',
                borderRadius: 4,
                fontSize: 12
              }}
            >
              {post.category}
            </span>
          </div>
          <p
            style={{
              color: 'var(--muted)',
              margin: '8px 0',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden'
            }}
          >
            {post.content}
          </p>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginTop: 12, fontSize: 14, color: 'var(--muted)' }}>
            <span>{post.user?.email || 'Anonymous'}</span>
            <span>•</span>
            <span>{formatDate(post.created_at)}</span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <button
              className="btn"
              onClick={(e) => {
                e.stopPropagation();
                onLike();
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                padding: '4px 8px',
                background: isLiked ? 'var(--brand)' : 'transparent',
                color: isLiked ? 'white' : '#000000'
              }}
            >
              ❤️ {post.likes_count || 0}
            </button>
            <span style={{ color: 'var(--muted)' }}>💬 {post.comments_count || 0}</span>
          </div>
          {isOwner && (
            <button
              className="btn"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              style={{ fontSize: 12, padding: '4px 8px' }}
            >
              Delete
            </button>
          )}
        </div>
      </div>
      {post.tags && post.tags.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          {post.tags.map((tag, idx) => (
            <span
              key={idx}
              style={{
                padding: '2px 8px',
                background: '#f0f0f0',
                borderRadius: 4,
                fontSize: 12,
                color: '#000000'
              }}
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function CreatePostForm({ onClose, onSubmit }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [tags, setTags] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      alert('Please fill in all required fields');
      return;
    }
    setSubmitting(true);
    await onSubmit({ title, content, category, tags });
    setSubmitting(false);
    setTitle('');
    setContent('');
    setCategory('General');
    setTags('');
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: 20
      }}
      onClick={onClose}
    >
      <div
        className="feature-card"
        style={{ padding: 24, maxWidth: 600, width: '100%', maxHeight: '90vh', overflow: 'auto' }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 style={{ marginTop: 0, color:'#000000' }}>Create New Post</h2>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>
              Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter post title"
              style={{
                width: '100%',
                padding: 12,
                border: '1px solid #ddd',
                borderRadius: 8,
                fontSize: 16
              }}
              required
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{
                width: '100%',
                padding: 12,
                border: '1px solid #ddd',
                borderRadius: 8,
                fontSize: 16
              }}
            >
              {categories.filter(c => c !== 'All').map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>
              Content *
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share your thoughts, ask questions, or provide support..."
              rows={8}
              style={{
                width: '100%',
                padding: 12,
                border: '1px solid #ddd',
                borderRadius: 8,
                fontSize: 16,
                fontFamily: 'inherit',
                resize: 'vertical'
              }}
              required
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>
              Tags (comma-separated)
            </label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="e.g., anxiety, support, tips"
              style={{
                width: '100%',
                padding: 12,
                border: '1px solid #ddd',
                borderRadius: 8,
                fontSize: 16
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button type="button" className="btn" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Posting...' : 'Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PostDetail({ post, onBack, onDelete, onLike, isLiked, user }) {
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState(post.comments || []);
  const [submitting, setSubmitting] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyContent, setReplyContent] = useState('');

  useEffect(() => {
    // Reload post to get updated comments
    async function loadPost() {
      const res = await getPost(post.id);
      if (res.ok) {
        setComments(res.data.comments || []);
      }
    }
    loadPost();
  }, [post.id]);

  async function handleAddComment() {
    if (!comment.trim()) return;
    if (!user) {
      alert('Please log in to comment');
      return;
    }
    setSubmitting(true);
    const res = await addComment(post.id, comment);
    if (res.ok) {
      setComments([...comments, res.data]);
      setComment('');
    } else {
      alert('Error adding comment: ' + res.error);
    }
    setSubmitting(false);
  }

  async function handleAddReply(parentId) {
    if (!replyContent.trim()) return;
    if (!user) {
      alert('Please log in to reply');
      return;
    }
    setSubmitting(true);
    const res = await addComment(post.id, replyContent, parentId);
    if (res.ok) {
      // Reload post to get updated comments
      const postRes = await getPost(post.id);
      if (postRes.ok) {
        setComments(postRes.data.comments || []);
      }
      setReplyContent('');
      setReplyingTo(null);
    } else {
      alert('Error adding reply: ' + res.error);
    }
    setSubmitting(false);
  }

  async function handleDeleteComment(commentId) {
    if (!confirm('Are you sure you want to delete this comment?')) return;
    const res = await deleteComment(commentId);
    if (res.ok) {
      setComments(comments.filter(c => c.id !== commentId && !c.replies?.some(r => r.id === commentId)));
      // Also remove from replies
      setComments(prev => prev.map(c => ({
        ...c,
        replies: c.replies?.filter(r => r.id !== commentId) || []
      })));
    } else {
      alert('Error deleting comment: ' + res.error);
    }
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  return (
    <Page
      title={post.title}
      actions={
        <button className="btn" onClick={onBack}>
          ← Back to Community
        </button>
      }
    >
      <div className="feature-card" style={{ padding: 24, marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 16 }}>
          <div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 8 }}>
              <span
                style={{
                  padding: '4px 8px',
                  background: 'var(--brand)',
                  color: 'white',
                  borderRadius: 4,
                  fontSize: 12
                }}
              >
                {post.category}
              </span>
              <span style={{ color: 'var(--muted)', fontSize: 14 }}>
                by {post.user?.email || 'Anonymous'} • {formatDate(post.created_at)}
              </span>
            </div>
            {post.tags && post.tags.length > 0 && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                {post.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    style={{
                      padding: '2px 8px',
                      background: '#f0f0f0',
                      borderRadius: 4,
                      fontSize: 12,
                      color: '#000000'
                    }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
          {user && post.user_id === user.id && (
            <button className="btn" onClick={() => onDelete(post.id)} style={{ fontSize: 12 }}>
              Delete
            </button>
          )}
        </div>

        <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6, marginBottom: 16 }}>
          {post.content}
        </div>

        <div style={{ display: 'flex', gap: 16, alignItems: 'center', paddingTop: 16, borderTop: '1px solid #eee' }}>
          <button
            className="btn"
            onClick={onLike}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              padding: '8px 16px',
              background: isLiked ? 'var(--brand)' : 'transparent',
              color: isLiked ? 'white' : 'var(--text)'
            }}
          >
            ❤️ {post.likes_count || 0}
          </button>
          <span style={{ color: 'var(--muted)' }}>💬 {post.comments_count || 0} comments</span>
          <span style={{ color: 'var(--muted)' }}>👁️ {post.views_count || 0} views</span>
        </div>
      </div>

      <div className="feature-card" style={{ padding: 24 }}>
        <h3 style={{ marginTop: 0, color:'#000000' }}>Comments ({comments.length})</h3>

        {user ? (
          <div style={{ marginBottom: 24 }}>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add a comment..."
              rows={3}
              style={{
                width: '100%',
                padding: 12,
                border: '1px solid #ddd',
                borderRadius: 8,
                fontSize: 16,
                fontFamily: 'inherit',
                marginBottom: 12
              }}
            />
            <button
              className="btn btn-primary"
              onClick={handleAddComment}
              disabled={submitting || !comment.trim()}
            >
              {submitting ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        ) : (
          <p style={{ color: 'var(--muted)', marginBottom: 24 }}>
            Please <a href="/login">log in</a> to comment
          </p>
        )}

        <div style={{ display: 'grid', gap: 16 }}>
          {comments.map(comment => (
            <CommentItem
              key={comment.id}
              comment={comment}
              onReply={(id) => setReplyingTo(id)}
              onDelete={handleDeleteComment}
              isOwner={user && comment.user_id === user.id}
              user={user}
              replyingTo={replyingTo}
              replyContent={replyContent}
              onReplyContentChange={setReplyContent}
              onAddReply={handleAddReply}
              onCancelReply={() => { setReplyingTo(null); setReplyContent(''); }}
              submitting={submitting}
            />
          ))}
        </div>
      </div>
    </Page>
  );
}

function CommentItem({ comment, onReply, onDelete, isOwner, user, replyingTo, replyContent, onReplyContentChange, onAddReply, onCancelReply, submitting }) {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  const isReplying = replyingTo === comment.id;

  return (
    <div style={{ padding: 16, background: '#f9f9f9', borderRadius: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 8 }}>
        <div>
          <strong style={{ fontSize: 14 }}>{comment.user?.email || 'Anonymous'}</strong>
          <span style={{ color: 'var(--muted)', fontSize: 12, marginLeft: 8 }}>
            {formatDate(comment.created_at)}
          </span>
        </div>
        {isOwner && (
          <button
            className="btn"
            onClick={() => onDelete(comment.id)}
            style={{ fontSize: 12, padding: '4px 8px' }}
          >
            Delete
          </button>
        )}
      </div>
      <p style={{ margin: '8px 0', lineHeight: 1.6 }}>{comment.content}</p>
      {user && !isReplying && (
        <button
          className="btn"
          onClick={() => onReply(comment.id)}
          style={{ fontSize: 12, padding: '4px 8px', marginTop: 8 }}
        >
          Reply
        </button>
      )}
      
      {isReplying && (
        <div style={{ marginTop: 16, padding: 12, background: 'white', borderRadius: 8, border: '1px solid #ddd' }}>
          <textarea
            value={replyContent}
            onChange={(e) => onReplyContentChange(e.target.value)}
            placeholder="Write a reply..."
            rows={2}
            style={{
              width: '100%',
              padding: 12,
              border: '1px solid #ddd',
              borderRadius: 8,
              fontSize: 14,
              fontFamily: 'inherit',
              marginBottom: 12
            }}
          />
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="btn btn-primary"
              onClick={() => onAddReply(comment.id)}
              disabled={submitting || !replyContent.trim()}
            >
              {submitting ? 'Posting...' : 'Reply'}
            </button>
            <button className="btn" onClick={onCancelReply}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {comment.replies && comment.replies.length > 0 && (
        <div style={{ marginTop: 16, marginLeft: 24, borderLeft: '2px solid #ddd', paddingLeft: 16 }}>
          {comment.replies.map(reply => (
            <div key={reply.id} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 4 }}>
                <div>
                  <strong style={{ fontSize: 13 }}>{reply.user?.email || 'Anonymous'}</strong>
                  <span style={{ color: 'var(--muted)', fontSize: 11, marginLeft: 8 }}>
                    {formatDate(reply.created_at)}
                  </span>
                </div>
                {user && reply.user_id === user.id && (
                  <button
                    className="btn"
                    onClick={() => onDelete(reply.id)}
                    style={{ fontSize: 11, padding: '2px 6px' }}
                  >
                    Delete
                  </button>
                )}
              </div>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>{reply.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


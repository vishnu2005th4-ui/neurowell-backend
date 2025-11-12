import { supabase } from '../lib/supabase';

/**
 * Get all posts with optional filters
 */
export async function getPosts({ category = null, limit = 20, offset = 0, sortBy = 'created_at' } = {}) {
  try {
    let query = supabase
      .from('community_posts')
      .select(`
        *,
        user:user_id (
          id,
          email
        )
      `)
      .order(sortBy === 'popular' ? 'likes_count' : 'created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (category && category !== 'All') {
      query = query.eq('category', category);
    }

    const { data, error } = await query;

    if (error) throw error;

    return { ok: true, data: data || [] };
  } catch (error) {
    console.error('Error fetching posts:', error);
    return { ok: false, error: error.message };
  }
}

/**
 * Get a single post by ID with comments
 */
export async function getPost(postId) {
  try {
    const { data: post, error: postError } = await supabase
      .from('community_posts')
      .select(`
        *,
        user:user_id (
          id,
          email
        )
      `)
      .eq('id', postId)
      .single();

    if (postError) throw postError;

    // Increment views
    await supabase
      .from('community_posts')
      .update({ views_count: (post.views_count || 0) + 1 })
      .eq('id', postId);

    // Get comments
    const { data: comments, error: commentsError } = await supabase
      .from('community_comments')
      .select(`
        *,
        user:user_id (
          id,
          email
        )
      `)
      .eq('post_id', postId)
      .is('parent_id', null)
      .order('created_at', { ascending: true });

    if (commentsError) throw commentsError;

    // Get nested comments (replies)
    const commentIds = comments.map(c => c.id);
    if (commentIds.length > 0) {
      const { data: replies } = await supabase
        .from('community_comments')
        .select(`
          *,
          user:user_id (
            id,
            email
          )
        `)
        .in('parent_id', commentIds)
        .order('created_at', { ascending: true });

      // Attach replies to comments
      comments.forEach(comment => {
        comment.replies = replies?.filter(r => r.parent_id === comment.id) || [];
      });
    }

    return { ok: true, data: { ...post, comments: comments || [] } };
  } catch (error) {
    console.error('Error fetching post:', error);
    return { ok: false, error: error.message };
  }
}

/**
 * Create a new post
 */
export async function createPost({ title, content, category = 'General', tags = [] }) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('community_posts')
      .insert({
        user_id: user.id,
        title,
        content,
        category,
        tags: Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim())
      })
      .select()
      .single();

    if (error) throw error;

    return { ok: true, data };
  } catch (error) {
    console.error('Error creating post:', error);
    return { ok: false, error: error.message };
  }
}

/**
 * Update a post
 */
export async function updatePost(postId, { title, content, category, tags }) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const updates = {};
    if (title !== undefined) updates.title = title;
    if (content !== undefined) updates.content = content;
    if (category !== undefined) updates.category = category;
    if (tags !== undefined) updates.tags = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim());

    const { data, error } = await supabase
      .from('community_posts')
      .update(updates)
      .eq('id', postId)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) throw error;

    return { ok: true, data };
  } catch (error) {
    console.error('Error updating post:', error);
    return { ok: false, error: error.message };
  }
}

/**
 * Delete a post
 */
export async function deletePost(postId) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('community_posts')
      .delete()
      .eq('id', postId)
      .eq('user_id', user.id);

    if (error) throw error;

    return { ok: true };
  } catch (error) {
    console.error('Error deleting post:', error);
    return { ok: false, error: error.message };
  }
}

/**
 * Add a comment to a post
 */
export async function addComment(postId, content, parentId = null) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('community_comments')
      .insert({
        post_id: postId,
        user_id: user.id,
        content,
        parent_id: parentId
      })
      .select(`
        *,
        user:user_id (
          id,
          email
        )
      `)
      .single();

    if (error) throw error;

    return { ok: true, data };
  } catch (error) {
    console.error('Error adding comment:', error);
    return { ok: false, error: error.message };
  }
}

/**
 * Update a comment
 */
export async function updateComment(commentId, content) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('community_comments')
      .update({ content })
      .eq('id', commentId)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) throw error;

    return { ok: true, data };
  } catch (error) {
    console.error('Error updating comment:', error);
    return { ok: false, error: error.message };
  }
}

/**
 * Delete a comment
 */
export async function deleteComment(commentId) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('community_comments')
      .delete()
      .eq('id', commentId)
      .eq('user_id', user.id);

    if (error) throw error;

    return { ok: true };
  } catch (error) {
    console.error('Error deleting comment:', error);
    return { ok: false, error: error.message };
  }
}

/**
 * Toggle like on a post
 */
export async function togglePostLike(postId) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Check if already liked
    const { data: existing } = await supabase
      .from('community_post_likes')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', user.id)
      .single();

    if (existing) {
      // Unlike
      const { error } = await supabase
        .from('community_post_likes')
        .delete()
        .eq('post_id', postId)
        .eq('user_id', user.id);

      if (error) throw error;
      return { ok: true, liked: false };
    } else {
      // Like
      const { error } = await supabase
        .from('community_post_likes')
        .insert({ post_id: postId, user_id: user.id });

      if (error) throw error;
      return { ok: true, liked: true };
    }
  } catch (error) {
    console.error('Error toggling post like:', error);
    return { ok: false, error: error.message };
  }
}

/**
 * Check if user has liked a post
 */
export async function hasUserLikedPost(postId) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: true, liked: false };

    const { data } = await supabase
      .from('community_post_likes')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', user.id)
      .single();

    return { ok: true, liked: !!data };
  } catch (error) {
    return { ok: true, liked: false };
  }
}

/**
 * Get user's posts
 */
export async function getUserPosts(userId) {
  try {
    const { data, error } = await supabase
      .from('community_posts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return { ok: true, data: data || [] };
  } catch (error) {
    console.error('Error fetching user posts:', error);
    return { ok: false, error: error.message };
  }
}


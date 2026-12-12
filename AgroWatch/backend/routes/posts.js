const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { auth } = require('../middleware/auth');
const { createNotification } = require('../services/notificationService');

function getOptionalUserId(req) {
  try {
    const authHeader = req.header('Authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const decoded = jwt.verify(authHeader.replace('Bearer ', ''), process.env.JWT_SECRET);
      return decoded.id;
    }
  } catch (e) {}
  return null;
}

// ==================
// GET FEED POSTS
// ==================
router.get('/', async (req, res) => {
  try {
    const viewerId = getOptionalUserId(req);
    const { category, crop, user_id, group_id } = req.query;

    let query = `
      SELECT p.*, u.name AS author_name, u.location AS author_location,
             u.primary_crop AS author_crop, u.image_url AS author_image
      FROM posts p
      JOIN users u ON p.user_id = u.id
    `;
    const conditions = [];
    const params = [];

    if (category && category !== 'all') {
      conditions.push('p.category = ?');
      params.push(category);
    }
    if (crop) {
      conditions.push('p.crop_tag LIKE ?');
      params.push(`%${crop}%`);
    }
    if (user_id) {
      conditions.push('p.user_id = ?');
      params.push(parseInt(user_id));
    }
    if (group_id) {
      conditions.push('p.group_id = ?');
      params.push(parseInt(group_id));
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY p.created_at DESC LIMIT 50';

    const [posts] = await pool.query(query, params);

    let likedPostIds = new Set();
    if (viewerId && posts.length > 0) {
      try {
        const [likes] = await pool.query(
          'SELECT post_id FROM post_likes WHERE user_id = ?',
          [viewerId]
        );
        likedPostIds = new Set(likes.map(l => l.post_id));
      } catch (e) {}
    }

    res.json(posts.map(p => ({ ...p, isLiked: likedPostIds.has(p.id) })));
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') return res.json([]);
    console.error('Get posts error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// CREATE POST
// ==================
router.post('/', auth, async (req, res) => {
  try {
    const { content, category, crop_tag, location, image_url, group_id } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Post content is required' });
    }

    const [result] = await pool.query(
      `INSERT INTO posts (user_id, group_id, category, content, crop_tag, location, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        group_id || null,
        category || 'update',
        content.trim(),
        crop_tag || null,
        location || null,
        image_url || null
      ]
    );

    const [rows] = await pool.query(
      `SELECT p.*, u.name AS author_name, u.location AS author_location,
              u.primary_crop AS author_crop, u.image_url AS author_image
       FROM posts p JOIN users u ON p.user_id = u.id WHERE p.id = ?`,
      [result.insertId]
    );

    res.status(201).json({ message: 'Post published', post: { ...rows[0], isLiked: false } });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// TOGGLE LIKE
// ==================
router.post('/:id/like', auth, async (req, res) => {
  try {
    const postId = req.params.id;
    const [existing] = await pool.query(
      'SELECT id FROM post_likes WHERE post_id = ? AND user_id = ?',
      [postId, req.user.id]
    );

    let liked = false;
    if (existing.length > 0) {
      await pool.query('DELETE FROM post_likes WHERE post_id = ? AND user_id = ?', [postId, req.user.id]);
      await pool.query('UPDATE posts SET likes_count = GREATEST(likes_count - 1, 0) WHERE id = ?', [postId]);
    } else {
      await pool.query('INSERT INTO post_likes (post_id, user_id) VALUES (?, ?)', [postId, req.user.id]);
      await pool.query('UPDATE posts SET likes_count = likes_count + 1 WHERE id = ?', [postId]);
      liked = true;

      const [postRow] = await pool.query('SELECT user_id FROM posts WHERE id = ?', [postId]);
      if (postRow[0] && postRow[0].user_id !== req.user.id) {
        await createNotification({
          userId: postRow[0].user_id,
          type: 'like',
          title: 'Post Liked',
          message: 'A farmer appreciated your post on the AgroWatch feed.',
          link: '/feed'
        });
      }
    }

    const [updated] = await pool.query('SELECT likes_count FROM posts WHERE id = ?', [postId]);
    res.json({ liked, likes_count: updated[0]?.likes_count ?? 0 });
  } catch (error) {
    console.error('Toggle post like error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// GET & ADD COMMENTS
// ==================
router.get('/:id/comments', async (req, res) => {
  try {
    const [comments] = await pool.query(
      `SELECT c.*, u.name AS author_name, u.location AS author_location, u.image_url AS author_image
       FROM post_comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.post_id = ?
       ORDER BY c.created_at ASC`,
      [req.params.id]
    );
    res.json(comments);
  } catch (error) {
    if (error.code === 'ER_NO_SUCH_TABLE') return res.json([]);
    console.error('Get comments error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/:id/comments', auth, async (req, res) => {
  try {
    const { comment } = req.body;
    if (!comment || !comment.trim()) {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const [result] = await pool.query(
      'INSERT INTO post_comments (post_id, user_id, comment) VALUES (?, ?, ?)',
      [req.params.id, req.user.id, comment.trim()]
    );
    await pool.query('UPDATE posts SET comments_count = comments_count + 1 WHERE id = ?', [req.params.id]);

    const [postRow] = await pool.query('SELECT user_id FROM posts WHERE id = ?', [req.params.id]);
    if (postRow[0] && postRow[0].user_id !== req.user.id) {
      await createNotification({
        userId: postRow[0].user_id,
        type: 'comment',
        title: 'New Comment on Your Post',
        message: comment.trim().substring(0, 80),
        link: '/feed'
      });
    }

    const [rows] = await pool.query(
      `SELECT c.*, u.name AS author_name, u.location AS author_location, u.image_url AS author_image
       FROM post_comments c JOIN users u ON c.user_id = u.id WHERE c.id = ?`,
      [result.insertId]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// DELETE POST (Owner or Admin)
// ==================
router.delete('/:id', auth, async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const [result] = isAdmin
      ? await pool.query('DELETE FROM posts WHERE id = ?', [req.params.id])
      : await pool.query('DELETE FROM posts WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Post not found or unauthorized' });
    }
    res.json({ message: 'Post deleted' });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

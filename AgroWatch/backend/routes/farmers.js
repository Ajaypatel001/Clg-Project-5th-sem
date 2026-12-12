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

function sanitizeFarmer(row, viewerId = null) {
  const { password, ...rest } = row;
  const isOwner = viewerId && Number(viewerId) === Number(rest.id);
  if (!isOwner && rest.hide_location) {
    rest.location = 'Location Hidden';
  }
  return rest;
}

// ==================
// GET ALL FARMERS
// ==================
router.get('/', async (req, res) => {
  try {
    const viewerId = getOptionalUserId(req);
    const [farmers] = await pool.query(
      `SELECT * FROM users WHERE role = 'user' AND (is_public = TRUE OR is_public IS NULL) ORDER BY created_at DESC`
    );

    let followedIds = new Set();
    if (viewerId) {
      try {
        const [follows] = await pool.query(
          'SELECT following_id FROM followers WHERE follower_id = ?',
          [viewerId]
        );
        followedIds = new Set(follows.map(f => f.following_id));
      } catch (e) {}
    }

    res.json(farmers.map(f => ({
      ...sanitizeFarmer(f, viewerId),
      isFollowing: followedIds.has(f.id)
    })));

  } catch (error) {
    console.error('Get farmers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// GET SINGLE FARMER
// ==================
router.get('/:id', async (req, res) => {
  try {
    const viewerId = getOptionalUserId(req);
    const [farmers] = await pool.query(
      'SELECT * FROM users WHERE id = ?',
      [req.params.id]
    );

    if (farmers.length === 0) {
      return res.status(404).json({ message: 'Farmer not found' });
    }

    const farmer = sanitizeFarmer(farmers[0], viewerId);

    // followers safe handling
    let followers = 0;
    let following = 0;
    let isFollowing = false;

    try {
      const [followerCount] = await pool.query(
        'SELECT COUNT(*) as count FROM followers WHERE following_id = ?',
        [req.params.id]
      );

      const [followingCount] = await pool.query(
        'SELECT COUNT(*) as count FROM followers WHERE follower_id = ?',
        [req.params.id]
      );

      if (viewerId) {
        const [rel] = await pool.query(
          'SELECT id FROM followers WHERE follower_id = ? AND following_id = ?',
          [viewerId, req.params.id]
        );
        isFollowing = rel.length > 0;
      }

      followers = followerCount[0].count;
      following = followingCount[0].count;

    } catch (e) {
      console.log('Followers table not found (ignore)');
    }

    let farmsCount = 0;
    let postsCount = 0;
    try {
      const [fc] = await pool.query('SELECT COUNT(*) as count FROM farms WHERE user_id = ?', [req.params.id]);
      farmsCount = fc[0].count;
    } catch (e) {}
    try {
      const [pc] = await pool.query('SELECT COUNT(*) as count FROM posts WHERE user_id = ?', [req.params.id]);
      postsCount = pc[0].count;
    } catch (e) {}

    res.json({
      ...farmer,
      followers,
      following,
      isFollowing,
      farmsCount,
      postsCount
    });

  } catch (error) {
    console.error('Get farmer error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// UPDATE PROFILE
// ==================
router.put('/profile', auth, async (req, res) => {
  try {
    const {
      name,
      location,
      farm_size,
      primary_crop,
      is_public,
      hide_location,
      image_url,
      bio,
      experience_years,
      farming_type,
      languages,
      kisan_id,
      cover_image_url,
      secondary_crops,
      soil_type,
      irrigation_method,
      mobile
    } = req.body;

    // Update core columns first (guaranteed in original schema)
    await pool.query(
      `UPDATE users 
       SET name = COALESCE(?, name),
           location = COALESCE(?, location),
           farm_size = COALESCE(?, farm_size),
           primary_crop = COALESCE(?, primary_crop),
           is_public = ?,
           hide_location = ?,
           image_url = COALESCE(?, image_url),
           mobile = COALESCE(?, mobile)
       WHERE id = ?`,
      [
        name ?? null,
        location ?? null,
        farm_size ?? null,
        primary_crop ?? null,
        is_public ?? true,
        hide_location ?? false,
        image_url ?? null,
        mobile ?? null,
        req.user.id
      ]
    );

    // Optionally update extended profile columns if migration 002 has been applied
    try {
      await pool.query(
        `UPDATE users
         SET bio = COALESCE(?, bio),
             experience_years = COALESCE(?, experience_years),
             farming_type = COALESCE(?, farming_type),
             languages = COALESCE(?, languages),
             kisan_id = COALESCE(?, kisan_id),
             cover_image_url = COALESCE(?, cover_image_url),
             secondary_crops = COALESCE(?, secondary_crops),
             soil_type = COALESCE(?, soil_type),
             irrigation_method = COALESCE(?, irrigation_method)
         WHERE id = ?`,
        [
          bio ?? null,
          experience_years !== undefined && experience_years !== '' ? Number(experience_years) : null,
          farming_type ?? null,
          languages ?? null,
          kisan_id ?? null,
          cover_image_url ?? null,
          secondary_crops ?? null,
          soil_type ?? null,
          irrigation_method ?? null,
          req.user.id
        ]
      );
    } catch (extErr) {
      if (extErr.code !== 'ER_BAD_FIELD_ERROR') {
        throw extErr;
      }
    }

    const [updated] = await pool.query(
      'SELECT * FROM users WHERE id = ?',
      [req.user.id]
    );
    const { password, ...safeUser } = updated[0];

    res.json({ message: 'Profile updated', user: safeUser });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// DELETE PROFILE
// ==================
router.delete('/profile', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM users WHERE id = ?', [req.user.id]);
    res.json({ message: 'Profile deleted successfully' });
  } catch (error) {
    console.error('Delete profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================
// FOLLOW / UNFOLLOW
// ==================
router.post('/:id/follow', auth, async (req, res) => {
  try {
    const followingId = parseInt(req.params.id);
    const followerId = req.user.id;

    if (followerId === followingId) {
      return res.status(400).json({ message: 'You cannot follow yourself' });
    }

    const [existing] = await pool.query(
      'SELECT id FROM followers WHERE follower_id = ? AND following_id = ?',
      [followerId, followingId]
    );

    if (existing.length > 0) {
      await pool.query(
        'DELETE FROM followers WHERE follower_id = ? AND following_id = ?',
        [followerId, followingId]
      );

      return res.json({ message: 'Unfollowed', isFollowing: false });
    }

    await pool.query(
      'INSERT INTO followers (follower_id, following_id) VALUES (?, ?)',
      [followerId, followingId]
    );

    await createNotification({
      userId: followingId,
      type: 'follow',
      title: 'New Follower',
      message: 'A farmer started following your profile on AgroWatch.',
      link: `/farmer/${followerId}`
    });

    res.json({ message: 'Followed', isFollowing: true });

  } catch (error) {
    console.error('Follow error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
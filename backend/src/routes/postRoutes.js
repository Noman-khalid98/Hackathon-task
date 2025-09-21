const express = require('express');
const router = express.Router();
const ensureAuthenticated = require('../middlewares/authMiddleware');
const {
  createPost,
  getAllPosts,
  getPostById,
  updatePost,
  deletePost,
  toggleLike,
  addComment,
  deleteComment,
  generateAIDraft
} = require('../controllers/postController');

// AI Draft generation (no auth required for demo)
router.post('/ai-draft', generateAIDraft);

// All other routes require authentication
router.use(ensureAuthenticated);

// Post CRUD operations
router.post('/', createPost);
router.get('/', getAllPosts);
router.get('/:id', getPostById);
router.put('/:id', updatePost);
router.delete('/:id', deletePost);

// Like/Unlike post
router.post('/:id/like', toggleLike);

// Comment operations
router.post('/:id/comment', addComment);
router.delete('/:id/comment/:commentId', deleteComment);

module.exports = router;

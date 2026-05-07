const express = require('express');
const router = express.Router();
const { analyzeUrl } = require('../controllers/analyzeController');
const { authMiddleware } = require('../middleware/authMiddleware');

// POST /api/analyze
router.post('/', authMiddleware, analyzeUrl);

module.exports = router;

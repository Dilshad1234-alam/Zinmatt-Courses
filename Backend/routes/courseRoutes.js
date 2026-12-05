const express = require('express');
const {
  getPublicCourses,
  getPublicCourseBySlug,
} = require('../controllers/courseController');

const router = express.Router();

router.get('/', getPublicCourses);
router.get('/:slug', getPublicCourseBySlug);

module.exports = router;

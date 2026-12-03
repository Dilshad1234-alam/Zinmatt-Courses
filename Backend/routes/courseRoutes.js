const express = require('express');
const { getPublicCourses } = require('../controllers/courseController');

const router = express.Router();

router.get('/', getPublicCourses);

module.exports = router;

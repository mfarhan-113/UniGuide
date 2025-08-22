const express = require('express');
const router = express.Router();
const { Scholarship, University } = require('../models');

router.get('/', async (req, res) => {
  try {
    const scholarships = await Scholarship.findAll({
      include: [{ model: University }]
    });
    res.json(scholarships);
  } catch (error) {
    res.status(500).json({ 
      message: 'Error fetching scholarships', 
      error: error.message 
    });
  }
});

module.exports = router;
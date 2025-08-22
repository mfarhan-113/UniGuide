const express = require('express');
const router = express.Router();
const { University, Program, Scholarship } = require('../models');

router.get('/', async (req, res) => {
  try {
    const universities = await University.findAll({
      include: [
        { model: Program },
        { model: Scholarship }
      ]
    });
    res.json(universities);
  } catch (error) {
    res.status(500).json({ 
      message: 'Error fetching universities', 
      error: error.message 
    });
  }
});

module.exports = router;
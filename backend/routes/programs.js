const express = require('express');
const router = express.Router();
const { Program, University } = require('../models');

router.get('/', async (req, res) => {
  try {
    const programs = await Program.findAll({
      include: [{ model: University }]
    });
    res.json(programs);
  } catch (error) {
    res.status(500).json({ 
      message: 'Error fetching programs', 
      error: error.message 
    });
  }
});

module.exports = router;
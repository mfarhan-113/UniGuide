const University = require('../models/University');
const Program = require('../models/Program');

exports.getAllUniversities = async (req, res) => {
  try {
    const universities = await University.findAll({
      include: [Program]
    });
    res.json(universities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUniversityById = async (req, res) => {
  try {
    const university = await University.findByPk(req.params.id, {
      include: [Program]
    });
    if (!university) {
      return res.status(404).json({ message: 'University not found' });
    }
    res.json(university);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const Scholarship = require('../models/Scholarship');
const University = require('../models/University');

exports.getAllScholarships = async (req, res) => {
  try {
    const scholarships = await Scholarship.findAll({
      include: [University]
    });
    res.json(scholarships);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getScholarshipsByUniversity = async (req, res) => {
  try {
    const scholarships = await Scholarship.findAll({
      where: { UniversityId: req.params.universityId },
      include: [University]
    });
    
    if (scholarships.length === 0) {
      return res.status(404).json({ message: 'No scholarships found for this university' });
    }
    
    res.json(scholarships);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createScholarship = async (req, res) => {
  try {
    const { name, type, UniversityId } = req.body;
    
    // Validate university exists
    const university = await University.findByPk(UniversityId);
    if (!university) {
      return res.status(400).json({ message: 'University not found' });
    }
    
    const newScholarship = await Scholarship.create({ 
      name, 
      type,
      UniversityId 
    });
    
    res.status(201).json(newScholarship);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateScholarship = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type, UniversityId } = req.body;
    
    const scholarship = await Scholarship.findByPk(id);
    
    if (!scholarship) {
      return res.status(404).json({ message: 'Scholarship not found' });
    }
    
    // If UniversityId is provided, validate it
    if (UniversityId) {
      const university = await University.findByPk(UniversityId);
      if (!university) {
        return res.status(400).json({ message: 'University not found' });
      }
    }
    
    await scholarship.update({ 
      name: name || scholarship.name, 
      type: type || scholarship.type,
      UniversityId: UniversityId || scholarship.UniversityId 
    });
    
    res.json(scholarship);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteScholarship = async (req, res) => {
  try {
    const { id } = req.params;
    
    const scholarship = await Scholarship.findByPk(id);
    
    if (!scholarship) {
      return res.status(404).json({ message: 'Scholarship not found' });
    }
    
    await scholarship.destroy();
    
    res.json({ message: 'Scholarship deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
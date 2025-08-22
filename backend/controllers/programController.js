const Program = require('../models/Program');
const University = require('../models/University');

exports.getAllPrograms = async (req, res) => {
  try {
    const programs = await Program.findAll({
      include: [University]
    });
    res.json(programs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProgramsByUniversity = async (req, res) => {
  try {
    const programs = await Program.findAll({
      where: { UniversityId: req.params.universityId },
      include: [University]
    });
    
    if (programs.length === 0) {
      return res.status(404).json({ message: 'No programs found for this university' });
    }
    
    res.json(programs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createProgram = async (req, res) => {
  try {
    const { name, UniversityId } = req.body;
    
    // Validate university exists
    const university = await University.findByPk(UniversityId);
    if (!university) {
      return res.status(400).json({ message: 'University not found' });
    }
    
    const newProgram = await Program.create({ 
      name, 
      UniversityId 
    });
    
    res.status(201).json(newProgram);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateProgram = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, UniversityId } = req.body;
    
    const program = await Program.findByPk(id);
    
    if (!program) {
      return res.status(404).json({ message: 'Program not found' });
    }
    
    // If UniversityId is provided, validate it
    if (UniversityId) {
      const university = await University.findByPk(UniversityId);
      if (!university) {
        return res.status(400).json({ message: 'University not found' });
      }
    }
    
    await program.update({ 
      name: name || program.name, 
      UniversityId: UniversityId || program.UniversityId 
    });
    
    res.json(program);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteProgram = async (req, res) => {
  try {
    const { id } = req.params;
    
    const program = await Program.findByPk(id);
    
    if (!program) {
      return res.status(404).json({ message: 'Program not found' });
    }
    
    await program.destroy();
    
    res.json({ message: 'Program deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
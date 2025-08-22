const path = require('path');

// Import data from initialData
const { universities, scholarships } = require('../data/initialData');

// Import models
const { 
  University, 
  Program, 
  Scholarship, 
  sequelize 
} = require('../models');

// Database initialization function
async function initializeDatabase() {
  try {
    // Don't force database recreation, just sync models
    await sequelize.sync({ force: false });
    
    console.log('Syncing database and updating records...');
    
    // Check if universities exist
    const universityCount = await University.count();
    
    if (universityCount === 0) {
      // If database is empty, create new records
      console.log('Database is empty. Creating initial data...');
      
      // Create universities
      for (const uniData of universities) {
        const university = await University.create({
          name: uniData.name,
          requirements: JSON.stringify(uniData.requirements || {}),
          contact: JSON.stringify(uniData.contact || {}),
          budget: uniData.budget,
          tier: uniData.tier
        });

        // Create programs for this university
        if (uniData.programs) {
          for (const programName of uniData.programs) {
            await Program.create({
              name: programName,
              UniversityId: university.id
            });
          }
        }
      }

      // Create scholarships
      for (const uniScholarship of scholarships) {
        const university = await University.findOne({ 
          where: { name: uniScholarship.name } 
        });

        if (university) {
          for (const scholarship of uniScholarship.scholarships) {
            await Scholarship.create({
              name: scholarship.name,
              type: scholarship.type,
              UniversityId: university.id
            });
          }
        }
      }
      
      console.log('Database populated with initial data successfully');
    } else {
      // If records exist, update them with the latest data
      console.log('Updating existing university records with new budget values...');
      
      for (const uniData of universities) {
        // Find the university by name
        const [university] = await University.findOrCreate({
          where: { name: uniData.name },
          defaults: {
            requirements: JSON.stringify(uniData.requirements || {}),
            contact: JSON.stringify(uniData.contact || {}),
            budget: uniData.budget,
            tier: uniData.tier
          }
        });
        
        // Update the budget value
        if (university) {
          await university.update({
            budget: uniData.budget,
            requirements: JSON.stringify(uniData.requirements || {}),
            contact: JSON.stringify(uniData.contact || {})
          });
          console.log(`Updated ${university.name} budget to: ${uniData.budget}`);
        }
      }
      
      console.log('University records updated successfully');
    }
    
    console.log('Database ready');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}

module.exports = {
  initializeDatabase
};
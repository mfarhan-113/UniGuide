const { Sequelize } = require('sequelize');
const path = require('path');

// Initialize Sequelize
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '../uniguide.sqlite'),
  logging: false
});

// Import models
const University = require('./University');
const Program = require('./Program');
const Scholarship = require('./Scholarship');
const User = require('./User');

// Initialize models
University.init(sequelize);
Program.init(sequelize);
Scholarship.init(sequelize);
User.init(sequelize);

// Define associations
University.associate({ Program, Scholarship });
Program.associate({ University });
Scholarship.associate({ University });
User.associate({ University, Program, Scholarship });

module.exports = {
  sequelize,
  University,
  Program,
  Scholarship,
  User,
  models: {
    University,
    Program,
    Scholarship,
    User
  }
};
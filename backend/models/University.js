const { Model, DataTypes } = require('sequelize');

class University extends Model {
  static init(sequelize) {
    return super.init({
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
      },
      requirements: {
        type: DataTypes.TEXT,
        get() {
          const rawValue = this.getDataValue('requirements');
          return rawValue ? JSON.parse(rawValue) : {};
        },
        set(value) {
          this.setDataValue('requirements', JSON.stringify(value));
        }
      },
      contact: {
        type: DataTypes.TEXT,
        get() {
          const rawValue = this.getDataValue('contact');
          return rawValue ? JSON.parse(rawValue) : {};
        },
        set(value) {
          this.setDataValue('contact', JSON.stringify(value));
        }
      },
      budget: {
        type: DataTypes.STRING
      },
      tier: {
        type: DataTypes.STRING
      }
    }, {
      sequelize,
      modelName: 'University',
      tableName: 'universities'
    });
  }

  static associate(models) {
    this.hasMany(models.Program, { foreignKey: 'UniversityId' });
    this.hasMany(models.Scholarship, { foreignKey: 'UniversityId' });
  }
}

module.exports = University;
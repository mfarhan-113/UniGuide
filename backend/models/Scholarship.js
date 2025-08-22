const { Model, DataTypes } = require('sequelize');

class Scholarship extends Model {
  static init(sequelize) {
    return super.init({
      name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      type: {
        type: DataTypes.STRING
      }
    }, {
      sequelize,
      modelName: 'Scholarship',
      tableName: 'scholarships'
    });
  }

  static associate(models) {
    this.belongsTo(models.University, { foreignKey: 'UniversityId' });
  }
}

module.exports = Scholarship;
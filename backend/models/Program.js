const { Model, DataTypes } = require('sequelize');

class Program extends Model {
  static init(sequelize) {
    return super.init({
      name: {
        type: DataTypes.STRING,
        allowNull: false
      }
    }, {
      sequelize,
      modelName: 'Program',
      tableName: 'programs'
    });
  }

  static associate(models) {
    this.belongsTo(models.University, { foreignKey: 'UniversityId' });
  }
}

module.exports = Program;
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');

const Subject = sequelize.define('Subject', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  deadline: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  difficulty: {
    type: DataTypes.INTEGER, // 1 to 10
    allowNull: false,
    validate: { min: 1, max: 10 }
  },
  estimatedHours: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  completedHours: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  }
});

User.hasMany(Subject, { foreignKey: 'userId' });
Subject.belongsTo(User, { foreignKey: 'userId' });

module.exports = Subject;

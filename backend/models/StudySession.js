const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Subject = require('./Subject');

const StudySession = sequelize.define('StudySession', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  allocatedHours: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  completed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  subjectId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: Subject,
      key: 'id'
    }
  }
});

Subject.hasMany(StudySession, { foreignKey: 'subjectId', onDelete: 'CASCADE' });
StudySession.belongsTo(Subject, { foreignKey: 'subjectId' });

module.exports = StudySession;

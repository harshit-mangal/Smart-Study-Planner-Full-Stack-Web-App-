const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  resetOtp: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  resetOtpExpires: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  isGuest: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  hoursPerDay: {
    type: DataTypes.FLOAT,
    defaultValue: 4,
  },
  maxSessionHours: {
    type: DataTypes.FLOAT,
    defaultValue: 2,
  },
  skipWeekends: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
});

module.exports = User;

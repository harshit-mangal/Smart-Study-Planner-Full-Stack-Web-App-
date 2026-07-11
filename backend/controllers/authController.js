const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    let user = await User.findOne({ where: { email } });
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    const payload = { id: user.id };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });

    res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const payload = { id: user.id };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });

    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.me = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password', 'resetOtp', 'resetOtpExpires'] },
    });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetOtp = otp;
    user.resetOtpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await user.save();

    // Create a test account if not configured
    let testAccount = await nodemailer.createTestAccount();
    const transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });

    const info = await transporter.sendMail({
      from: '"Smart Planner" <noreply@smartplanner.com>',
      to: email,
      subject: 'Password Reset OTP',
      text: `Your password reset OTP is: ${otp}. It will expire in 10 minutes.`,
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));

    res.json({ 
      message: 'OTP sent to email. Check backend console for preview URL.', 
      previewUrl: nodemailer.getTestMessageUrl(info) 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error sending OTP' });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const user = await User.findOne({ where: { email, resetOtp: otp } });

    if (!user) {
      return res.status(400).json({ message: 'Invalid OTP or email' });
    }

    if (user.resetOtpExpires < new Date()) {
      return res.status(400).json({ message: 'OTP has expired' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.resetOtp = null;
    user.resetOtpExpires = null;
    await user.save();

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during password reset' });
  }
};

exports.updatePreferences = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    const { hoursPerDay, maxSessionHours, skipWeekends, name } = req.body;

    if (name !== undefined) user.name = name;
    if (hoursPerDay !== undefined) user.hoursPerDay = hoursPerDay;
    if (maxSessionHours !== undefined) user.maxSessionHours = maxSessionHours;
    if (skipWeekends !== undefined) user.skipWeekends = skipWeekends;

    await user.save();

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      isGuest: user.isGuest,
      hoursPerDay: user.hoursPerDay,
      maxSessionHours: user.maxSessionHours,
      skipWeekends: user.skipWeekends,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating preferences' });
  }
};

exports.guest = async (req, res) => {
  try {
    const guestId = Math.random().toString(36).substring(2, 9);
    const guestEmail = `guest_${guestId}@studyplanner.local`;
    const guestName = `Guest ${guestId.toUpperCase()}`;

    const tempPassword = Math.random().toString(36).substring(2, 15);
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(tempPassword, salt);

    const user = await User.create({
      name: guestName,
      email: guestEmail,
      password: hashedPassword,
      isGuest: true,
    });

    const payload = { id: user.id };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });

    res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        isGuest: user.isGuest,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during guest sign in' });
  }
};

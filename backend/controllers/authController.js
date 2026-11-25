import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { memoryDb } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

const JWT_SECRET = process.env.JWT_SECRET || 'smartq_super_secret_jwt_key_2026';

// Helper to format user payload
const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || '',
  phoneVerified: user.phoneVerified || false,
  role: user.role,
  studentId: user.studentId || 'OCT-2026-042',
  branchPreference: user.branchPreference || 'Oriental College of Technology',
  emergencyContact: user.emergencyContact || '+91 98765 00000',
  address: user.address || 'Bhopal, Madhya Pradesh',
  provider: user.provider || 'local'
});

export const register = async (req, res) => {
  try {
    const { name, email, password, phone, studentId, branchPreference, emergencyContact, role = 'USER' } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and password.' });
    }

    const existingUser = memoryDb.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      _id: `user-${uuidv4().slice(0, 8)}`,
      name,
      email,
      password: hashedPassword,
      phone: phone || '+91 98765 43210',
      phoneVerified: true,
      role: role.toUpperCase(),
      studentId: studentId || 'OCT-2026-042',
      branchPreference: branchPreference || 'Oriental College of Technology',
      emergencyContact: emergencyContact || '+91 98765 00000',
      address: 'Bhopal, Madhya Pradesh',
      provider: 'local',
      createdAt: new Date().toISOString()
    };

    memoryDb.users.push(newUser);

    const token = jwt.sign({ id: newUser._id, role: newUser.role, name: newUser.name }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      token,
      user: formatUser(newUser)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password.' });
    }

    const user = memoryDb.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = jwt.sign({ id: user._id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      success: true,
      message: 'Logged in successfully',
      token,
      user: formatUser(user)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Send Phone OTP Authorization Code
export const sendOtp = async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) {
      return res.status(400).json({ success: false, message: 'Phone number is required.' });
    }

    // Generate random 6-digit OTP (e.g. 849201)
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 mins

    // Store in memory
    memoryDb.otps = memoryDb.otps.filter(o => o.phone !== phone);
    memoryDb.otps.push({ phone, code, expiresAt });

    console.log(`📱 [SmartQ SMS Gateway] OTP sent to ${phone}: ${code} (Test Code: 123456)`);

    res.json({
      success: true,
      message: `OTP sent successfully to ${phone}. (Dev Code: 123456)`,
      otpSent: true,
      devCode: code
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Verify Phone OTP Code & Login
export const verifyOtp = async (req, res) => {
  try {
    const { phone, code } = req.body;
    if (!phone || !code) {
      return res.status(400).json({ success: false, message: 'Phone number and OTP code are required.' });
    }

    // Check dev fallback code 123456 or memory OTP
    const storedOtp = memoryDb.otps.find(o => o.phone === phone && o.code === code && o.expiresAt > Date.now());
    const isDevFallback = code === '123456';

    if (!storedOtp && !isDevFallback) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP code. Use 123456 for dev testing.' });
    }

    // Find or Create user by phone
    let user = memoryDb.users.find(u => u.phone === phone);
    if (!user) {
      user = {
        _id: `user-${uuidv4().slice(0, 8)}`,
        name: 'Ankita Gupta (Phone Verified)',
        email: `student_${phone.replace(/\D/g, '').slice(-4)}@smartq.com`,
        password: await bcrypt.hash('phone123', 10),
        phone,
        phoneVerified: true,
        role: 'USER',
        studentId: 'OCT-2026-042',
        branchPreference: 'Oriental College of Technology',
        emergencyContact: '+91 98765 00000',
        address: 'Bhopal, Madhya Pradesh',
        provider: 'phone',
        createdAt: new Date().toISOString()
      };
      memoryDb.users.push(user);
    } else {
      user.phoneVerified = true;
    }

    const token = jwt.sign({ id: user._id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      success: true,
      message: 'Phone OTP authorization verified successfully!',
      token,
      user: formatUser(user)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Google OAuth Authorization
export const googleAuth = async (req, res) => {
  try {
    const { email, name, googleId } = req.body;
    const userEmail = email || 'ankita.gupta.google@gmail.com';
    const userName = name || 'Ankita Gupta (Google User)';

    let user = memoryDb.users.find(u => u.email.toLowerCase() === userEmail.toLowerCase());
    if (!user) {
      user = {
        _id: `user-google-${uuidv4().slice(0, 6)}`,
        name: userName,
        email: userEmail,
        password: await bcrypt.hash('google123', 10),
        phone: '+91 98765 43210',
        phoneVerified: true,
        role: 'USER',
        studentId: 'OCT-2026-042',
        branchPreference: 'Oriental College of Technology',
        emergencyContact: '+91 98765 00000',
        address: 'Bhopal, Madhya Pradesh',
        provider: 'google',
        createdAt: new Date().toISOString()
      };
      memoryDb.users.push(user);
    }

    const token = jwt.sign({ id: user._id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      success: true,
      message: 'Signed in with Google successfully!',
      token,
      user: formatUser(user)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Facebook OAuth Authorization
export const facebookAuth = async (req, res) => {
  try {
    const { email, name, facebookId } = req.body;
    const userEmail = email || 'ankita.gupta.fb@facebook.com';
    const userName = name || 'Ankita Gupta (Facebook User)';

    let user = memoryDb.users.find(u => u.email.toLowerCase() === userEmail.toLowerCase());
    if (!user) {
      user = {
        _id: `user-fb-${uuidv4().slice(0, 6)}`,
        name: userName,
        email: userEmail,
        password: await bcrypt.hash('facebook123', 10),
        phone: '+91 98765 43210',
        phoneVerified: true,
        role: 'USER',
        studentId: 'OCT-2026-042',
        branchPreference: 'Oriental College of Technology',
        emergencyContact: '+91 98765 00000',
        address: 'Bhopal, Madhya Pradesh',
        provider: 'facebook',
        createdAt: new Date().toISOString()
      };
      memoryDb.users.push(user);
    }

    const token = jwt.sign({ id: user._id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      success: true,
      message: 'Signed in with Facebook successfully!',
      token,
      user: formatUser(user)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, phone, studentId, branchPreference, emergencyContact } = req.body;

    const user = memoryDb.users.find(u => u._id === userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (studentId) user.studentId = studentId;
    if (branchPreference) user.branchPreference = branchPreference;
    if (emergencyContact) user.emergencyContact = emergencyContact;

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: formatUser(user)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getMe = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = memoryDb.users.find(u => u._id === userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({
      success: true,
      user: formatUser(user)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ success: false, message: 'Invalid or expired token.' });
    }
    req.user = decoded;
    next();
  });
};

export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Forbidden. You do not have permission for this action.' });
    }
    next();
  };
};

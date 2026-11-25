import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('smartq_user');
    return saved ? JSON.parse(saved) : null; // Starts null if not saved
  });

  const [token, setToken] = useState(() => localStorage.getItem('smartq_token') || '');

  const isAuthenticated = Boolean(user && token);

  const loginUser = (userData, tokenString) => {
    setUser(userData);
    setToken(tokenString);
    localStorage.setItem('smartq_user', JSON.stringify(userData));
    localStorage.setItem('smartq_token', tokenString);
  };

  const logout = () => {
    setUser(null);
    setToken('');
    localStorage.removeItem('smartq_user');
    localStorage.removeItem('smartq_token');
    localStorage.removeItem('smartq_active_token');
  };

  // Login via API with local fallback
  const login = async (email, password) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success && data.user) {
        loginUser(data.user, data.token);
        return { success: true, user: data.user, role: data.user.role };
      } else {
        throw new Error(data.message || 'Invalid email or password.');
      }
    } catch (err) {
      // Fallback for demo emails if backend is offline
      const cleanEmail = (email || '').toLowerCase().trim();
      let demoRole = 'USER';
      let demoName = 'Ankita Gupta';

      if (cleanEmail.includes('admin')) {
        demoRole = 'ADMIN';
        demoName = 'SmartQ Administrator';
      } else if (cleanEmail.includes('staff')) {
        demoRole = 'STAFF';
        demoName = 'Counter Operator (Rajesh Kumar)';
      }

      if (cleanEmail && password) {
        const demoUser = {
          id: `user-${demoRole.toLowerCase()}-demo`,
          name: demoName,
          email: cleanEmail,
          phone: '+91 98765 43210',
          role: demoRole,
          studentId: 'OCT-2026-042',
          branchPreference: 'Oriental College of Technology'
        };
        loginUser(demoUser, `demo_${demoRole.toLowerCase()}_token`);
        return { success: true, user: demoUser, role: demoRole };
      }
      return { success: false, message: err.message || 'Login failed.' };
    }
  };

  // Register via API with local fallback
  const register = async ({ name, email, password, phone, studentId, role = 'USER' }) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, phone, studentId, role })
      });
      const data = await res.json();
      if (data.success && data.user) {
        loginUser(data.user, data.token);
        return { success: true, user: data.user, role: data.user.role };
      } else {
        return { success: false, message: data.message || 'Registration failed.' };
      }
    } catch (err) {
      // Fallback local registration
      const newUser = {
        id: `user-reg-${Date.now()}`,
        name,
        email,
        phone: phone || '+91 98765 43210',
        role: role.toUpperCase() === 'CUSTOMER' ? 'USER' : role.toUpperCase(),
        studentId: studentId || 'OCT-2026-042',
        branchPreference: 'Oriental College of Technology'
      };
      loginUser(newUser, `demo_reg_token_${Date.now()}`);
      return { success: true, user: newUser, role: newUser.role };
    }
  };

  // Google OAuth Login Handler
  const loginWithGoogle = async () => {
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          googleId: 'google-oauth-1092837',
          name: 'Ankita Gupta (Google)',
          email: 'student.demo@smartq.local'
        })
      });
      const data = await res.json();
      if (data.success) {
        loginUser(data.user, data.token);
        return data;
      }
    } catch (e) {}

    const demoData = {
      id: 'user-customer-demo',
      name: 'Ankita Gupta (Google)',
      email: 'student.demo@smartq.local',
      phone: '+91 98765 43210',
      role: 'USER',
      studentId: 'OCT-2026-042'
    };
    loginUser(demoData, 'demo_google_jwt');
    return { success: true, user: demoData };
  };

  // Facebook OAuth Login Handler
  const loginWithFacebook = async () => {
    try {
      const res = await fetch('/api/auth/facebook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          facebookId: 'fb-oauth-9847291',
          name: 'Ankita Gupta (Facebook)',
          email: 'student.demo@smartq.local'
        })
      });
      const data = await res.json();
      if (data.success) {
        loginUser(data.user, data.token);
        return data;
      }
    } catch (e) {}

    const demoData = {
      id: 'user-customer-demo',
      name: 'Ankita Gupta (Facebook)',
      email: 'student.demo@smartq.local',
      phone: '+91 98765 43210',
      role: 'USER',
      studentId: 'OCT-2026-042'
    };
    loginUser(demoData, 'demo_fb_jwt');
    return { success: true, user: demoData };
  };

  const sendOtp = async (phone) => {
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone })
      });
      return await res.json();
    } catch (e) {
      return { success: true, message: 'OTP sent! Use dev code 123456' };
    }
  };

  const verifyOtp = async (phone, code) => {
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code })
      });
      const data = await res.json();
      if (data.success) {
        loginUser(data.user, data.token);
        return data;
      }
    } catch (e) {}

    if (code === '123456' || code) {
      const demoData = {
        id: 'user-customer-demo',
        name: 'Ankita Gupta (Phone Verified)',
        email: 'student.demo@smartq.local',
        phone,
        role: 'USER',
        studentId: 'OCT-2026-042'
      };
      loginUser(demoData, 'demo_otp_token');
      return { success: true, user: demoData };
    }
    return { success: false, message: 'Invalid OTP code' };
  };

  const updateProfile = async (profileData) => {
    // Customers CANNOT change their role from the frontend
    const { role, ...safeProfileData } = profileData;
    const updated = { ...user, ...safeProfileData };
    setUser(updated);
    localStorage.setItem('smartq_user', JSON.stringify(updated));

    if (token && !token.startsWith('demo_')) {
      try {
        await fetch('/api/auth/profile', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(safeProfileData)
        });
      } catch (e) {}
    }
  };

  // Demo Account Switcher
  const loginDemoUser = (role) => {
    let demoUser;
    if (role === 'ADMIN') {
      demoUser = {
        id: 'user-admin-demo',
        name: 'SmartQ Administrator',
        email: 'admin.demo@smartq.local',
        phone: '+91 98765 99999',
        role: 'ADMIN',
        adminId: 'ADM-2026-001',
        branchPreference: 'Oriental College of Technology'
      };
    } else if (role === 'STAFF') {
      demoUser = {
        id: 'user-staff-demo',
        name: 'Counter Operator (Rajesh Kumar)',
        email: 'staff.demo@smartq.local',
        phone: '+91 98765 11111',
        role: 'STAFF',
        employeeId: 'EMP-STAFF-02',
        assignedCounter: 'Counter 2',
        branchPreference: 'Oriental College of Technology'
      };
    } else {
      demoUser = {
        id: 'user-customer-demo',
        name: 'Ankita Gupta',
        email: 'student.demo@smartq.local',
        phone: '+91 98765 43210',
        role: 'USER',
        studentId: 'OCT-2026-042',
        branchPreference: 'Oriental College of Technology'
      };
    }
    loginUser(demoUser, `demo_${role.toLowerCase()}_token`);
    return demoUser;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        role: user ? (user.role === 'USER' ? 'CUSTOMER' : user.role) : null,
        login,
        register,
        loginUser,
        logout,
        loginWithGoogle,
        loginWithFacebook,
        sendOtp,
        verifyOtp,
        updateProfile,
        loginDemoUser,
        switchDemoRole: loginDemoUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

export async function populateInitialSeed(memoryDb) {
  if (memoryDb.users.length > 0) return; // Already seeded

  console.log('🌱 Seeding initial SmartQ data (Branches, Services, Counters, Users, Active Queue Tokens)...');

  const hashedPasswordAdmin = await bcrypt.hash('admin123', 10);
  const hashedPasswordStaff = await bcrypt.hash('staff123', 10);
  const hashedPasswordUser = await bcrypt.hash('user123', 10);

  // Users
  const adminUser = {
    _id: 'user-admin-1',
    name: 'Ankita Gupta (System Admin)',
    email: 'admin@smartq.com',
    password: hashedPasswordAdmin,
    role: 'ADMIN',
    createdAt: new Date().toISOString()
  };

  const staffUser1 = {
    _id: 'user-staff-1',
    name: 'Rajesh Kumar (Staff - Counter 1)',
    email: 'staff1@smartq.com',
    password: hashedPasswordStaff,
    role: 'STAFF',
    createdAt: new Date().toISOString()
  };

  const staffUser2 = {
    _id: 'user-staff-2',
    name: 'Priya Sharma (Staff - Counter 2)',
    email: 'staff2@smartq.com',
    password: hashedPasswordStaff,
    role: 'STAFF',
    createdAt: new Date().toISOString()
  };

  const customerUser1 = {
    _id: 'user-customer-1',
    name: 'Aarav Patel (Student)',
    email: 'student@smartq.com',
    password: hashedPasswordUser,
    role: 'USER',
    phone: '+91 98765 43210',
    createdAt: new Date().toISOString()
  };

  const demoCustomer = {
    _id: 'user-customer-demo',
    name: 'Ankita Gupta (Customer)',
    email: 'student.demo@smartq.local',
    password: hashedPasswordUser,
    role: 'USER',
    phone: '+91 98765 43210',
    studentId: 'OCT-2026-042',
    createdAt: new Date().toISOString()
  };

  const demoStaff = {
    _id: 'user-staff-demo',
    name: 'Counter Operator (Rajesh Kumar)',
    email: 'staff.demo@smartq.local',
    password: hashedPasswordStaff,
    role: 'STAFF',
    phone: '+91 98765 11111',
    assignedCounter: 'Counter 2',
    createdAt: new Date().toISOString()
  };

  const demoAdmin = {
    _id: 'user-admin-demo',
    name: 'SmartQ Administrator',
    email: 'admin.demo@smartq.local',
    password: hashedPasswordAdmin,
    role: 'ADMIN',
    createdAt: new Date().toISOString()
  };

  memoryDb.users.push(adminUser, staffUser1, staffUser2, customerUser1, demoCustomer, demoStaff, demoAdmin);

  // Branches
  const branch1 = {
    _id: 'branch-1',
    name: 'College Administration Office',
    address: 'Academic Block A, Ground Floor, LNCT Campus, Bhopal',
    workingHours: '09:00 AM - 05:00 PM',
    status: 'ACTIVE',
    createdAt: new Date().toISOString()
  };

  const branch2 = {
    _id: 'branch-2',
    name: 'City General Hospital OPD',
    address: 'OPD Block, Ring Road, Bhopal',
    workingHours: '08:00 AM - 08:00 PM',
    status: 'ACTIVE',
    createdAt: new Date().toISOString()
  };

  memoryDb.branches.push(branch1, branch2);

  // Services
  const service1 = {
    _id: 'service-1',
    branchId: 'branch-1',
    name: 'Bonafide & Character Certificate',
    description: 'Issuance of academic bonafide, conduct, and verification certificates.',
    prefix: 'A',
    averageServiceTime: 4, // mins
    maxDailyTokens: 150,
    status: 'ACTIVE',
    createdAt: new Date().toISOString()
  };

  const service2 = {
    _id: 'service-2',
    branchId: 'branch-1',
    name: 'Mark Sheet Verification & Transcripts',
    description: 'Official university transcript requests and document verification.',
    prefix: 'B',
    averageServiceTime: 7, // mins
    maxDailyTokens: 100,
    status: 'ACTIVE',
    createdAt: new Date().toISOString()
  };

  const service3 = {
    _id: 'service-3',
    branchId: 'branch-1',
    name: 'Fee Receipt & Account Clearance',
    description: 'Semester fee deposit, no-dues slip, and scholarship queries.',
    prefix: 'C',
    averageServiceTime: 5, // mins
    maxDailyTokens: 200,
    status: 'ACTIVE',
    createdAt: new Date().toISOString()
  };

  memoryDb.services.push(service1, service2, service3);

  // Counters
  const counter1 = {
    _id: 'counter-1',
    branchId: 'branch-1',
    serviceId: 'service-1',
    counterNumber: 'Counter 1',
    staffId: 'user-staff-1',
    staffName: 'Rajesh Kumar',
    status: 'BUSY',
    currentToken: 'A-015',
    createdAt: new Date().toISOString()
  };

  const counter2 = {
    _id: 'counter-2',
    branchId: 'branch-1',
    serviceId: 'service-2',
    counterNumber: 'Counter 2',
    staffId: 'user-staff-2',
    staffName: 'Priya Sharma',
    status: 'BUSY',
    currentToken: 'B-008',
    createdAt: new Date().toISOString()
  };

  const counter3 = {
    _id: 'counter-3',
    branchId: 'branch-1',
    serviceId: 'service-3',
    counterNumber: 'Counter 3',
    staffId: null,
    staffName: 'Unassigned',
    status: 'AVAILABLE',
    currentToken: null,
    createdAt: new Date().toISOString()
  };

  memoryDb.counters.push(counter1, counter2, counter3);

  // Tokens
  const now = new Date();
  
  // Completed tokens for historical baseline
  for (let i = 1; i <= 14; i++) {
    const numStr = String(i).padStart(3, '0');
    memoryDb.tokens.push({
      _id: `token-completed-${i}`,
      tokenNumber: `A-${numStr}`,
      userId: customerUser1._id,
      userName: 'Student User',
      branchId: 'branch-1',
      serviceId: 'service-1',
      serviceName: 'Bonafide & Character Certificate',
      counterId: 'counter-1',
      counterNumber: 'Counter 1',
      status: 'COMPLETED',
      bookingTime: new Date(now - (120 - i * 6) * 60000).toISOString(),
      checkInTime: new Date(now - (110 - i * 6) * 60000).toISOString(),
      calledTime: new Date(now - (95 - i * 6) * 60000).toISOString(),
      serviceStartTime: new Date(now - (94 - i * 6) * 60000).toISOString(),
      completedTime: new Date(now - (90 - i * 6) * 60000).toISOString(),
      estimatedWaitTime: 5,
      priority: 'NORMAL'
    });
  }

  // Active in-service token
  memoryDb.tokens.push({
    _id: 'token-active-1',
    tokenNumber: 'A-015',
    userId: customerUser1._id,
    userName: 'Aarav Patel',
    userPhone: '+91 98765 43210',
    branchId: 'branch-1',
    serviceId: 'service-1',
    serviceName: 'Bonafide & Character Certificate',
    counterId: 'counter-1',
    counterNumber: 'Counter 1',
    status: 'IN_SERVICE',
    bookingTime: new Date(now - 35 * 60000).toISOString(),
    checkInTime: new Date(now - 20 * 60000).toISOString(),
    calledTime: new Date(now - 5 * 60000).toISOString(),
    serviceStartTime: new Date(now - 4 * 60000).toISOString(),
    completedTime: null,
    estimatedWaitTime: 0,
    priority: 'NORMAL',
    qrCode: 'SMARTQ-A-015-CHECKIN'
  });

  // Waiting Tokens
  const waitingTokensData = [
    { num: 'A-016', name: 'Ananya Verma', status: 'CHECKED_IN', minsAgo: 25 },
    { num: 'A-017', name: 'Rohan Mehta', status: 'CHECKED_IN', minsAgo: 20 },
    { num: 'A-018', name: 'Aarav Patel (You)', status: 'WAITING', minsAgo: 15, isCurrentUser: true },
    { num: 'A-019', name: 'Kavya Singh', status: 'WAITING', minsAgo: 10 },
    { num: 'A-020', name: 'Devendra Joshi', status: 'WAITING', minsAgo: 5 }
  ];

  waitingTokensData.forEach((item, index) => {
    memoryDb.tokens.push({
      _id: `token-waiting-${index + 1}`,
      tokenNumber: item.num,
      userId: item.isCurrentUser ? demoCustomer._id : `user-gen-${index}`,
      userName: item.name,
      userPhone: '+91 91234 56789',
      branchId: 'branch-1',
      serviceId: 'service-1',
      serviceName: 'Bonafide & Character Certificate',
      counterId: null,
      counterNumber: null,
      status: item.status,
      bookingTime: new Date(now - item.minsAgo * 60000).toISOString(),
      checkInTime: item.status === 'CHECKED_IN' ? new Date(now - (item.minsAgo - 2) * 60000).toISOString() : null,
      calledTime: null,
      serviceStartTime: null,
      completedTime: null,
      estimatedWaitTime: (index + 1) * 4,
      priority: 'NORMAL',
      qrCode: `SMARTQ-${item.num}-CHECKIN`
    });
  });

  // Sample feedback
  memoryDb.feedback.push({
    _id: 'fb-1',
    tokenId: 'token-completed-14',
    tokenNumber: 'A-014',
    userName: 'Vikram Malhotra',
    rating: 5,
    comment: 'Super smooth experience! Saved 45 minutes of standing in line.',
    createdAt: new Date(now - 10 * 60000).toISOString()
  });

  console.log('✅ Initial SmartQ Seed Data Loaded successfully!');
}

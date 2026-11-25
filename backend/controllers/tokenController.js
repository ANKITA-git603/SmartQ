import QRCode from 'qrcode';
import { v4 as uuidv4 } from 'uuid';
import { memoryDb } from '../config/db.js';
import { calculateEstimatedWaitTime } from '../services/predictionEngine.js';
import { emitQueueUpdate } from '../services/socketService.js';

export const bookToken = async (req, res) => {
  try {
    const { branchId, serviceId, priority = 'NORMAL' } = req.body;
    const userId = req.user ? req.user.id : 'user-guest';
    const userName = req.user ? req.user.name : (req.body.userName || 'Guest User');
    const userPhone = req.body.userPhone || '';

    if (!branchId || !serviceId) {
      return res.status(400).json({ success: false, message: 'branchId and serviceId are required.' });
    }

    const service = memoryDb.services.find(s => s._id === serviceId);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    // Determine sequence number
    const serviceTokens = memoryDb.tokens.filter(t => t.serviceId === serviceId);
    const sequenceNum = serviceTokens.length + 1;
    const prefix = service.prefix || 'Q';
    const tokenNumber = `${prefix}-${String(sequenceNum).padStart(3, '0')}`;

    // Count people ahead in WAITING or CHECKED_IN
    const peopleAhead = memoryDb.tokens.filter(
      t => t.serviceId === serviceId && (t.status === 'WAITING' || t.status === 'CHECKED_IN')
    ).length;

    // Count active counters
    const activeCounters = memoryDb.counters.filter(
      c => c.serviceId === serviceId && (c.status === 'BUSY' || c.status === 'AVAILABLE')
    ).length || 1;

    // Recent completed tokens for dynamic calculation
    const recentCompleted = memoryDb.tokens.filter(
      t => t.serviceId === serviceId && t.status === 'COMPLETED'
    );

    const waitMetrics = calculateEstimatedWaitTime({
      peopleAhead,
      avgServiceTimeMinutes: service.averageServiceTime || 5,
      activeCountersCount: activeCounters,
      recentCompletedTokens: recentCompleted,
      priority
    });

    const tokenId = `token-${uuidv4().slice(0, 8)}`;
    const qrDataString = JSON.stringify({ type: 'SMARTQ_CHECKIN', tokenId, tokenNumber });
    
    // Generate QR Data URL
    let qrDataUrl = '';
    try {
      qrDataUrl = await QRCode.toDataURL(qrDataString);
    } catch (e) {
      qrDataUrl = '';
    }

    const newToken = {
      _id: tokenId,
      tokenNumber,
      userId,
      userName,
      userPhone,
      branchId,
      serviceId,
      serviceName: service.name,
      counterId: null,
      counterNumber: null,
      status: 'BOOKED', // Default initial state
      bookingTime: new Date().toISOString(),
      checkInTime: null,
      calledTime: null,
      serviceStartTime: null,
      completedTime: null,
      estimatedWaitTime: waitMetrics.estimatedWaitMinutes,
      peopleAhead,
      priority,
      qrCode: qrDataString,
      qrDataUrl
    };

    memoryDb.tokens.push(newToken);

    // Record Queue Event
    memoryDb.queueEvents.push({
      _id: `evt-${uuidv4().slice(0, 8)}`,
      tokenId,
      eventType: 'BOOKED',
      timestamp: new Date().toISOString(),
      performedBy: userId
    });

    emitQueueUpdate({ branchId, serviceId, tokenId, action: 'BOOKED', tokenNumber });

    res.status(201).json({
      success: true,
      message: 'Token booked successfully',
      token: newToken,
      waitMetrics
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const checkInToken = async (req, res) => {
  try {
    const { id } = req.params;
    const cleanId = (id || '').trim().toUpperCase();
    const token = memoryDb.tokens.find(t => 
      t._id === id || 
      t._id.toUpperCase() === cleanId || 
      t.tokenNumber.toUpperCase() === cleanId
    );

    if (!token) {
      return res.status(404).json({ success: false, message: 'Token not found.' });
    }

    if (token.status === 'CHECKED_IN' || token.status === 'IN_SERVICE') {
      return res.status(400).json({ success: false, message: 'This token has already been checked in.' });
    }

    if (token.status === 'CANCELLED') {
      return res.status(400).json({ success: false, message: 'This token has been cancelled.' });
    }

    if (token.status === 'COMPLETED') {
      return res.status(400).json({ success: false, message: 'This token has already been completed.' });
    }

    if (['SKIPPED', 'NO_SHOW'].includes(token.status)) {
      return res.status(400).json({ success: false, message: `Token cannot be checked in because it is ${token.status}.` });
    }

    token.status = 'CHECKED_IN';
    token.checkInTime = new Date().toISOString();

    memoryDb.queueEvents.push({
      _id: `evt-${uuidv4().slice(0, 8)}`,
      tokenId: token._id,
      eventType: 'CHECKED_IN',
      timestamp: new Date().toISOString(),
      performedBy: req.user ? req.user.id : token.userId
    });

    emitQueueUpdate({ branchId: token.branchId, serviceId: token.serviceId, tokenId: token._id, action: 'CHECKED_IN', tokenNumber: token.tokenNumber });

    res.json({
      success: true,
      message: `Token ${token.tokenNumber} checked in successfully.`,
      token: {
        id: token._id,
        _id: token._id,
        tokenNumber: token.tokenNumber,
        serviceName: token.serviceName,
        branchName: token.branchName,
        counterNumber: token.counterNumber || 'Counter 2',
        status: token.status,
        checkInTime: token.checkInTime
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const cancelToken = async (req, res) => {
  try {
    const { id } = req.params;
    const token = memoryDb.tokens.find(t => t._id === id || t.tokenNumber === id);

    if (!token) {
      return res.status(404).json({ success: false, message: 'Token not found.' });
    }

    token.status = 'CANCELLED';
    token.completedTime = new Date().toISOString();

    memoryDb.queueEvents.push({
      _id: `evt-${uuidv4().slice(0, 8)}`,
      tokenId: token._id,
      eventType: 'CANCELLED',
      timestamp: new Date().toISOString(),
      performedBy: req.user ? req.user.id : token.userId
    });

    emitQueueUpdate({ branchId: token.branchId, serviceId: token.serviceId, tokenId: token._id, action: 'CANCELLED', tokenNumber: token.tokenNumber });

    res.json({ success: true, message: `Token ${token.tokenNumber} cancelled.`, token });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getUserTokens = async (req, res) => {
  try {
    const userId = req.user ? req.user.id : req.query.userId;
    let tokens = memoryDb.tokens;
    if (userId) {
      tokens = tokens.filter(t => 
        t.userId === userId || 
        (userId.includes('customer') && (t.userId === 'user-customer-demo' || t.userId === 'user-customer-1')) ||
        (userId.includes('staff') && (t.userId === 'user-staff-demo' || t.userId === 'user-staff-1')) ||
        (userId.includes('admin') && (t.userId === 'user-admin-demo' || t.userId === 'user-admin-1'))
      );
    }
    tokens.sort((a, b) => new Date(b.bookingTime) - new Date(a.bookingTime));
    res.json({ success: true, tokens });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getTokenById = async (req, res) => {
  const { id } = req.params;
  const token = memoryDb.tokens.find(t => t._id === id || t.tokenNumber === id);
  if (!token) return res.status(404).json({ success: false, message: 'Token not found' });

  // Recalculate dynamic people ahead if token is waiting
  if (token.status === 'WAITING' || token.status === 'CHECKED_IN') {
    const peopleAhead = memoryDb.tokens.filter(
      t => t.serviceId === token.serviceId &&
           (t.status === 'WAITING' || t.status === 'CHECKED_IN') &&
           new Date(t.bookingTime) < new Date(token.bookingTime)
    ).length;

    const activeCounters = memoryDb.counters.filter(
      c => c.serviceId === token.serviceId && (c.status === 'BUSY' || c.status === 'AVAILABLE')
    ).length || 1;

    const service = memoryDb.services.find(s => s._id === token.serviceId);
    const recentCompleted = memoryDb.tokens.filter(t => t.serviceId === token.serviceId && t.status === 'COMPLETED');

    const waitMetrics = calculateEstimatedWaitTime({
      peopleAhead,
      avgServiceTimeMinutes: service ? service.averageServiceTime : 5,
      activeCountersCount: activeCounters,
      recentCompletedTokens: recentCompleted,
      priority: token.priority
    });

    token.peopleAhead = peopleAhead;
    token.estimatedWaitTime = waitMetrics.estimatedWaitMinutes;
  }

  res.json({ success: true, token });
};

export const submitFeedback = async (req, res) => {
  try {
    const { tokenId, rating, comment } = req.body;
    if (!tokenId || !rating) {
      return res.status(400).json({ success: false, message: 'tokenId and rating are required.' });
    }

    const token = memoryDb.tokens.find(t => t._id === tokenId);
    const feedbackObj = {
      _id: `fb-${uuidv4().slice(0, 8)}`,
      tokenId,
      tokenNumber: token ? token.tokenNumber : 'N/A',
      userName: req.user ? req.user.name : 'Anonymous User',
      rating: Number(rating),
      comment: comment || '',
      createdAt: new Date().toISOString()
    };

    memoryDb.feedback.push(feedbackObj);
    res.status(201).json({ success: true, feedback: feedbackObj });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

import { memoryDb } from '../config/db.js';
import { emitQueueUpdate, emitTokenCalled, emitTVAnnouncement } from '../services/socketService.js';
import { v4 as uuidv4 } from 'uuid';

export const callNextToken = async (req, res) => {
  try {
    const { counterId } = req.body;
    const staffId = req.user ? req.user.id : null;

    if (!counterId) {
      return res.status(400).json({ success: false, message: 'counterId is required.' });
    }

    const counter = memoryDb.counters.find(c => c._id === counterId);
    if (!counter) {
      return res.status(404).json({ success: false, message: 'Counter not found.' });
    }

    const serviceId = counter.serviceId;
    if (!serviceId) {
      return res.status(400).json({ success: false, message: 'Counter does not have an assigned service.' });
    }

    // Find next eligible token: Prioritize CHECKED_IN tokens over WAITING/BOOKED
    let candidateTokens = memoryDb.tokens.filter(
      t => t.serviceId === serviceId && (t.status === 'CHECKED_IN' || t.status === 'WAITING' || t.status === 'BOOKED')
    );

    if (candidateTokens.length === 0) {
      return res.status(404).json({ success: false, message: 'No waiting customers in queue for this service.' });
    }

    // Sort: CHECKED_IN first, then by bookingTime
    candidateTokens.sort((a, b) => {
      if (a.status === 'CHECKED_IN' && b.status !== 'CHECKED_IN') return -1;
      if (b.status === 'CHECKED_IN' && a.status !== 'CHECKED_IN') return 1;
      return new Date(a.bookingTime) - new Date(b.bookingTime);
    });

    const nextToken = candidateTokens[0];

    // Update token state
    nextToken.status = 'CALLED';
    nextToken.counterId = counter._id;
    nextToken.counterNumber = counter.counterNumber;
    nextToken.calledTime = new Date().toISOString();

    // Update counter state
    counter.status = 'BUSY';
    counter.currentToken = nextToken.tokenNumber;

    memoryDb.queueEvents.push({
      _id: `evt-${uuidv4().slice(0, 8)}`,
      tokenId: nextToken._id,
      eventType: 'CALLED',
      timestamp: new Date().toISOString(),
      performedBy: staffId || 'staff'
    });

    // Real-time broadcasts
    emitQueueUpdate({
      branchId: nextToken.branchId,
      serviceId,
      counterId: counter._id,
      tokenId: nextToken._id,
      tokenNumber: nextToken.tokenNumber,
      action: 'CALLED'
    });

    emitTokenCalled(nextToken);

    emitTVAnnouncement({
      tokenNumber: nextToken.tokenNumber,
      counterNumber: counter.counterNumber,
      serviceName: nextToken.serviceName,
      announcementText: `Token ${nextToken.tokenNumber}, please proceed to ${counter.counterNumber}`
    });

    res.json({
      success: true,
      message: `Token ${nextToken.tokenNumber} called to ${counter.counterNumber}`,
      token: nextToken,
      counter
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const startService = async (req, res) => {
  try {
    const { tokenId } = req.body;
    const token = memoryDb.tokens.find(t => t._id === tokenId || t.tokenNumber === tokenId);
    if (!token) return res.status(404).json({ success: false, message: 'Token not found' });

    token.status = 'IN_SERVICE';
    token.serviceStartTime = new Date().toISOString();

    memoryDb.queueEvents.push({
      _id: `evt-${uuidv4().slice(0, 8)}`,
      tokenId: token._id,
      eventType: 'IN_SERVICE',
      timestamp: new Date().toISOString(),
      performedBy: req.user ? req.user.id : 'staff'
    });

    emitQueueUpdate({ branchId: token.branchId, serviceId: token.serviceId, tokenId: token._id, action: 'IN_SERVICE' });

    res.json({ success: true, message: `Service started for token ${token.tokenNumber}`, token });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const completeService = async (req, res) => {
  try {
    const { tokenId } = req.body;
    const token = memoryDb.tokens.find(t => t._id === tokenId || t.tokenNumber === tokenId);
    if (!token) return res.status(404).json({ success: false, message: 'Token not found' });

    token.status = 'COMPLETED';
    token.completedTime = new Date().toISOString();

    // Free counter
    if (token.counterId) {
      const counter = memoryDb.counters.find(c => c._id === token.counterId);
      if (counter) {
        counter.status = 'AVAILABLE';
        counter.currentToken = null;
      }
    }

    memoryDb.queueEvents.push({
      _id: `evt-${uuidv4().slice(0, 8)}`,
      tokenId: token._id,
      eventType: 'COMPLETED',
      timestamp: new Date().toISOString(),
      performedBy: req.user ? req.user.id : 'staff'
    });

    emitQueueUpdate({ branchId: token.branchId, serviceId: token.serviceId, tokenId: token._id, action: 'COMPLETED' });

    res.json({ success: true, message: `Token ${token.tokenNumber} completed.`, token });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const skipToken = async (req, res) => {
  try {
    const { tokenId } = req.body;
    const token = memoryDb.tokens.find(t => t._id === tokenId || t.tokenNumber === tokenId);
    if (!token) return res.status(404).json({ success: false, message: 'Token not found' });

    token.status = 'SKIPPED';
    if (token.counterId) {
      const counter = memoryDb.counters.find(c => c._id === token.counterId);
      if (counter) {
        counter.status = 'AVAILABLE';
        counter.currentToken = null;
      }
    }

    memoryDb.queueEvents.push({
      _id: `evt-${uuidv4().slice(0, 8)}`,
      tokenId: token._id,
      eventType: 'SKIPPED',
      timestamp: new Date().toISOString(),
      performedBy: req.user ? req.user.id : 'staff'
    });

    emitQueueUpdate({ branchId: token.branchId, serviceId: token.serviceId, tokenId: token._id, action: 'SKIPPED' });

    res.json({ success: true, message: `Token ${token.tokenNumber} skipped.`, token });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const recallToken = async (req, res) => {
  try {
    const { tokenId, counterId } = req.body;
    const token = memoryDb.tokens.find(t => t._id === tokenId || t.tokenNumber === tokenId);
    if (!token) return res.status(404).json({ success: false, message: 'Token not found' });

    const counter = memoryDb.counters.find(c => c._id === counterId);
    if (!counter) return res.status(404).json({ success: false, message: 'Counter not found' });

    token.status = 'CALLED';
    token.counterId = counter._id;
    token.counterNumber = counter.counterNumber;
    token.calledTime = new Date().toISOString();

    counter.status = 'BUSY';
    counter.currentToken = token.tokenNumber;

    emitQueueUpdate({ branchId: token.branchId, serviceId: token.serviceId, tokenId: token._id, action: 'RECALLED' });
    emitTokenCalled(token);
    emitTVAnnouncement({
      tokenNumber: token.tokenNumber,
      counterNumber: counter.counterNumber,
      serviceName: token.serviceName,
      announcementText: `Recall: Token ${token.tokenNumber}, please proceed to ${counter.counterNumber}`
    });

    res.json({ success: true, message: `Token ${token.tokenNumber} recalled to ${counter.counterNumber}`, token });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getLiveQueue = async (req, res) => {
  try {
    const { branchId, serviceId } = req.query;
    let tokens = memoryDb.tokens;
    if (branchId) tokens = tokens.filter(t => t.branchId === branchId);
    if (serviceId) tokens = tokens.filter(t => t.serviceId === serviceId);

    const nowServing = tokens.filter(t => t.status === 'CALLED' || t.status === 'IN_SERVICE');
    const waitingQueue = tokens.filter(t => t.status === 'WAITING' || t.status === 'CHECKED_IN');
    const skippedQueue = tokens.filter(t => t.status === 'SKIPPED');
    const recentlyCompleted = tokens.filter(t => t.status === 'COMPLETED').slice(-10);

    let activeCounters = memoryDb.counters;
    if (branchId) activeCounters = activeCounters.filter(c => c.branchId === branchId);

    res.json({
      success: true,
      summary: {
        nowServingCount: nowServing.length,
        waitingCount: waitingQueue.length,
        completedTodayCount: tokens.filter(t => t.status === 'COMPLETED').length,
        cancelledCount: tokens.filter(t => t.status === 'CANCELLED').length,
        skippedCount: skippedQueue.length
      },
      nowServing,
      waitingQueue: waitingQueue.sort((a, b) => new Date(a.bookingTime) - new Date(b.bookingTime)),
      skippedQueue,
      recentlyCompleted,
      counters: activeCounters
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

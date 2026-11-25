import { memoryDb } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

// Branch CRUD
export const getBranches = async (req, res) => {
  res.json({ success: true, branches: memoryDb.branches });
};

export const createBranch = async (req, res) => {
  try {
    const { name, address, workingHours } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Branch name is required.' });

    const newBranch = {
      _id: `branch-${uuidv4().slice(0, 8)}`,
      name,
      address: address || '',
      workingHours: workingHours || '09:00 AM - 05:00 PM',
      status: 'ACTIVE',
      createdAt: new Date().toISOString()
    };

    memoryDb.branches.push(newBranch);
    res.status(201).json({ success: true, branch: newBranch });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Service CRUD
export const getServices = async (req, res) => {
  const { branchId } = req.query;
  let services = memoryDb.services;
  if (branchId) {
    services = services.filter(s => s.branchId === branchId);
  }
  res.json({ success: true, services });
};

export const createService = async (req, res) => {
  try {
    const { branchId, name, description, prefix, averageServiceTime, maxDailyTokens } = req.body;
    if (!branchId || !name) {
      return res.status(400).json({ success: false, message: 'branchId and name are required.' });
    }

    const newService = {
      _id: `service-${uuidv4().slice(0, 8)}`,
      branchId,
      name,
      description: description || '',
      prefix: (prefix || name[0] || 'Q').toUpperCase(),
      averageServiceTime: Number(averageServiceTime) || 5,
      maxDailyTokens: Number(maxDailyTokens) || 100,
      status: 'ACTIVE',
      createdAt: new Date().toISOString()
    };

    memoryDb.services.push(newService);
    res.status(201).json({ success: true, service: newService });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Counter CRUD
export const getCounters = async (req, res) => {
  const { branchId, serviceId } = req.query;
  let counters = memoryDb.counters;
  if (branchId) counters = counters.filter(c => c.branchId === branchId);
  if (serviceId) counters = counters.filter(c => c.serviceId === serviceId);

  res.json({ success: true, counters });
};

export const createCounter = async (req, res) => {
  try {
    const { branchId, serviceId, counterNumber, staffId, staffName } = req.body;
    if (!branchId || !counterNumber) {
      return res.status(400).json({ success: false, message: 'branchId and counterNumber are required.' });
    }

    const newCounter = {
      _id: `counter-${uuidv4().slice(0, 8)}`,
      branchId,
      serviceId: serviceId || null,
      counterNumber,
      staffId: staffId || null,
      staffName: staffName || 'Unassigned',
      status: 'AVAILABLE',
      currentToken: null,
      createdAt: new Date().toISOString()
    };

    memoryDb.counters.push(newCounter);
    res.status(201).json({ success: true, counter: newCounter });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateCounterStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, staffId, staffName, serviceId } = req.body;

    const counter = memoryDb.counters.find(c => c._id === id);
    if (!counter) return res.status(404).json({ success: false, message: 'Counter not found' });

    if (status) counter.status = status;
    if (staffId !== undefined) counter.staffId = staffId;
    if (staffName !== undefined) counter.staffName = staffName;
    if (serviceId !== undefined) counter.serviceId = serviceId;

    res.json({ success: true, counter });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

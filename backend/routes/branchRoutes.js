import express from 'express';
import {
  getBranches,
  createBranch,
  getServices,
  createService,
  getCounters,
  createCounter,
  updateCounterStatus
} from '../controllers/branchController.js';
import { authenticateToken, authorizeRoles } from '../controllers/authController.js';

const router = express.Router();

// Branches
router.get('/', getBranches);
router.post('/', authenticateToken, authorizeRoles('ADMIN'), createBranch);

// Services
router.get('/services', getServices);
router.post('/services', authenticateToken, authorizeRoles('ADMIN'), createService);

// Counters
router.get('/counters', getCounters);
router.post('/counters', authenticateToken, authorizeRoles('ADMIN'), createCounter);
router.patch('/counters/:id/status', updateCounterStatus);

export default router;

import express from 'express';
import {
  callNextToken,
  startService,
  completeService,
  skipToken,
  recallToken,
  getLiveQueue
} from '../controllers/queueController.js';

const router = express.Router();

router.get('/live', getLiveQueue);
router.post('/next', callNextToken);
router.post('/start', startService);
router.post('/complete', completeService);
router.post('/skip', skipToken);
router.post('/recall', recallToken);

export default router;

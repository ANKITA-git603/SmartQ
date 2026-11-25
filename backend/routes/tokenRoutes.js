import express from 'express';
import {
  bookToken,
  checkInToken,
  cancelToken,
  getUserTokens,
  getTokenById,
  submitFeedback
} from '../controllers/tokenController.js';

const router = express.Router();

router.post('/', bookToken);
router.get('/user', getUserTokens);
router.get('/:id', getTokenById);
router.post('/:id/checkin', checkInToken);
router.post('/:id/cancel', cancelToken);
router.post('/feedback', submitFeedback);

export default router;

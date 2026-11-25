import express from 'express';
import { getDashboardAnalytics, exportReportCSV } from '../controllers/analyticsController.js';

const router = express.Router();

router.get('/dashboard', getDashboardAnalytics);
router.get('/export', exportReportCSV);

export default router;

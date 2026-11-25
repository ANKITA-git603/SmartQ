import { memoryDb } from '../config/db.js';

export const getDashboardAnalytics = async (req, res) => {
  try {
    const tokens = memoryDb.tokens;
    const feedback = memoryDb.feedback;
    const counters = memoryDb.counters;
    const services = memoryDb.services;

    const totalTokens = tokens.length;
    const completedTokens = tokens.filter(t => t.status === 'COMPLETED');
    const cancelledTokens = tokens.filter(t => t.status === 'CANCELLED');
    const skippedTokens = tokens.filter(t => t.status === 'SKIPPED');
    const noShowTokens = tokens.filter(t => t.status === 'NO_SHOW');
    const activeWaiting = tokens.filter(t => t.status === 'WAITING' || t.status === 'CHECKED_IN');

    // Calculate Average Service Time (in minutes)
    const serviceDurations = completedTokens
      .map(t => {
        if (t.completedTime && t.serviceStartTime) {
          return (new Date(t.completedTime) - new Date(t.serviceStartTime)) / 60000;
        }
        return null;
      })
      .filter(Boolean);

    const avgServiceTime = serviceDurations.length > 0
      ? (serviceDurations.reduce((a, b) => a + b, 0) / serviceDurations.length).toFixed(1)
      : 5.0;

    // Calculate Average Wait Time (booking to called/service start)
    const waitDurations = completedTokens
      .map(t => {
        if (t.calledTime && t.bookingTime) {
          return (new Date(t.calledTime) - new Date(t.bookingTime)) / 60000;
        }
        return null;
      })
      .filter(Boolean);

    const avgWaitTime = waitDurations.length > 0
      ? (waitDurations.reduce((a, b) => a + b, 0) / waitDurations.length).toFixed(1)
      : 12.5;

    // Average Customer Satisfaction Rating
    const ratings = feedback.map(f => f.rating);
    const avgRating = ratings.length > 0
      ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1)
      : 4.8;

    // Hourly Distribution for Peak Hours Chart
    const hourlyData = Array.from({ length: 9 }, (_, idx) => {
      const hour = 9 + idx; // 9 AM to 5 PM
      const count = tokens.filter(t => {
        const h = new Date(t.bookingTime).getHours();
        return h === hour;
      }).length;
      const formattedHour = hour > 12 ? `${hour - 12} PM` : hour === 12 ? '12 PM' : `${hour} AM`;
      return { hour: formattedHour, count };
    });

    // Counter Efficiency Performance
    const counterPerformance = counters.map(c => {
      const servedCount = tokens.filter(t => t.counterId === c._id && t.status === 'COMPLETED').length;
      return {
        counterNumber: c.counterNumber,
        staffName: c.staffName,
        status: c.status,
        completedCount: servedCount
      };
    });

    // Service Distribution
    const serviceDistribution = services.map(s => {
      const count = tokens.filter(t => t.serviceId === s._id).length;
      return {
        serviceName: s.name,
        prefix: s.prefix,
        count
      };
    });

    res.json({
      success: true,
      metrics: {
        totalTokens,
        completedCount: completedTokens.length,
        cancelledCount: cancelledTokens.length,
        skippedCount: skippedTokens.length,
        noShowCount: noShowTokens.length,
        activeWaitingCount: activeWaiting.length,
        avgServiceTimeMinutes: Number(avgServiceTime),
        avgWaitTimeMinutes: Number(avgWaitTime),
        avgSatisfactionRating: Number(avgRating),
        feedbackCount: feedback.length
      },
      charts: {
        hourlyData,
        counterPerformance,
        serviceDistribution
      },
      recentFeedback: feedback.slice(-5)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const exportReportCSV = async (req, res) => {
  try {
    const tokens = memoryDb.tokens;

    let csvContent = 'Token Number,User Name,Service,Counter,Status,Booking Time,Service Start Time,Completed Time,Wait Time (Mins)\n';

    tokens.forEach(t => {
      const waitMins = t.calledTime && t.bookingTime
        ? Math.round((new Date(t.calledTime) - new Date(t.bookingTime)) / 60000)
        : '';

      csvContent += `"${t.tokenNumber}","${t.userName}","${t.serviceName}","${t.counterNumber || 'N/A'}","${t.status}","${t.bookingTime}","${t.serviceStartTime || ''}","${t.completedTime || ''}","${waitMins}"\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=SmartQ_Queue_Report.csv');
    res.send(csvContent);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * SmartQ Dynamic Waiting-Time & AI Prediction Engine
 */

export function calculateEstimatedWaitTime({
  peopleAhead,
  avgServiceTimeMinutes = 5,
  activeCountersCount = 1,
  recentCompletedTokens = [],
  serviceComplexityFactor = 1.0,
  priority = 'NORMAL'
}) {
  // Ensure non-zero active counters
  const counters = Math.max(1, activeCountersCount);

  // Calculate dynamic average service duration from recent actual completions
  let dynamicAvgTime = avgServiceTimeMinutes;
  if (recentCompletedTokens.length >= 3) {
    const validDurations = recentCompletedTokens
      .map(t => {
        if (t.completedTime && t.serviceStartTime) {
          return (new Date(t.completedTime) - new Date(t.serviceStartTime)) / 60000;
        }
        return null;
      })
      .filter(Boolean);

    if (validDurations.length > 0) {
      const actualMean = validDurations.reduce((a, b) => a + b, 0) / validDurations.length;
      // Weighted blend: 70% actual recent performance, 30% baseline static estimate
      dynamicAvgTime = (actualMean * 0.7) + (avgServiceTimeMinutes * 0.3);
    }
  }

  // Peak Hour Multiplier (10:00 AM - 1:00 PM & 2:00 PM - 4:00 PM)
  const currentHour = new Date().getHours();
  let timeOfDayFactor = 1.0;
  if ((currentHour >= 10 && currentHour <= 12) || (currentHour >= 14 && currentHour <= 16)) {
    timeOfDayFactor = 1.2; // 20% increase during peak load
  }

  // Priority adjustment
  let priorityFactor = 1.0;
  if (priority === 'EMERGENCY' || priority === 'VIP') {
    priorityFactor = 0.3; // Expedited estimation
  } else if (priority === 'SENIOR_CITIZEN') {
    priorityFactor = 0.7;
  }

  // Core queue throughput calculation
  const rawWaitMinutes = (peopleAhead * dynamicAvgTime * serviceComplexityFactor * timeOfDayFactor * priorityFactor) / counters;

  // Round up to whole minutes, minimum 1 min if people ahead > 0
  const estimatedWaitMinutes = peopleAhead === 0 ? 0 : Math.max(1, Math.ceil(rawWaitMinutes));

  return {
    estimatedWaitMinutes,
    peopleAhead,
    activeCounters: counters,
    dynamicAvgServiceTime: Math.round(dynamicAvgTime * 10) / 10,
    confidenceScore: recentCompletedTokens.length > 5 ? 0.95 : 0.82
  };
}

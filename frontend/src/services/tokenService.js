// SmartQ Token Service & Utility Functions
import apiClient from './apiClient';

export const calculateWaitTime = ({ peopleAhead = 0, avgServiceTimeMinutes = 5, activeCountersCount = 1 }) => {
  const effectiveCounters = Math.max(1, activeCountersCount);
  const totalMinutes = Math.ceil((peopleAhead * avgServiceTimeMinutes) / effectiveCounters);
  return totalMinutes;
};

export const generateDynamicTokenNumber = (prefix = 'A', sequenceIndex = 1) => {
  const cleanPrefix = (prefix || 'A').toUpperCase().slice(0, 3);
  const formattedSeq = String(sequenceIndex).padStart(3, '0');
  return `${cleanPrefix}-${formattedSeq}`;
};

export const createQrPayload = (tokenId, tokenNumber) => {
  return JSON.stringify({
    type: 'SMARTQ_CHECKIN',
    tokenId: tokenId || tokenNumber,
    tokenNumber: tokenNumber || tokenId
  });
};

export const parseQrPayload = (qrDataString) => {
  if (!qrDataString) return null;
  const raw = String(qrDataString).trim();
  
  try {
    const parsed = JSON.parse(raw);
    if (parsed && (parsed.tokenId || parsed.tokenNumber)) {
      return {
        type: parsed.type || 'SMARTQ_CHECKIN',
        tokenId: parsed.tokenId || parsed.tokenNumber,
        tokenNumber: parsed.tokenNumber || parsed.tokenId
      };
    }
  } catch (e) {
    const match = raw.match(/([A-Z]+-\d{3})/i);
    if (match) {
      return {
        type: 'SMARTQ_CHECKIN',
        tokenId: match[1].toUpperCase(),
        tokenNumber: match[1].toUpperCase()
      };
    }
  }
  return {
    type: 'SMARTQ_CHECKIN',
    tokenId: raw,
    tokenNumber: raw
  };
};

export const bookTokenApi = async ({ branchId, serviceId, priority = 'NORMAL', userName, userPhone }) => {
  const res = await apiClient.post('/api/tokens', { branchId, serviceId, priority, userName, userPhone });
  if (res.success && res.token) {
    return { success: true, token: res.token, waitMetrics: res.waitMetrics };
  }
  return { success: false, isOffline: Boolean(res.isNetworkError), message: res.message || 'Failed to book token' };
};

export const checkInTokenApi = async (tokenId) => {
  const cleanId = encodeURIComponent(String(tokenId).trim());
  const res = await apiClient.post(`/api/tokens/${cleanId}/checkin`, {});
  if (res.success) {
    return { success: true, token: res.token, message: res.message };
  }
  return { success: false, isOffline: Boolean(res.isNetworkError), message: res.message || 'Failed to check in token' };
};

export const cancelTokenApi = async (tokenId) => {
  const cleanId = encodeURIComponent(String(tokenId).trim());
  const res = await apiClient.post(`/api/tokens/${cleanId}/cancel`, {});
  if (res.success) {
    return { success: true, token: res.token, message: res.message };
  }
  return { success: false, isOffline: Boolean(res.isNetworkError), message: res.message || 'Failed to cancel token' };
};

export const getUserTokensApi = async (userId) => {
  const query = userId ? `?userId=${userId}` : '';
  const res = await apiClient.get(`/api/tokens/user${query}`);
  if (res.success && Array.isArray(res.tokens)) {
    return { success: true, tokens: res.tokens };
  }
  return { success: false, isOffline: Boolean(res.isNetworkError) };
};

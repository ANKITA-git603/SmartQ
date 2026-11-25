import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { useNotification } from './NotificationContext';
import { fetchBranches, fetchServicesByBranch } from '../services/branchService';
import {
  calculateWaitTime,
  generateDynamicTokenNumber,
  createQrPayload,
  parseQrPayload,
  bookTokenApi,
  checkInTokenApi,
  cancelTokenApi,
  getUserTokensApi
} from '../services/tokenService';

const TokenContext = createContext();

const INITIAL_DEMO_TOKEN = {
  _id: 'token-active-18',
  tokenNumber: 'A-018',
  userId: 'user-customer-1',
  userName: 'Ankita Gupta',
  branchId: 'branch-1',
  branchName: 'Oriental College of Technology',
  serviceId: 'service-1',
  serviceName: 'Bonafide & Character Certificate',
  status: 'WAITING',
  peopleAhead: 3,
  estimatedWaitTime: 12,
  nowServing: 'A-015',
  counterNumber: 'Counter 2',
  bookingTime: new Date(Date.now() - 15 * 60000).toISOString(),
  qrCode: JSON.stringify({ type: 'SMARTQ_CHECKIN', tokenId: 'token-active-18', tokenNumber: 'A-018' })
};

const INITIAL_TOKEN_HISTORY = [
  {
    _id: 'token-hist-1',
    tokenNumber: 'A-008',
    serviceName: 'Bonafide & Character Certificate',
    branchName: 'Oriental College of Technology',
    bookingTime: new Date(Date.now() - 86400000 * 2).toISOString(),
    status: 'COMPLETED',
    waitTime: '8 min'
  },
  {
    _id: 'token-hist-2',
    tokenNumber: 'B-014',
    serviceName: 'Scholarship Enquiry & Grants',
    branchName: 'Oriental College of Technology',
    bookingTime: new Date(Date.now() - 86400000 * 5).toISOString(),
    status: 'COMPLETED',
    waitTime: '14 min'
  },
  {
    _id: 'token-hist-3',
    tokenNumber: 'C-003',
    serviceName: 'Exam Form & Fee Clearance',
    branchName: 'Oriental College of Technology',
    bookingTime: new Date(Date.now() - 86400000 * 7).toISOString(),
    status: 'CANCELLED',
    waitTime: '0 min'
  }
];

export const TokenProvider = ({ children }) => {
  const { user } = useAuth();
  const { addToast } = useNotification();

  const [activeToken, setActiveToken] = useState(() => {
    const saved = localStorage.getItem('smartq_active_token');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return INITIAL_DEMO_TOKEN;
  });

  const [tokenHistory, setTokenHistory] = useState(() => {
    const saved = localStorage.getItem('smartq_token_history');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return INITIAL_TOKEN_HISTORY;
  });

  const [branches, setBranches] = useState([]);
  const [services, setServices] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [tokenSeqMap, setTokenSeqMap] = useState({ 'A': 19, 'B': 10, 'C': 5, 'D': 5, 'OPD': 12, 'RX': 9 });

  // Notifications State
  const [notifications, setNotifications] = useState([
    {
      id: 'notif-1',
      title: 'Token Booked',
      message: 'Token A-018 has been successfully booked.',
      timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
      read: false
    },
    {
      id: 'notif-2',
      title: 'Turn Approaching',
      message: 'Your turn is approaching. 3 people are ahead of you.',
      timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
      read: false
    }
  ]);

  // Sync activeToken to localStorage
  useEffect(() => {
    if (activeToken) {
      localStorage.setItem('smartq_active_token', JSON.stringify(activeToken));
    } else {
      localStorage.removeItem('smartq_active_token');
    }
  }, [activeToken]);

  // Sync tokenHistory to localStorage
  useEffect(() => {
    localStorage.setItem('smartq_token_history', JSON.stringify(tokenHistory));
  }, [tokenHistory]);

  // Initial Data Load
  useEffect(() => {
    const loadInitialData = async () => {
      setIsLoading(true);
      try {
        const bList = await fetchBranches();
        setBranches(bList);

        if (bList.length > 0) {
          const sList = await fetchServicesByBranch(bList[0]._id);
          setServices(sList);
        }

        // Check backend for user tokens if available
        if (user) {
          const userTokensRes = await getUserTokensApi(user.id);
          if (userTokensRes.success && userTokensRes.tokens.length > 0) {
            const active = userTokensRes.tokens.find(t =>
              ['BOOKED', 'CHECKED_IN', 'WAITING', 'CALLED', 'IN_SERVICE'].includes(t.status)
            );
            if (active) {
              setActiveToken(active);
            }
          }
        }
      } catch (err) {
        console.warn('Initial data load notice:', err.message);
      } finally {
        setIsLoading(false);
      }
    };
    loadInitialData();
  }, [user]);

  // Add Notification Helper
  const createNotification = useCallback((title, message) => {
    const newNotif = {
      id: `notif-${Date.now()}`,
      title,
      message,
      timestamp: new Date().toISOString(),
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
    if (addToast) {
      addToast(message, 'info', title);
    }
  }, [addToast]);

  const markNotificationAsRead = useCallback((id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const markAllNotificationsAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  // Book Token Implementation
  const bookToken = async ({ branchId, serviceId, priority = 'NORMAL', userName, userPhone }) => {
    // Prevent duplicate active bookings
    if (activeToken && ['BOOKED', 'CHECKED_IN', 'WAITING', 'CALLED', 'IN_SERVICE'].includes(activeToken.status)) {
      const msg = `You already have an active token (${activeToken.tokenNumber}). Please complete or cancel it before booking a new token.`;
      if (addToast) addToast(msg, 'warning', 'Duplicate Booking Prevented');
      return { success: false, message: msg, activeToken };
    }

    setIsLoading(true);
    setError(null);

    try {
      // Find branch and service details
      const selectedBranchObj = branches.find(b => b._id === branchId) || {
        _id: branchId,
        name: 'College Administration Office'
      };

      const selectedServiceObj = services.find(s => s._id === serviceId) || {
        _id: serviceId,
        name: 'Bonafide & Character Certificate',
        prefix: 'A',
        averageServiceTime: 5,
        waiting: 12
      };

      // Try Backend API First
      const apiResult = await bookTokenApi({
        branchId,
        serviceId,
        priority,
        userName: userName || user?.name || 'Ankita Gupta',
        userPhone: userPhone || user?.phone || '+91 98765 43210'
      });

      let newTokenObj;

      if (apiResult.success && apiResult.token) {
        newTokenObj = {
          ...apiResult.token,
          branchName: selectedBranchObj.name,
          serviceName: selectedServiceObj.name,
          qrCode: apiResult.token.qrCode || createQrPayload(apiResult.token._id, apiResult.token.tokenNumber)
        };
      } else {
        // Fallback Local Generation
        const prefix = selectedServiceObj.prefix || 'A';
        const currentSeq = tokenSeqMap[prefix] || 19;
        const generatedTokenNum = generateDynamicTokenNumber(prefix, currentSeq);

        // Increment sequence map
        setTokenSeqMap(prev => ({ ...prev, [prefix]: currentSeq + 1 }));

        const peopleAhead = selectedServiceObj.waiting || 12;
        const estWait = calculateWaitTime({
          peopleAhead,
          avgServiceTimeMinutes: selectedServiceObj.averageServiceTime || 5,
          activeCountersCount: 1
        });

        const generatedId = `token-${Date.now()}`;

        newTokenObj = {
          _id: generatedId,
          tokenNumber: generatedTokenNum,
          userId: user ? user.id : 'user-customer-1',
          userName: userName || user?.name || 'Ankita Gupta',
          userPhone: userPhone || user?.phone || '+91 98765 43210',
          branchId,
          branchName: selectedBranchObj.name,
          serviceId,
          serviceName: selectedServiceObj.name,
          status: 'BOOKED',
          peopleAhead,
          estimatedWaitTime: estWait,
          nowServing: `${prefix}-001`,
          counterNumber: 'Counter 2',
          bookingTime: new Date().toISOString(),
          qrCode: createQrPayload(generatedId, generatedTokenNum)
        };
      }

      setActiveToken(newTokenObj);
      createNotification('Token Booked', `Token ${newTokenObj.tokenNumber} has been successfully booked for ${newTokenObj.serviceName}.`);

      if (addToast) {
        addToast(`Token ${newTokenObj.tokenNumber} issued successfully!`, 'success', 'Booking Confirmed');
      }

      return { success: true, token: newTokenObj };
    } catch (err) {
      setError(err.message);
      if (addToast) addToast(err.message, 'error', 'Booking Error');
      return { success: false, message: err.message };
    } finally {
      setIsLoading(false);
    }
  };

  // Check In Token Implementation
  const checkInToken = async (rawInputTokenId) => {
    let targetTokenId = rawInputTokenId;
    
    // If object or payload passed
    if (typeof rawInputTokenId === 'object' && rawInputTokenId !== null) {
      targetTokenId = rawInputTokenId.tokenId || rawInputTokenId.tokenNumber || rawInputTokenId._id;
    }

    if (!targetTokenId && activeToken) {
      targetTokenId = activeToken._id;
    }

    if (!targetTokenId) {
      return { success: false, message: 'No active token found to check in.' };
    }

    setIsLoading(true);

    try {
      // Execute API Call
      const apiRes = await checkInTokenApi(targetTokenId);

      if (!apiRes.success && !apiRes.isOffline) {
        if (addToast) addToast(apiRes.message, 'error', 'Check-In Error');
        return { success: false, message: apiRes.message };
      }

      // Local / State Update
      const checkedInTime = new Date().toISOString();
      let updatedToken = null;

      setActiveToken(prev => {
        if (prev && (prev._id === targetTokenId || prev.tokenNumber === targetTokenId)) {
          updatedToken = {
            ...prev,
            status: 'CHECKED_IN',
            checkInTime: checkedInTime
          };
          return updatedToken;
        }
        return prev;
      });

      if (!updatedToken && apiRes.token) {
        updatedToken = apiRes.token;
      }

      const tokenNumLabel = updatedToken?.tokenNumber || targetTokenId;
      createNotification('Token Checked In', `You have successfully checked in for token ${tokenNumLabel}.`);
      if (addToast) {
        addToast(`Checked in successfully for token ${tokenNumLabel}!`, 'success', 'Self Check-In');
      }

      return {
        success: true,
        message: `Token ${tokenNumLabel} checked in successfully.`,
        token: updatedToken || { _id: targetTokenId, tokenNumber: tokenNumLabel, status: 'CHECKED_IN' }
      };
    } catch (err) {
      if (addToast) addToast(err.message, 'error', 'Check-In Error');
      return { success: false, message: err.message };
    } finally {
      setIsLoading(false);
    }
  };

  // Cancel Token Implementation
  const cancelToken = async (tokenId) => {
    const targetToken = activeToken && (activeToken._id === tokenId || activeToken.tokenNumber === tokenId)
      ? activeToken
      : null;

    const tokenNumToCancel = targetToken ? targetToken.tokenNumber : (activeToken ? activeToken.tokenNumber : 'A-018');

    setIsLoading(true);

    try {
      if (activeToken) {
        await cancelTokenApi(activeToken._id);
      }

      // Add to Token History
      if (activeToken) {
        const historyEntry = {
          _id: activeToken._id,
          tokenNumber: activeToken.tokenNumber,
          serviceName: activeToken.serviceName,
          branchName: activeToken.branchName,
          bookingTime: activeToken.bookingTime || new Date().toISOString(),
          status: 'CANCELLED',
          waitTime: '0 min'
        };
        setTokenHistory(prev => [historyEntry, ...prev]);
      }

      setActiveToken(null);
      createNotification('Token Cancelled', `Token ${tokenNumToCancel} has been cancelled.`);
      if (addToast) {
        addToast(`Token ${tokenNumToCancel} cancelled successfully.`, 'warning', 'Token Cancelled');
      }

      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    } finally {
      setIsLoading(false);
    }
  };

  // Clear / Reset Active Token
  const clearActiveToken = () => {
    setActiveToken(null);
  };

  return (
    <TokenContext.Provider
      value={{
        activeToken,
        tokenHistory,
        branches,
        services,
        isLoading,
        error,
        notifications,
        bookToken,
        checkInToken,
        cancelToken,
        clearActiveToken,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        createNotification,
        setServices
      }}
    >
      {children}
    </TokenContext.Provider>
  );
};

export const useToken = () => useContext(TokenContext);

import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastQueueEvent, setLastQueueEvent] = useState(null);
  const [calledTokenEvent, setCalledTokenEvent] = useState(null);
  const [tvAnnouncement, setTvAnnouncement] = useState(null);

  useEffect(() => {
    // Backend port 5000
    const newSocket = io('http://localhost:5000', {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10
    });

    newSocket.on('connect', () => {
      console.log('⚡ Connected to SmartQ Socket.io Server!');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('⚡ Disconnected from Socket.io Server');
      setIsConnected(false);
    });

    newSocket.on('queue_updated', (data) => {
      console.log('📡 Real-Time Queue Update:', data);
      setLastQueueEvent(data);
    });

    newSocket.on('token_called', (data) => {
      console.log('🔔 Token Called Event:', data);
      setCalledTokenEvent(data);
    });

    newSocket.on('tv_announcement', (data) => {
      console.log('📢 TV Announcement Event:', data);
      setTvAnnouncement(data);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, isConnected, lastQueueEvent, calledTokenEvent, tvAnnouncement }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useQueueSocket = () => useContext(SocketContext);

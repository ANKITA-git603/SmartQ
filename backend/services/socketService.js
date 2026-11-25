let ioInstance = null;

export const initSocket = (io) => {
  ioInstance = io;

  io.on('connection', (socket) => {
    console.log(`🔌 Client connected to Socket.io: ${socket.id}`);

    // Join specific rooms: branch, service, user, counter, or display
    socket.on('join_room', (room) => {
      socket.join(room);
      console.log(`📡 Socket ${socket.id} joined room: ${room}`);
    });

    socket.on('leave_room', (room) => {
      socket.leave(room);
    });

    socket.on('disconnect', () => {
      console.log(`❌ Client disconnected: ${socket.id}`);
    });
  });
};

export const emitQueueUpdate = (data) => {
  if (ioInstance) {
    ioInstance.emit('queue_updated', data);
    if (data.branchId) {
      ioInstance.to(`branch_${data.branchId}`).emit('branch_queue_updated', data);
    }
  }
};

export const emitTokenCalled = (tokenData) => {
  if (ioInstance) {
    ioInstance.emit('token_called', tokenData);
    if (tokenData.userId) {
      ioInstance.to(`user_${tokenData.userId}`).emit('my_token_called', tokenData);
    }
  }
};

export const emitTVAnnouncement = (announcementData) => {
  if (ioInstance) {
    ioInstance.emit('tv_announcement', announcementData);
  }
};

import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';

let io: SocketIOServer | null = null;

export const initSocketIO = (httpServer: HTTPServer, corsOrigin: string): SocketIOServer => {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: corsOrigin || '*',
      methods: ['GET', 'POST', 'PATCH']
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Client connected to WebSockets: ${socket.id}`);

    socket.on('disconnect', () => {
      console.log(`❌ Client disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIO = (): SocketIOServer => {
  if (!io) {
    throw new Error('Socket.io has not been initialized!');
  }
  return io;
};

export const broadcastBookingUpdate = (bookingData: any) => {
  if (io) {
    io.emit('booking:status_updated', {
      timestamp: new Date().toISOString(),
      booking: bookingData
    });
  }
};

export const broadcastSimulationStatus = (isRunning: boolean) => {
  if (io) {
    io.emit('simulator:status', {
      isRunning,
      timestamp: new Date().toISOString()
    });
  }
};

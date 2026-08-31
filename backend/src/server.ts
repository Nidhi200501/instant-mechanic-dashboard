import express from 'express';
import http from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import { initSocketIO } from './services/socket.service';
import { errorHandler } from './middleware/errorHandler';

import dashboardRoutes from './routes/dashboard.routes';
import bookingsRoutes from './routes/bookings.routes';
import mechanicsRoutes from './routes/mechanics.routes';
import customersRoutes from './routes/customers.routes';
import simulatorRoutes from './routes/simulator.routes';

dotenv.config();

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5001;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

// Initialize WebSockets
initSocketIO(server, CORS_ORIGIN);

// Middlewares
app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(express.json());

// Healthcheck
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'Instant Mechanic Backend API', timestamp: new Date() });
});

// API Routes
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/mechanics', mechanicsRoutes);
app.use('/api/customers', customersRoutes);
app.use('/api/simulator', simulatorRoutes);

// Error Handler
app.use(errorHandler);

server.listen(PORT, () => {
  console.log(`🚀 Instant Mechanic Backend running on http://localhost:${PORT}`);
  console.log(`🔌 WebSockets server initialized on ws://localhost:${PORT}`);
});

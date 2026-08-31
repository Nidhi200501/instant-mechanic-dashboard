import { prisma } from '../config/prisma';
import { broadcastBookingUpdate, broadcastSimulationStatus } from './socket.service';

let simulationInterval: NodeJS.Timeout | null = null;
let isSimulatorRunning = false;

const NEXT_STATUS_MAP: Record<string, string> = {
  PENDING: 'ASSIGNED',
  ASSIGNED: 'ON_THE_WAY',
  ON_THE_WAY: 'IN_PROGRESS',
  IN_PROGRESS: 'COMPLETED'
};

export const startLiveSimulation = () => {
  if (isSimulatorRunning) return;

  isSimulatorRunning = true;
  broadcastSimulationStatus(true);
  console.log('🚀 Live Operations Simulator STARTED.');

  simulationInterval = setInterval(async () => {
    try {
      // Find active bookings that can transition
      const activeBookings = await prisma.booking.findMany({
        where: {
          status: {
            in: ['PENDING', 'ASSIGNED', 'ON_THE_WAY', 'IN_PROGRESS']
          }
        },
        include: {
          customer: true,
          mechanic: true,
          service: true
        },
        take: 30
      });

      if (activeBookings.length === 0) {
        console.log('ℹ️ No active bookings to simulate. Resetting a few completed bookings for continuous loop...');
        // Reset 5 random completed bookings back to PENDING for demo loop continuity
        const completed = await prisma.booking.findMany({
          where: { status: 'COMPLETED' },
          take: 5
        });
        for (const b of completed) {
          await prisma.booking.update({
            where: { id: b.id },
            data: { status: 'PENDING', mechanicId: null }
          });
        }
        return;
      }

      // Pick a random booking to advance
      const targetBooking = activeBookings[Math.floor(Math.random() * activeBookings.length)];
      const nextStatus = NEXT_STATUS_MAP[targetBooking.status] || 'COMPLETED';

      // If assigning, pick an available mechanic if not assigned
      let assignedMechanicId = targetBooking.mechanicId;
      if (!assignedMechanicId) {
        const availableMechanics = await prisma.mechanic.findMany({
          take: 10
        });
        if (availableMechanics.length > 0) {
          assignedMechanicId = availableMechanics[Math.floor(Math.random() * availableMechanics.length)].id;
        }
      }

      const updatedBooking = await prisma.booking.update({
        where: { id: targetBooking.id },
        data: {
          status: nextStatus,
          mechanicId: assignedMechanicId,
          updatedAt: new Date()
        },
        include: {
          customer: true,
          mechanic: true,
          service: true
        }
      });

      console.log(`⚡ Simulator updated booking #${updatedBooking.bookingCode} -> ${nextStatus}`);

      // Broadcast WebSocket Event
      broadcastBookingUpdate(updatedBooking);
    } catch (err) {
      console.error('Error during simulation step:', err);
    }
  }, 10000); // Trigger every 10 seconds
};

export const stopLiveSimulation = () => {
  if (simulationInterval) {
    clearInterval(simulationInterval);
    simulationInterval = null;
  }
  isSimulatorRunning = false;
  broadcastSimulationStatus(false);
  console.log('🛑 Live Operations Simulator STOPPED.');
};

export const toggleLiveSimulation = () => {
  if (isSimulatorRunning) {
    stopLiveSimulation();
  } else {
    startLiveSimulation();
  }
  return isSimulatorRunning;
};

export const getSimulationStatus = () => isSimulatorRunning;

'use client';

import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getSocket } from '@/lib/socket';
import { toast } from 'sonner';

export function useLiveOperations() {
  const queryClient = useQueryClient();
  const [isConnected, setIsConnected] = useState(false);
  const [isSimulatorActive, setIsSimulatorActive] = useState(false);

  useEffect(() => {
    const socket = getSocket();

    const onConnect = () => {
      setIsConnected(true);
      console.log('⚡ Connected to Instant Mechanic WebSockets Server');
    };

    const onDisconnect = () => {
      setIsConnected(false);
      console.log('⚠️ Disconnected from WebSockets Server. Using polling fallback.');
    };

    const onBookingUpdated = (data: { booking: any; timestamp: string }) => {
      const { booking } = data;

      // Invalidate relevant React Query caches to trigger instant UI re-render
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-analytics'] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['mechanics'] });

      // Trigger slick toast alert
      const statusColors: Record<string, string> = {
        PENDING: '🟡 PENDING',
        ASSIGNED: '🔵 ASSIGNED',
        ON_THE_WAY: '🚙 ON THE WAY',
        IN_PROGRESS: '🔧 IN PROGRESS',
        COMPLETED: '✅ COMPLETED',
        CANCELLED: '❌ CANCELLED',
      };

      toast.info(`Booking #${booking.bookingCode} Updated`, {
        description: `Status changed to ${statusColors[booking.status] || booking.status} for ${booking.customer?.name || 'Customer'}.`,
        duration: 4000,
      });
    };

    const onSimulatorStatus = (data: { isRunning: boolean }) => {
      setIsSimulatorActive(data.isRunning);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('booking:status_updated', onBookingUpdated);
    socket.on('simulator:status', onSimulatorStatus);

    if (socket.connected) {
      setIsConnected(true);
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('booking:status_updated', onBookingUpdated);
      socket.off('simulator:status', onSimulatorStatus);
    };
  }, [queryClient]);

  return {
    isConnected,
    isSimulatorActive,
    setIsSimulatorActive,
  };
}

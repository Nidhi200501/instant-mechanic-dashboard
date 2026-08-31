import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import BookingsTable from '../BookingsTable';
import { Booking } from '@/lib/api';

const mockBookings: Booking[] = [
  {
    id: '1',
    bookingCode: 'IM-2026-0001',
    customerId: 'c1',
    serviceId: 's1',
    vehicleMake: 'Toyota',
    vehicleModel: 'Camry',
    vehicleYear: 2022,
    vehicleRegNo: 'ABC-1234',
    status: 'PENDING',
    amount: 149.99,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    customer: { id: 'c1', name: 'John Doe', email: 'john@example.com', phone: '555-0192' },
    service: { id: 's1', name: 'Oil Change', category: 'MAINTENANCE', price: 149.99 },
  },
];

describe('BookingsTable Component', () => {
  it('renders booking table with correct data columns', () => {
    render(
      <BookingsTable
        bookings={mockBookings}
        totalBookings={1}
        page={1}
        setPage={jest.fn()}
        totalPages={1}
        statusFilter="ALL"
        setStatusFilter={jest.fn()}
        isLoading={false}
        onRefresh={jest.fn()}
      />
    );

    expect(screen.getByText('IM-2026-0001')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Toyota Camry')).toBeInTheDocument();
    expect(screen.getByText('PENDING')).toBeInTheDocument();
    expect(screen.getByText('$149.99')).toBeInTheDocument();
  });

  it('triggers setStatusFilter when clicking status filter tabs', () => {
    const handleSetStatusFilter = jest.fn();

    render(
      <BookingsTable
        bookings={mockBookings}
        totalBookings={1}
        page={1}
        setPage={jest.fn()}
        totalPages={1}
        statusFilter="ALL"
        setStatusFilter={handleSetStatusFilter}
        isLoading={false}
        onRefresh={jest.fn()}
      />
    );

    const pendingTab = screen.getByText('Pending');
    fireEvent.click(pendingTab);

    expect(handleSetStatusFilter).toHaveBeenCalledWith('PENDING');
  });

  it('triggers setPage when clicking pagination buttons', () => {
    const handleSetPage = jest.fn();

    render(
      <BookingsTable
        bookings={mockBookings}
        totalBookings={25}
        page={1}
        setPage={handleSetPage}
        totalPages={3}
        statusFilter="ALL"
        setStatusFilter={jest.fn()}
        isLoading={false}
        onRefresh={jest.fn()}
      />
    );

    const nextButton = screen.getByText('Next');
    fireEvent.click(nextButton);

    expect(handleSetPage).toHaveBeenCalledWith(2);
  });
});

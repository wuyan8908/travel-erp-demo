import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MockedProvider } from '@apollo/client/testing';
import BookingsPage from '../page';
import { GET_BOOKINGS, DELETE_BOOKING } from '@/lib/graphql';

// Mock the layout component
jest.mock('@/components/layout/MainLayout', () => {
  return function MockMainLayout({ children }: { children: React.ReactNode }) {
    return <div data-testid="main-layout">{children}</div>;
  };
});

// Mock the Modal component
jest.mock('@/components/ui/Modal', () => {
  return function MockModal({
    isOpen,
    onClose,
    title,
    children
  }: {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
  }) {
    if (!isOpen) return null;
    return (
      <div data-testid="modal">
        <div data-testid="modal-title">{title}</div>
        <button data-testid="modal-close" onClick={onClose}>×</button>
        {children}
      </div>
    );
  };
});

// Mock the ConfirmDialog component
jest.mock('@/components/ui/ConfirmDialog', () => {
  return function MockConfirmDialog({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    loading
  }: {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    loading?: boolean;
  }) {
    if (!isOpen) return null;
    return (
      <div data-testid="confirm-dialog">
        <div data-testid="confirm-title">{title}</div>
        <div data-testid="confirm-message">{message}</div>
        <button data-testid="confirm-cancel" onClick={onClose}>Cancel</button>
        <button data-testid="confirm-delete" onClick={onConfirm} disabled={loading}>
          {loading ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    );
  };
});

// Mock the BookingForm component
jest.mock('@/components/forms/BookingForm', () => {
  return function MockBookingForm({
    booking,
    onSubmit,
    onCancel
  }: {
    booking?: any;
    onSubmit: () => void;
    onCancel: () => void;
  }) {
    return (
      <div data-testid="booking-form">
        <div data-testid="booking-form-mode">{booking ? 'edit' : 'create'}</div>
        <button data-testid="booking-form-submit" onClick={onSubmit}>Submit</button>
        <button data-testid="booking-form-cancel" onClick={onCancel}>Cancel</button>
      </div>
    );
  };
});

const mockBookings = [
  {
    id: '1',
    name: 'Pink Lake Tour',
    groupId: 'group-1',
    group: {
      name: 'Sydney Tour Group',
      numberOfPeople: 15,
      contactPhone: '+61400987654'
    },
    driver: {
      name: 'John Driver',
      phone: '+61400123456'
    },
    room: {
      name: 'Deluxe Suite',
      type: 'SUITE'
    },
    startDate: '2024-01-15T00:00:00Z',
    endDate: '2024-01-20T00:00:00Z',
    status: 'CONFIRMED',
    totalAmount: 1250,
    notes: 'Special requirements noted',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '2',
    name: 'Rottnest Island Day Trip',
    groupId: 'group-2',
    group: {
      name: 'Melbourne Adventure Group',
      numberOfPeople: 8,
      contactPhone: '+61400555666'
    },
    driver: {
      name: 'Jane Driver',
      phone: '+61400789012'
    },
    room: null,
    startDate: '2024-02-01T00:00:00Z',
    endDate: '2024-02-01T00:00:00Z',
    status: 'PENDING',
    totalAmount: 500,
    notes: null,
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z'
  },
  {
    id: '3',
    name: null,
    groupId: 'group-3',
    group: {
      name: 'Perth Family Group',
      numberOfPeople: 4,
      contactPhone: '+61400333444'
    },
    driver: null,
    room: {
      name: 'Family Room',
      type: 'FAMILY'
    },
    startDate: '2024-03-01T00:00:00Z',
    endDate: '2024-03-03T00:00:00Z',
    status: 'CANCELLED',
    totalAmount: 800,
    notes: 'Cancelled due to weather',
    createdAt: '2024-01-03T00:00:00Z',
    updatedAt: '2024-01-03T00:00:00Z'
  }
];

const mocks = [
  {
    request: {
      query: GET_BOOKINGS,
    },
    result: {
      data: {
        bookings: mockBookings,
      },
    },
  },
  {
    request: {
      query: DELETE_BOOKING,
      variables: { id: '1' },
    },
    result: {
      data: {
        deleteBooking: true,
      },
    },
  },
];

const mockError = [
  {
    request: {
      query: GET_BOOKINGS,
    },
    error: new Error('Failed to load bookings'),
  },
];

describe('BookingsPage', () => {
  it('renders loading state initially', () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <BookingsPage />
      </MockedProvider>
    );

    expect(screen.getByTestId('main-layout')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('renders error state when query fails', async () => {
    render(
      <MockedProvider mocks={mockError} addTypename={false}>
        <BookingsPage />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Error loading bookings: Failed to load bookings')).toBeInTheDocument();
    });
  });

  it('renders bookings table when data loads successfully', async () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <BookingsPage />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Bookings')).toBeInTheDocument();
      expect(screen.getByText('Manage all travel bookings')).toBeInTheDocument();
    });

    // Check table headers
    expect(screen.getByText('Group')).toBeInTheDocument();
    expect(screen.getByText('Dates')).toBeInTheDocument();
    expect(screen.getByText('Driver')).toBeInTheDocument();
    expect(screen.getByText('Room')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Amount')).toBeInTheDocument();

    // Check booking data
    expect(screen.getByText('Sydney Tour Group')).toBeInTheDocument();
    expect(screen.getByText('Melbourne Adventure Group')).toBeInTheDocument();
    expect(screen.getByText('Perth Family Group')).toBeInTheDocument();

    // Check status badges
    expect(screen.getByText('CONFIRMED')).toBeInTheDocument();
    expect(screen.getByText('PENDING')).toBeInTheDocument();
    expect(screen.getByText('CANCELLED')).toBeInTheDocument();

    // Check driver assignments
    expect(screen.getByText('John Driver')).toBeInTheDocument();
    expect(screen.getByText('Jane Driver')).toBeInTheDocument();
    expect(screen.getByText('Not assigned')).toBeInTheDocument();
  });

  it('renders stats correctly', async () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <BookingsPage />
      </MockedProvider>
    );

    await waitFor(() => {
      // Total bookings
      expect(screen.getByText('3')).toBeInTheDocument();
      expect(screen.getByText('Total Bookings')).toBeInTheDocument();

      // Confirmed bookings
      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText('Confirmed')).toBeInTheDocument();

      // Pending bookings
      expect(screen.getByText('Pending')).toBeInTheDocument();

      // Total revenue
      expect(screen.getByText('$2,550')).toBeInTheDocument();
      expect(screen.getByText('Total Revenue')).toBeInTheDocument();
    });
  });

  it('filters bookings by search term', async () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <BookingsPage />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Sydney Tour Group')).toBeInTheDocument();
      expect(screen.getByText('Melbourne Adventure Group')).toBeInTheDocument();
    });

    // Search for Sydney
    const searchInput = screen.getByPlaceholderText('Search bookings...');
    fireEvent.change(searchInput, { target: { value: 'Sydney' } });

    // Should only show Sydney group
    expect(screen.getByText('Sydney Tour Group')).toBeInTheDocument();
    expect(screen.queryByText('Melbourne Adventure Group')).not.toBeInTheDocument();
  });

  it('filters bookings by status', async () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <BookingsPage />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('CONFIRMED')).toBeInTheDocument();
      expect(screen.getByText('PENDING')).toBeInTheDocument();
      expect(screen.getByText('CANCELLED')).toBeInTheDocument();
    });

    // Filter by CONFIRMED status
    const statusSelect = screen.getByDisplayValue('All Status');
    fireEvent.change(statusSelect, { target: { value: 'CONFIRMED' } });

    // Should only show confirmed bookings
    expect(screen.getByText('CONFIRMED')).toBeInTheDocument();
    expect(screen.queryByText('PENDING')).not.toBeInTheDocument();
    expect(screen.queryByText('CANCELLED')).not.toBeInTheDocument();
  });

  it('opens create modal when New Booking button is clicked', async () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <BookingsPage />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('New Booking')).toBeInTheDocument();
    });

    const newBookingButton = screen.getByText('New Booking');
    fireEvent.click(newBookingButton);

    expect(screen.getByTestId('modal')).toBeInTheDocument();
    expect(screen.getByTestId('modal-title')).toHaveTextContent('Create New Booking');
    expect(screen.getByTestId('booking-form-mode')).toHaveTextContent('create');
  });

  it('opens edit modal when edit button is clicked', async () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <BookingsPage />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Sydney Tour Group')).toBeInTheDocument();
    });

    // Click the first edit button
    const editButtons = screen.getAllByTitle('Edit booking');
    fireEvent.click(editButtons[0]);

    expect(screen.getByTestId('modal')).toBeInTheDocument();
    expect(screen.getByTestId('modal-title')).toHaveTextContent('Edit Booking');
    expect(screen.getByTestId('booking-form-mode')).toHaveTextContent('edit');
  });

  it('opens view modal when view button is clicked', async () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <BookingsPage />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Sydney Tour Group')).toBeInTheDocument();
    });

    // Click the first view button
    const viewButtons = screen.getAllByTitle('View booking');
    fireEvent.click(viewButtons[0]);

    expect(screen.getByTestId('modal')).toBeInTheDocument();
    expect(screen.getByTestId('modal-title')).toHaveTextContent('Booking Details');

    // Check that booking details are displayed
    expect(screen.getByText('Sydney Tour Group')).toBeInTheDocument();
    expect(screen.getByText('15 people')).toBeInTheDocument();
    expect(screen.getByText('+61400987654')).toBeInTheDocument();
    expect(screen.getByText('$1,250')).toBeInTheDocument();
    expect(screen.getByText('John Driver')).toBeInTheDocument();
    expect(screen.getByText('Deluxe Suite')).toBeInTheDocument();
    expect(screen.getByText('Special requirements noted')).toBeInTheDocument();
  });

  it('opens delete confirmation when delete button is clicked', async () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <BookingsPage />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Sydney Tour Group')).toBeInTheDocument();
    });

    // Click the first delete button
    const deleteButtons = screen.getAllByTitle('Delete booking');
    fireEvent.click(deleteButtons[0]);

    expect(screen.getByTestId('confirm-dialog')).toBeInTheDocument();
    expect(screen.getByTestId('confirm-title')).toHaveTextContent('Delete Booking');
    expect(screen.getByTestId('confirm-message')).toHaveTextContent('Are you sure you want to delete this booking for "Sydney Tour Group"?');
  });

  it('deletes booking when confirmed', async () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <BookingsPage />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Sydney Tour Group')).toBeInTheDocument();
    });

    // Click delete button
    const deleteButtons = screen.getAllByTitle('Delete booking');
    fireEvent.click(deleteButtons[0]);

    // Confirm deletion
    const confirmButton = screen.getByTestId('confirm-delete');
    fireEvent.click(confirmButton);

    // Wait for deletion to complete
    await waitFor(() => {
      expect(screen.queryByTestId('confirm-dialog')).not.toBeInTheDocument();
    });
  });

  it('closes modals when close buttons are clicked', async () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <BookingsPage />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('New Booking')).toBeInTheDocument();
    });

    // Open create modal
    const newBookingButton = screen.getByText('New Booking');
    fireEvent.click(newBookingButton);

    expect(screen.getByTestId('modal')).toBeInTheDocument();

    // Close modal
    const closeButton = screen.getByTestId('modal-close');
    fireEvent.click(closeButton);

    expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
  });

  it('handles booking form submission', async () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <BookingsPage />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('New Booking')).toBeInTheDocument();
    });

    // Open create modal
    const newBookingButton = screen.getByText('New Booking');
    fireEvent.click(newBookingButton);

    // Submit form
    const submitButton = screen.getByTestId('booking-form-submit');
    fireEvent.click(submitButton);

    // Modal should close
    expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
  });

  it('shows empty state when no bookings match filters', async () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <BookingsPage />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Sydney Tour Group')).toBeInTheDocument();
    });

    // Search for something that won't match
    const searchInput = screen.getByPlaceholderText('Search bookings...');
    fireEvent.change(searchInput, { target: { value: 'nonexistent' } });

    expect(screen.getByText('No bookings found')).toBeInTheDocument();
  });
});
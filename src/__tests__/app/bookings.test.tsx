import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { render, createMockResponse } from '../utils/testUtils';
import BookingsPage from '@/app/bookings/page';
import { GET_BOOKINGS, DELETE_BOOKING } from '@/lib/graphql';
import { mockBookings, mockGraphQLResponses, mockMutationResponses } from '../utils/mockData';

// Mock the MainLayout component
jest.mock('@/components/layout/MainLayout', () => {
  return function MockMainLayout({ children }: { children: React.ReactNode }) {
    return <div data-testid="main-layout">{children}</div>;
  };
});

// Mock the form components
jest.mock('@/components/forms/BookingForm', () => {
  return function MockBookingForm({ onSubmit, onCancel, booking }: any) {
    return (
      <div data-testid="booking-form">
        <button onClick={onSubmit}>Submit Form</button>
        <button onClick={onCancel}>Cancel Form</button>
        {booking && <span data-testid="edit-mode">Edit Mode: {booking.id}</span>}
      </div>
    );
  };
});

// Mock the UI components
jest.mock('@/components/ui/Modal', () => {
  return function MockModal({ isOpen, title, children, onClose }: any) {
    return isOpen ? (
      <div data-testid="modal">
        <h2>{title}</h2>
        <button onClick={onClose}>Close Modal</button>
        {children}
      </div>
    ) : null;
  };
});

jest.mock('@/components/ui/ConfirmDialog', () => {
  return function MockConfirmDialog({ isOpen, title, message, onConfirm, onClose }: any) {
    return isOpen ? (
      <div data-testid="confirm-dialog">
        <h3>{title}</h3>
        <p>{message}</p>
        <button onClick={onConfirm}>Confirm</button>
        <button onClick={onClose}>Cancel</button>
      </div>
    ) : null;
  };
});

describe('BookingsPage', () => {
  const getBookingsMock = createMockResponse(
    { query: GET_BOOKINGS },
    mockGraphQLResponses.GET_BOOKINGS
  );

  it('renders bookings page correctly', async () => {
    const mocks = [getBookingsMock];
    render(<BookingsPage />, { mocks });

    expect(screen.getByText('Bookings')).toBeInTheDocument();
    expect(screen.getByText('Manage all travel bookings')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /new booking/i })).toBeInTheDocument();
  });

  it('renders bookings table after loading', async () => {
    const mocks = [getBookingsMock];
    render(<BookingsPage />, { mocks });

    await waitFor(() => {
      expect(screen.getByText('Test Group 1')).toBeInTheDocument();
      expect(screen.getByText('Test Group 2')).toBeInTheDocument();
      expect(screen.getByText('John Driver')).toBeInTheDocument();
      expect(screen.getByText('Standard Room 101')).toBeInTheDocument();
    });
  });

  it('filters bookings by search term', async () => {
    const user = userEvent.setup();
    const mocks = [getBookingsMock];
    render(<BookingsPage />, { mocks });

    await waitFor(() => {
      expect(screen.getByText('Test Group 1')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/search bookings/i);
    await user.type(searchInput, 'Test Group 1');

    expect(screen.getByText('Test Group 1')).toBeInTheDocument();
    expect(screen.queryByText('Test Group 2')).not.toBeInTheDocument();
  });

  it('filters bookings by status', async () => {
    const user = userEvent.setup();
    const mocks = [getBookingsMock];
    render(<BookingsPage />, { mocks });

    await waitFor(() => {
      expect(screen.getByText('Test Group 1')).toBeInTheDocument();
    });

    const statusFilter = screen.getByDisplayValue('All Status');
    await user.selectOptions(statusFilter, 'CONFIRMED');

    expect(screen.getByText('Test Group 1')).toBeInTheDocument();
    expect(screen.queryByText('Test Group 2')).not.toBeInTheDocument();
  });

  it('opens create modal when new booking button is clicked', async () => {
    const user = userEvent.setup();
    const mocks = [getBookingsMock];
    render(<BookingsPage />, { mocks });

    const newBookingButton = screen.getByRole('button', { name: /new booking/i });
    await user.click(newBookingButton);

    expect(screen.getByTestId('modal')).toBeInTheDocument();
    expect(screen.getByText('Create New Booking')).toBeInTheDocument();
    expect(screen.getByTestId('booking-form')).toBeInTheDocument();
  });

  it('opens view modal when view button is clicked', async () => {
    const user = userEvent.setup();
    const mocks = [getBookingsMock];
    render(<BookingsPage />, { mocks });

    await waitFor(() => {
      expect(screen.getByText('Test Group 1')).toBeInTheDocument();
    });

    const viewButtons = screen.getAllByTitle('View booking');
    await user.click(viewButtons[0]);

    expect(screen.getByTestId('modal')).toBeInTheDocument();
    expect(screen.getByText('Booking Details')).toBeInTheDocument();
  });

  it('opens edit modal when edit button is clicked', async () => {
    const user = userEvent.setup();
    const mocks = [getBookingsMock];
    render(<BookingsPage />, { mocks });

    await waitFor(() => {
      expect(screen.getByText('Test Group 1')).toBeInTheDocument();
    });

    const editButtons = screen.getAllByTitle('Edit booking');
    await user.click(editButtons[0]);

    expect(screen.getByTestId('modal')).toBeInTheDocument();
    expect(screen.getByText('Edit Booking')).toBeInTheDocument();
    expect(screen.getByTestId('edit-mode')).toBeInTheDocument();
  });

  it('opens delete confirmation when delete button is clicked', async () => {
    const user = userEvent.setup();
    const mocks = [getBookingsMock];
    render(<BookingsPage />, { mocks });

    await waitFor(() => {
      expect(screen.getByText('Test Group 1')).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByTitle('Delete booking');
    await user.click(deleteButtons[0]);

    expect(screen.getByTestId('confirm-dialog')).toBeInTheDocument();
    expect(screen.getByText('Delete Booking')).toBeInTheDocument();
    expect(screen.getByText(/are you sure you want to delete/i)).toBeInTheDocument();
  });

  it('deletes booking when confirmed', async () => {
    const user = userEvent.setup();
    const deleteBookingMock = createMockResponse(
      {
        query: DELETE_BOOKING,
        variables: { id: mockBookings[0].id },
      },
      mockMutationResponses.DELETE_BOOKING
    );

    const mocks = [getBookingsMock, deleteBookingMock, getBookingsMock];
    render(<BookingsPage />, { mocks });

    await waitFor(() => {
      expect(screen.getByText('Test Group 1')).toBeInTheDocument();
    });

    // Click delete button
    const deleteButtons = screen.getAllByTitle('Delete booking');
    await user.click(deleteButtons[0]);

    // Confirm deletion
    const confirmButton = screen.getByRole('button', { name: /confirm/i });
    await user.click(confirmButton);

    await waitFor(() => {
      expect(screen.queryByTestId('confirm-dialog')).not.toBeInTheDocument();
    });
  });

  it('displays booking statistics correctly', async () => {
    const mocks = [getBookingsMock];
    render(<BookingsPage />, { mocks });

    await waitFor(() => {
      expect(screen.getByText('2')).toBeInTheDocument(); // Total bookings
      expect(screen.getByText('1')).toBeInTheDocument(); // Confirmed
      expect(screen.getByText('1')).toBeInTheDocument(); // Pending
      expect(screen.getByText('$1,850')).toBeInTheDocument(); // Total revenue
    });
  });

  it('displays status badges with correct colors', async () => {
    const mocks = [getBookingsMock];
    render(<BookingsPage />, { mocks });

    await waitFor(() => {
      const confirmedBadge = screen.getByText('CONFIRMED');
      const pendingBadge = screen.getByText('PENDING');

      expect(confirmedBadge).toHaveClass('bg-green-100', 'text-green-800');
      expect(pendingBadge).toHaveClass('bg-yellow-100', 'text-yellow-800');
    });
  });

  it('formats currency correctly', async () => {
    const mocks = [getBookingsMock];
    render(<BookingsPage />, { mocks });

    await waitFor(() => {
      expect(screen.getByText('$1,050')).toBeInTheDocument();
      expect(screen.getByText('$800')).toBeInTheDocument();
    });
  });

  it('formats dates correctly', async () => {
    const mocks = [getBookingsMock];
    render(<BookingsPage />, { mocks });

    await waitFor(() => {
      // Should display formatted dates (exact format depends on locale)
      expect(screen.getByText(/2\/1\/2024/)).toBeInTheDocument();
      expect(screen.getByText(/2\/7\/2024/)).toBeInTheDocument();
    });
  });

  it('handles loading state', () => {
    const mocks = [getBookingsMock];
    render(<BookingsPage />, { mocks });

    expect(screen.getByTestId('main-layout')).toBeInTheDocument();
  });

  it('handles error state', async () => {
    const errorMock = createMockResponse(
      { query: GET_BOOKINGS },
      null,
      new Error('Failed to fetch bookings')
    );

    render(<BookingsPage />, { mocks: [errorMock] });

    await waitFor(() => {
      expect(screen.getByText(/error loading bookings/i)).toBeInTheDocument();
    });
  });

  it('shows no bookings found message when list is empty', async () => {
    const emptyMock = createMockResponse(
      { query: GET_BOOKINGS },
      { bookings: [] }
    );

    render(<BookingsPage />, { mocks: [emptyMock] });

    await waitFor(() => {
      expect(screen.getByText('No bookings found')).toBeInTheDocument();
    });
  });

  it('closes modals when form submission is successful', async () => {
    const user = userEvent.setup();
    const mocks = [getBookingsMock];
    render(<BookingsPage />, { mocks });

    // Open create modal
    const newBookingButton = screen.getByRole('button', { name: /new booking/i });
    await user.click(newBookingButton);

    expect(screen.getByTestId('modal')).toBeInTheDocument();

    // Submit form (mocked to call onSubmit)
    const submitButton = screen.getByRole('button', { name: /submit form/i });
    await user.click(submitButton);

    // Modal should close
    expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
  });
});
import { render, screen, waitFor } from '@testing-library/react';
import { MockedProvider } from '@apollo/client/testing';
import Dashboard from '@/components/Dashboard';
import { GET_BOOKINGS, GET_DRIVERS, GET_GROUPS, GET_ROOMS, GET_VEHICLES } from '@/lib/graphql';

// Mock Next.js Link component
jest.mock('next/link', () => {
  const MockLink = ({ children, href }: { children: React.ReactNode; href: string }) => {
    return <a href={href}>{children}</a>;
  };
  MockLink.displayName = 'MockLink';
  return MockLink;
});

// Mock data for tests
const mockBookings = [
  {
    id: '1',
    groupId: 'group1',
    startDate: '2025-01-15',
    endDate: '2025-01-20',
    status: 'CONFIRMED',
    totalAmount: 1500,
    notes: 'Test booking',
    createdAt: '2025-01-10T00:00:00Z',
    updatedAt: '2025-01-12T00:00:00Z',
    group: {
      id: 'group1',
      name: 'Adventure Tours Inc',
      numberOfPeople: 8,
      contactPhone: '+1234567890',
    },
    driver: {
      id: 'driver1',
      name: 'John Smith',
      phone: '+1234567891',
    },
    room: {
      id: 'room1',
      name: 'Mountain View Suite',
      type: 'Suite',
    },
  },
  {
    id: '2',
    groupId: 'group2',
    startDate: '2025-01-22',
    endDate: '2025-01-25',
    status: 'PENDING',
    totalAmount: 2000,
    notes: null,
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
    group: {
      id: 'group2',
      name: 'Corporate Retreat',
      numberOfPeople: 12,
      contactPhone: '+1234567892',
    },
    driver: null,
    room: null,
  },
  {
    id: '3',
    groupId: 'group3',
    startDate: '2025-01-05',
    endDate: '2025-01-08',
    status: 'COMPLETED',
    totalAmount: 1200,
    notes: 'Completed successfully',
    createdAt: '2024-12-20T00:00:00Z',
    updatedAt: '2025-01-08T00:00:00Z',
    group: {
      id: 'group3',
      name: 'Family Vacation',
      numberOfPeople: 4,
      contactPhone: '+1234567893',
    },
    driver: {
      id: 'driver2',
      name: 'Jane Doe',
      phone: '+1234567894',
    },
    room: {
      id: 'room2',
      name: 'Beach House',
      type: 'Villa',
    },
  },
];

const mockDrivers = [
  {
    id: 'driver1',
    name: 'John Smith',
    phone: '+1234567891',
    email: 'john@example.com',
    licenseNumber: 'DL123456',
    available: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'driver2',
    name: 'Jane Doe',
    phone: '+1234567894',
    email: 'jane@example.com',
    licenseNumber: 'DL654321',
    available: false,
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z',
  },
];

const mockGroups = [
  {
    id: 'group1',
    name: 'Adventure Tours Inc',
    numberOfPeople: 8,
    contactPhone: '+1234567890',
    comments: 'Regular customer',
    startDate: '2025-01-15',
    endDate: '2025-01-20',
    createdAt: '2025-01-10T00:00:00Z',
    updatedAt: '2025-01-10T00:00:00Z',
  },
  {
    id: 'group2',
    name: 'Corporate Retreat',
    numberOfPeople: 12,
    contactPhone: '+1234567892',
    comments: null,
    startDate: '2025-01-22',
    endDate: '2025-01-25',
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },
];

const mockRooms = [
  {
    id: 'room1',
    name: 'Mountain View Suite',
    type: 'Suite',
    capacity: 4,
    available: true,
    pricePerNight: 250,
    description: 'Beautiful mountain views',
    amenities: ['WiFi', 'TV', 'Mini Bar'],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'room2',
    name: 'Beach House',
    type: 'Villa',
    capacity: 8,
    available: false,
    pricePerNight: 400,
    description: 'Beachfront villa',
    amenities: ['WiFi', 'Kitchen', 'Pool'],
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z',
  },
];

const mockVehicles = [
  {
    id: 'vehicle1',
    make: 'Toyota',
    model: 'Hiace',
    year: 2022,
    licensePlate: 'ABC123',
    capacity: 12,
    type: 'VAN',
    available: true,
    driverId: 'driver1',
    driver: {
      id: 'driver1',
      name: 'John Smith',
      phone: '+1234567891',
    },
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'vehicle2',
    make: 'Mercedes',
    model: 'Sprinter',
    year: 2023,
    licensePlate: 'XYZ789',
    capacity: 16,
    type: 'BUS',
    available: false,
    driverId: 'driver2',
    driver: {
      id: 'driver2',
      name: 'Jane Doe',
      phone: '+1234567894',
    },
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z',
  },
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
      query: GET_DRIVERS,
    },
    result: {
      data: {
        drivers: mockDrivers,
      },
    },
  },
  {
    request: {
      query: GET_GROUPS,
    },
    result: {
      data: {
        groups: mockGroups,
      },
    },
  },
  {
    request: {
      query: GET_ROOMS,
    },
    result: {
      data: {
        rooms: mockRooms,
      },
    },
  },
  {
    request: {
      query: GET_VEHICLES,
    },
    result: {
      data: {
        vehicles: mockVehicles,
      },
    },
  },
];

describe('Dashboard Component', () => {
  it('renders dashboard header correctly', async () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <Dashboard />
      </MockedProvider>
    );

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Welcome to your travel management system')).toBeInTheDocument();
  });

  it('displays loading state initially', () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <Dashboard />
      </MockedProvider>
    );

    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('calculates and displays total revenue correctly', async () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <Dashboard />
      </MockedProvider>
    );

    await waitFor(() => {
      // Total revenue: 1500 + 2000 + 1200 = 4700
      expect(screen.getByText('$4,700')).toBeInTheDocument();
      expect(screen.getByText('Total Revenue')).toBeInTheDocument();
    });
  });

  it('displays correct booking statistics', async () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <Dashboard />
      </MockedProvider>
    );

    await waitFor(() => {
      // Active bookings: CONFIRMED (1) + PENDING (1) = 2 out of 3 total
      expect(screen.getByText('2/3')).toBeInTheDocument();
      expect(screen.getByText('Active Bookings')).toBeInTheDocument();
      expect(screen.getByText('1 pending')).toBeInTheDocument();
    });
  });

  it('displays correct driver availability', async () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <Dashboard />
      </MockedProvider>
    );

    await waitFor(() => {
      // Available drivers: 1 out of 2 total
      expect(screen.getByText('1/2')).toBeInTheDocument();
      expect(screen.getByText('Available Drivers')).toBeInTheDocument();
    });
  });

  it('displays correct room availability', async () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <Dashboard />
      </MockedProvider>
    );

    await waitFor(() => {
      // Available rooms: 1 out of 2 total
      expect(screen.getByText('1/2')).toBeInTheDocument();
      expect(screen.getByText('Available Rooms')).toBeInTheDocument();
    });
  });

  it('displays correct vehicle statistics', async () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <Dashboard />
      </MockedProvider>
    );

    await waitFor(() => {
      // Available vehicles: 1 out of 2 total
      expect(screen.getByText('1/2')).toBeInTheDocument();
      expect(screen.getByText('Available Vehicles')).toBeInTheDocument();
    });
  });

  it('displays booking status breakdown correctly', async () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <Dashboard />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Booking Status Overview')).toBeInTheDocument();

      // Check each status count
      expect(screen.getByText('1')).toBeInTheDocument(); // PENDING
      expect(screen.getByText('Pending')).toBeInTheDocument();

      // There should be multiple "1"s - for PENDING, CONFIRMED, COMPLETED
      const statusCounts = screen.getAllByText('1');
      expect(statusCounts.length).toBeGreaterThanOrEqual(3);

      expect(screen.getByText('Confirmed')).toBeInTheDocument();
      expect(screen.getByText('Completed')).toBeInTheDocument();
      expect(screen.getByText('Cancelled')).toBeInTheDocument();
    });
  });

  it('displays recent bookings correctly', async () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <Dashboard />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Recent Bookings')).toBeInTheDocument();
      expect(screen.getByText('Adventure Tours Inc')).toBeInTheDocument();
      expect(screen.getByText('Corporate Retreat')).toBeInTheDocument();
      expect(screen.getByText('8 people')).toBeInTheDocument();
      expect(screen.getByText('12 people')).toBeInTheDocument();
      expect(screen.getByText('$1,500')).toBeInTheDocument();
      expect(screen.getByText('$2,000')).toBeInTheDocument();
    });
  });

  it('displays functional quick action buttons with correct links', async () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <Dashboard />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Quick Actions')).toBeInTheDocument();

      // Check that quick action buttons are rendered as links
      const createBookingLink = screen.getByRole('link', { name: /Create New Booking/i });
      expect(createBookingLink).toHaveAttribute('href', '/bookings');

      const addGroupLink = screen.getByRole('link', { name: /Add New Group/i });
      expect(addGroupLink).toHaveAttribute('href', '/groups');

      const registerDriverLink = screen.getByRole('link', { name: /Register Driver/i });
      expect(registerDriverLink).toHaveAttribute('href', '/drivers');

      const viewCalendarLink = screen.getByRole('link', { name: /View Calendar/i });
      expect(viewCalendarLink).toHaveAttribute('href', '/calendar');
    });
  });

  it('displays recent activity feed correctly', async () => {
    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <Dashboard />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Recent Activity')).toBeInTheDocument();

      // Check for activity messages based on booking statuses
      expect(screen.getByText('Booking confirmed for Adventure Tours Inc')).toBeInTheDocument();
      expect(screen.getByText('Booking pending for Corporate Retreat')).toBeInTheDocument();
      expect(screen.getByText('Booking completed for Family Vacation')).toBeInTheDocument();
    });
  });

  it('calculates monthly revenue correctly based on current date', async () => {
    // Mock current date to January 2025 to match our test data
    const mockDate = new Date('2025-01-15');
    jest.spyOn(global, 'Date').mockImplementation(() => mockDate);

    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <Dashboard />
      </MockedProvider>
    );

    await waitFor(() => {
      // Only bookings created in January 2025 should count toward monthly revenue
      // mockBookings[0] and mockBookings[1] were created in January 2025
      // Total: 1500 + 2000 = 3500
      expect(screen.getByText('$3,500 this month')).toBeInTheDocument();
    });

    // Restore original Date implementation
    jest.restoreAllMocks();
  });

  it('handles empty data gracefully', async () => {
    const emptyMocks = [
      {
        request: { query: GET_BOOKINGS },
        result: { data: { bookings: [] } },
      },
      {
        request: { query: GET_DRIVERS },
        result: { data: { drivers: [] } },
      },
      {
        request: { query: GET_GROUPS },
        result: { data: { groups: [] } },
      },
      {
        request: { query: GET_ROOMS },
        result: { data: { rooms: [] } },
      },
      {
        request: { query: GET_VEHICLES },
        result: { data: { vehicles: [] } },
      },
    ];

    render(
      <MockedProvider mocks={emptyMocks} addTypename={false}>
        <Dashboard />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('$0')).toBeInTheDocument(); // Total revenue
      expect(screen.getByText('0/0')).toBeInTheDocument(); // Active bookings
      expect(screen.getByText('No recent bookings')).toBeInTheDocument();
      expect(screen.getByText('No recent activity')).toBeInTheDocument();
    });
  });
});
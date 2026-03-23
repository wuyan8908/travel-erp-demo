import { User, Driver, Group, Room, Booking } from '@/types';

export const mockUsers: User[] = [
  {
    id: '1',
    email: 'admin@example.com',
    name: 'Admin User',
    role: 'ADMIN',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: '2',
    email: 'agent@example.com',
    name: 'Agent User',
    role: 'AGENT',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
];

export const mockDrivers: Driver[] = [
  {
    id: '1',
    name: 'John Driver',
    phone: '+61400123456',
    email: 'john@example.com',
    licenseNumber: 'DL123456',
    available: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: '2',
    name: 'Jane Driver',
    phone: '+61400789012',
    email: 'jane@example.com',
    licenseNumber: 'DL789012',
    available: false,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
];

export const mockGroups: Group[] = [
  {
    id: '1',
    name: 'Test Group 1',
    numberOfPeople: 4,
    contactPhone: '+61400123456',
    comments: 'Test group for family vacation',
    startDate: '2024-02-01T00:00:00.000Z',
    endDate: '2024-02-07T00:00:00.000Z',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: '2',
    name: 'Test Group 2',
    numberOfPeople: 2,
    contactPhone: '+61400789012',
    startDate: '2024-03-01T00:00:00.000Z',
    endDate: '2024-03-05T00:00:00.000Z',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
];

export const mockRooms: Room[] = [
  {
    id: '1',
    name: 'Standard Room 101',
    type: 'STANDARD',
    capacity: 2,
    available: true,
    pricePerNight: 150,
    description: 'Comfortable standard room with city view',
    amenities: ['WiFi', 'Air Conditioning', 'TV'],
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: '2',
    name: 'Deluxe Suite 201',
    type: 'DELUXE',
    capacity: 4,
    available: false,
    pricePerNight: 300,
    description: 'Luxurious suite with ocean view',
    amenities: ['WiFi', 'Air Conditioning', 'TV', 'Mini Bar', 'Ocean View', 'Balcony'],
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
];

export const mockBookings: Booking[] = [
  {
    id: '1',
    groupId: '1',
    group: mockGroups[0],
    driverId: '1',
    driver: mockDrivers[0],
    roomId: '1',
    room: mockRooms[0],
    startDate: '2024-02-01T00:00:00.000Z',
    endDate: '2024-02-07T00:00:00.000Z',
    status: 'CONFIRMED',
    totalAmount: 1050,
    notes: 'Special requirements: late check-in',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: '2',
    groupId: '2',
    group: mockGroups[1],
    startDate: '2024-03-01T00:00:00.000Z',
    endDate: '2024-03-05T00:00:00.000Z',
    status: 'PENDING',
    totalAmount: 800,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
];

// Mock GraphQL responses
export const mockGraphQLResponses = {
  GET_USERS: { users: mockUsers },
  GET_DRIVERS: { drivers: mockDrivers },
  GET_GROUPS: { groups: mockGroups },
  GET_ROOMS: { rooms: mockRooms },
  GET_BOOKINGS: { bookings: mockBookings },
};

export const mockMutationResponses = {
  CREATE_USER: { createUser: { ...mockUsers[0], id: 'new-user-id' } },
  UPDATE_USER: { updateUser: mockUsers[0] },
  DELETE_USER: { deleteUser: { success: true } },
  CREATE_DRIVER: { createDriver: { ...mockDrivers[0], id: 'new-driver-id' } },
  UPDATE_DRIVER: { updateDriver: mockDrivers[0] },
  DELETE_DRIVER: { deleteDriver: { success: true } },
  CREATE_GROUP: { createGroup: { ...mockGroups[0], id: 'new-group-id' } },
  UPDATE_GROUP: { updateGroup: mockGroups[0] },
  DELETE_GROUP: { deleteGroup: { success: true } },
  CREATE_ROOM: { createRoom: { ...mockRooms[0], id: 'new-room-id' } },
  UPDATE_ROOM: { updateRoom: mockRooms[0] },
  DELETE_ROOM: { deleteRoom: { success: true } },
  CREATE_BOOKING: { createBooking: { ...mockBookings[0], id: 'new-booking-id' } },
  UPDATE_BOOKING: { updateBooking: mockBookings[0] },
  DELETE_BOOKING: { deleteBooking: { success: true } },
};
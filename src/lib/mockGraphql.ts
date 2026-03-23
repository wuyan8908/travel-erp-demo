import {
  ApolloLink,
  FetchResult,
  Observable,
  Operation,
} from '@apollo/client';
import { mockData } from '@/lib/mockData';
import { Group, Product } from '@/types';

type MockVariables = Record<string, unknown>;

const isIsoInRange = (value: string, startDate?: string, endDate?: string) => {
  if (!startDate || !endDate) return true;
  const normalized = value.slice(0, 10);
  return normalized >= startDate.slice(0, 10) && normalized <= endDate.slice(0, 10);
};

const ok = (data: Record<string, unknown>): FetchResult<Record<string, unknown>> => ({ data });

const buildMockAuthPayload = (email?: string) => ({
  token: 'mock-demo-token',
  user: {
    id: '1',
    email: email || 'admin@example.com',
    name: 'Admin User',
    role: 'ADMIN',
  },
});

const findProduct = (id?: string | null) => mockData.products.find((product) => product.id === id) || null;
const findDriver = (id?: string | null) => mockData.drivers.find((driver) => driver.id === id) || null;
const findRoom = (id?: string | null) => mockData.rooms.find((room) => room.id === id) || null;

const createMockGroupRecord = (variables: MockVariables) => {
  const product = findProduct(variables.productId);
  return {
    id: 'mock-created-group',
    name: String(variables.name || 'Mock Group'),
    numberOfPeople: Number(variables.numberOfPeople || 0),
    contactPhone: String(variables.contactPhone || ''),
    comments: String(variables.comments || ''),
    startDate: String(variables.startDate || new Date().toISOString()),
    endDate: String(variables.endDate || new Date().toISOString()),
    productId: variables.productId || null,
    product,
    tourType: (variables.tourType as Group['tourType']) || 'GROUP_JOIN',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
};

const createMockBookingRecord = (variables: MockVariables) => {
  const group = mockData.groups.find((item) => item.id === variables.groupId) || mockData.groups[0];
  const driver = findDriver(variables.driverId);
  const room = findRoom(variables.roomId);
  return {
    id: 'mock-created-booking',
    name: String(variables.name || `${group.name} Booking`),
    groupId: group.id,
    group,
    driverId: variables.driverId || null,
    driver,
    roomId: variables.roomId || null,
    room,
    startDate: String(variables.startDate || new Date().toISOString()),
    endDate: String(variables.endDate || new Date().toISOString()),
    status: 'PENDING',
    totalAmount: Number(variables.totalAmount || 0),
    notes: String(variables.notes || ''),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
};

const createMockProductRecord = (variables: MockVariables) => {
  const individualTours = (variables.individualTourIds || [])
    .map((id: string) => findProduct(id))
    .filter(Boolean) as Product[];

  return {
    id: 'mock-created-product',
    name: String(variables.name || 'Mock Product'),
    type: (variables.type as Product['type']) || 'INDIVIDUAL',
    duration: Number(variables.duration || 1),
    description: String(variables.description || ''),
    price: Number(variables.price || 0),
    isActive: true,
    individualTourIds: Array.isArray(variables.individualTourIds)
      ? (variables.individualTourIds as string[])
      : [],
    individualTours,
    tourDetails: (variables.tourDetails as Product['tourDetails']) || null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
};

const createMockNotification = (variables: MockVariables) => ({
  id: 'mock-notification',
  userId: String(variables.userId || '1'),
  type: (variables.type as 'SMS' | 'EMAIL' | 'PUSH' | 'IN_APP') || 'IN_APP',
  status: 'PENDING',
  priority: (variables.priority as 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT') || 'NORMAL',
  title: String(variables.title || 'Mock Notification'),
  message: String(variables.message || ''),
  recipient: String(variables.recipient || ''),
  metadata: (variables.metadata as Record<string, unknown>) || {},
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

export const resolveMockOperation = (
  operationName: string | undefined,
  variables: MockVariables = {},
): FetchResult<Record<string, unknown>> => {
  switch (operationName) {
    case 'GetUsers':
      return ok({ users: mockData.users });
    case 'GetDrivers':
      return ok({ drivers: mockData.drivers });
    case 'GetAvailableDrivers':
      return ok({ availableDrivers: mockData.drivers.filter((driver) => driver.available) });
    case 'GetGroups':
    case 'GetGroupsForTourOps':
      return ok({ groups: mockData.groups });
    case 'GetRooms':
      return ok({ rooms: mockData.rooms });
    case 'GetAvailableRooms':
      return ok({ availableRooms: mockData.rooms.filter((room) => room.available) });
    case 'GetVehicles':
      return ok({ vehicles: mockData.vehicles });
    case 'GetAvailableVehicles':
      return ok({ availableVehicles: mockData.vehicles.filter((vehicle) => vehicle.available) });
    case 'GetVehiclesByDriver':
      return ok({
        vehiclesByDriver: mockData.vehicles.filter((vehicle) => vehicle.driverId === variables.driverId),
      });
    case 'GetBookings':
      return ok({ bookings: mockData.bookings });
    case 'GetBookingsByDateRange':
      return ok({
        bookingsByDateRange: mockData.bookings.filter(
          (booking) =>
            isIsoInRange(booking.startDate, variables.startDate, variables.endDate) ||
            isIsoInRange(booking.endDate, variables.startDate, variables.endDate),
        ),
      });
    case 'GetNotifications':
      return ok({
        notifications: mockData.notifications.filter((notification) => notification.userId === variables.userId),
      });
    case 'GetNotification':
      return ok({
        notification: mockData.notifications.find((notification) => notification.id === variables.id) || null,
      });
    case 'GetProducts':
      return ok({ products: mockData.products });
    case 'GetProduct':
      return ok({ product: findProduct(variables.id) });
    case 'GetActiveProducts':
      return ok({ activeProducts: mockData.products.filter((product) => product.isActive) });
    case 'GetIndividualProducts':
      return ok({ individualProducts: mockData.products.filter((product) => product.type === 'INDIVIDUAL') });
    case 'GetCombinationProducts':
      return ok({ combinationProducts: mockData.products.filter((product) => product.type === 'COMBINATION') });
    case 'Login':
      return ok({ login: buildMockAuthPayload(variables.email) });
    case 'Register':
      return ok({ register: buildMockAuthPayload(variables.email) });
    case 'CreateUser':
    case 'UpdateUser':
      return ok({
        [operationName === 'CreateUser' ? 'createUser' : 'updateUser']: {
          id: variables.id || 'mock-user',
          email: variables.email,
          name: variables.name,
          role: variables.role || 'AGENT',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      });
    case 'DeleteUser':
      return ok({ deleteUser: true });
    case 'CreateDriver':
    case 'UpdateDriver':
      return ok({
        [operationName === 'CreateDriver' ? 'createDriver' : 'updateDriver']: {
          id: variables.id || 'mock-driver',
          name: variables.name,
          phone: variables.phone,
          email: variables.email || null,
          licenseNumber: variables.licenseNumber,
          available: variables.available ?? true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      });
    case 'DeleteDriver':
      return ok({ deleteDriver: true });
    case 'CreateGroup':
      return ok({ createGroup: createMockGroupRecord(variables) });
    case 'UpdateGroup':
      return ok({
        updateGroup: {
          ...createMockGroupRecord({
            ...mockData.groups.find((group) => group.id === variables.id),
            ...variables,
          }),
          id: variables.id,
        },
      });
    case 'DeleteGroup':
      return ok({ deleteGroup: true });
    case 'CreateRoom':
    case 'UpdateRoom':
      return ok({
        [operationName === 'CreateRoom' ? 'createRoom' : 'updateRoom']: {
          id: variables.id || 'mock-room',
          name: variables.name,
          type: variables.type,
          capacity: variables.capacity,
          available: variables.available ?? true,
          pricePerNight: variables.pricePerNight,
          description: variables.description || '',
          amenities: variables.amenities || [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      });
    case 'DeleteRoom':
      return ok({ deleteRoom: true });
    case 'CreateVehicle':
    case 'UpdateVehicle':
      return ok({
        [operationName === 'CreateVehicle' ? 'createVehicle' : 'updateVehicle']: {
          id: variables.id || 'mock-vehicle',
          make: variables.make,
          model: variables.model,
          year: variables.year,
          licensePlate: variables.licensePlate,
          capacity: variables.capacity,
          type: variables.type,
          available: variables.available ?? true,
          driverId: variables.driverId || null,
          driver: findDriver(variables.driverId),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      });
    case 'DeleteVehicle':
      return ok({ deleteVehicle: true });
    case 'CreateBooking':
      return ok({ createBooking: createMockBookingRecord(variables) });
    case 'UpdateBooking':
      return ok({
        updateBooking: {
          ...createMockBookingRecord({
            ...mockData.bookings.find((booking) => booking.id === variables.id),
            ...variables,
          }),
          id: variables.id,
        },
      });
    case 'DeleteBooking':
      return ok({ deleteBooking: true });
    case 'SendNotification':
      return ok({ sendNotification: createMockNotification(variables) });
    case 'MarkNotificationAsRead':
      return ok({
        markNotificationAsRead: {
          id: variables.id,
          status: 'READ',
          readAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      });
    case 'SendBookingNotification':
      return ok({
        sendBookingNotification: {
          success: true,
          notification: createMockNotification(variables),
          messageId: 'mock-message-id',
          error: null,
        },
      });
    case 'CreateProduct':
      return ok({ createProduct: createMockProductRecord(variables) });
    case 'UpdateProduct':
      return ok({
        updateProduct: {
          ...createMockProductRecord({
            ...findProduct(variables.id),
            ...variables,
          }),
          id: variables.id,
          updatedAt: new Date().toISOString(),
        },
      });
    case 'DeleteProduct':
      return ok({ deleteProduct: true });
    default:
      throw new Error(`Mock GraphQL operation not implemented: ${operationName || 'anonymous-operation'}`);
  }
};

export const createMockApolloLink = () =>
  new ApolloLink((operation: Operation) =>
    new Observable((observer) => {
      try {
        const result = resolveMockOperation(operation.operationName, operation.variables);
        observer.next(result);
        observer.complete();
      } catch (error) {
        observer.error(error);
      }
    }),
  );

export const getMockGroupsForTourOperations = (): Group[] => mockData.groups;

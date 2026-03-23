export type UserRole = 'ADMIN' | 'AGENT' | 'DRIVER';
export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
export type VehicleType = 'BUS' | 'VAN' | 'CAR' | 'TRUCK';
export type ProductType = 'INDIVIDUAL' | 'COMBINATION';
export type TourType = 'CHARTER' | 'GROUP_JOIN';

// Re-export notification types
export * from './notification';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  email?: string;
  licenseNumber: string;
  available: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TourDetails {
  destination: string;
  activities: string[];
  inclusions: string[];
}

export interface Product {
  id: string;
  name: string;
  type: ProductType;
  duration: number;
  description?: string;
  price: number;
  isActive: boolean;
  individualTourIds?: string[];
  individualTours?: Product[];
  tourDetails?: TourDetails;
  createdAt: string;
  updatedAt: string;
}

export interface Group {
  id: string;
  name: string;
  numberOfPeople: number;
  contactPhone: string;
  comments?: string;
  startDate: string;
  endDate: string;
  productId?: string;
  product?: Product;
  tourType: TourType;
  bookings?: Booking[];
  createdAt: string;
  updatedAt: string;
}

export interface Room {
  id: string;
  name: string;
  type: string;
  capacity: number;
  available: boolean;
  pricePerNight: number;
  description?: string;
  amenities?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  licensePlate: string;
  capacity: number;
  type: VehicleType;
  available: boolean;
  driverId?: string;
  driver?: Driver;
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  id: string;
  name?: string;
  groupId: string;
  group: Group;
  driverId?: string;
  driver?: Driver;
  roomId?: string;
  room?: Room;
  startDate: string;
  endDate: string;
  status: BookingStatus;
  totalAmount: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthPayload {
  token: string;
  user: User;
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  backgroundColor?: string;
  borderColor?: string;
  textColor?: string;
  display?: string;
  extendedProps?: {
    booking?: Booking;
    driver?: Driver;
    room?: Room;
    vehicle?: Vehicle;
    type: 'booking' | 'driver' | 'room' | 'vehicle';
  };
}
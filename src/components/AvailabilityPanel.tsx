'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@apollo/client/react';
import { Calendar, Car, Home, User, Clock, CheckCircle, Plus, ExternalLink } from 'lucide-react';
import { GET_AVAILABLE_DRIVERS, GET_AVAILABLE_ROOMS, GET_VEHICLES, GET_BOOKINGS_BY_DATE_RANGE } from '@/lib/graphql';
import { Driver, Room, Vehicle, Booking } from '@/types';

interface AvailabilityPanelProps {
  selectedDate?: Date;
  className?: string;
  onCreateBooking?: () => void;
}

export default function AvailabilityPanel({ selectedDate, className = '', onCreateBooking }: AvailabilityPanelProps) {
  const [dateRange, setDateRange] = useState(() => {
    const date = selectedDate || new Date();
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  });

  const [activeTab, setActiveTab] = useState<'drivers' | 'rooms' | 'vehicles'>('drivers');

  // Update date range when selectedDate changes
  useEffect(() => {
    if (selectedDate) {
      const start = new Date(selectedDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(selectedDate);
      end.setHours(23, 59, 59, 999);
      setDateRange({ start, end });
    }
  }, [selectedDate]);

  // Format dates for GraphQL queries
  const startDateStr = dateRange.start.toISOString().split('T')[0];
  const endDateStr = dateRange.end.toISOString().split('T')[0];

  // Fetch availability data
  const { data: availableDriversData, loading: loadingDrivers } = useQuery(GET_AVAILABLE_DRIVERS, {
    variables: { startDate: startDateStr, endDate: endDateStr },
    fetchPolicy: 'cache-and-network',
  });

  const { data: availableRoomsData, loading: loadingRooms } = useQuery(GET_AVAILABLE_ROOMS, {
    variables: { startDate: startDateStr, endDate: endDateStr },
    fetchPolicy: 'cache-and-network',
  });

  const { data: vehiclesData, loading: loadingVehicles } = useQuery(GET_VEHICLES, {
    fetchPolicy: 'cache-and-network',
  });

  const { data: bookingsData } = useQuery(GET_BOOKINGS_BY_DATE_RANGE, {
    variables: { startDate: startDateStr, endDate: endDateStr },
    fetchPolicy: 'cache-and-network',
  });

  // Calculate vehicle availability (vehicles not assigned to booked drivers)
  const availableVehicles = vehiclesData?.vehicles?.filter((vehicle: Vehicle) => {
    if (!vehicle.available) return false;

    // If vehicle has no driver assigned, it's available
    if (!vehicle.driverId) return true;

    // Check if the driver is booked during this period
    const driverBookings = bookingsData?.bookingsByDateRange?.filter((booking: Booking) =>
      booking.driverId === vehicle.driverId
    ) || [];

    return driverBookings.length === 0;
  }) || [];

  const tabs = [
    {
      id: 'drivers' as const,
      label: 'Drivers',
      icon: User,
      count: availableDriversData?.availableDrivers?.length || 0,
      loading: loadingDrivers
    },
    {
      id: 'rooms' as const,
      label: 'Rooms',
      icon: Home,
      count: availableRoomsData?.availableRooms?.length || 0,
      loading: loadingRooms
    },
    {
      id: 'vehicles' as const,
      label: 'Vehicles',
      icon: Car,
      count: availableVehicles.length,
      loading: loadingVehicles
    },
  ];

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const renderDrivers = () => (
    <div className="space-y-3">
      {availableDriversData?.availableDrivers?.map((driver: Driver) => (
        <div key={driver.id} className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">{driver.name}</p>
              <p className="text-sm text-gray-600">{driver.phone}</p>
              <p className="text-xs text-gray-500">License: {driver.licenseNumber}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1 text-green-600">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm font-medium">Available</span>
            </div>
            <button
              onClick={() => window.open(`/drivers`, '_blank')}
              className="p-1 text-gray-400 hover:text-blue-600 transition-colors cursor-pointer"
              title="View driver details"
            >
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      ))}
      {(!availableDriversData?.availableDrivers || availableDriversData.availableDrivers.length === 0) && (
        <div className="text-center py-8 text-gray-500">
          <User className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>No drivers available for this date</p>
        </div>
      )}
    </div>
  );

  const renderRooms = () => (
    <div className="space-y-3">
      {availableRoomsData?.availableRooms?.map((room: Room) => (
        <div key={room.id} className="flex items-center justify-between p-3 bg-purple-50 border border-purple-200 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
              <Home className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">{room.name}</p>
              <p className="text-sm text-gray-600">{room.type} • Capacity: {room.capacity}</p>
              <p className="text-xs text-gray-500">${room.pricePerNight}/night</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1 text-purple-600">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm font-medium">Available</span>
            </div>
            <button
              onClick={() => window.open(`/rooms`, '_blank')}
              className="p-1 text-gray-400 hover:text-blue-600 transition-colors cursor-pointer"
              title="View room details"
            >
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      ))}
      {(!availableRoomsData?.availableRooms || availableRoomsData.availableRooms.length === 0) && (
        <div className="text-center py-8 text-gray-500">
          <Home className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>No rooms available for this date</p>
        </div>
      )}
    </div>
  );

  const renderVehicles = () => (
    <div className="space-y-3">
      {availableVehicles.map((vehicle: Vehicle) => (
        <div key={vehicle.id} className="flex items-center justify-between p-3 bg-orange-50 border border-orange-200 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
              <Car className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">{vehicle.make} {vehicle.model}</p>
              <p className="text-sm text-gray-600">{vehicle.licensePlate} • {vehicle.type}</p>
              <p className="text-xs text-gray-500">Capacity: {vehicle.capacity} people</p>
              {vehicle.driver && (
                <p className="text-xs text-gray-500">Driver: {vehicle.driver.name}</p>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1 text-orange-600">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm font-medium">Available</span>
            </div>
            <button
              onClick={() => window.open(`/vehicles`, '_blank')}
              className="p-1 text-gray-400 hover:text-blue-600 transition-colors cursor-pointer"
              title="View vehicle details"
            >
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      ))}
      {availableVehicles.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <Car className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>No vehicles available for this date</p>
        </div>
      )}
    </div>
  );

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-900">Resource Availability</h3>
          </div>
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600">{formatDate(dateRange.start)}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 px-4 py-3 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600 bg-blue-50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.loading ? (
                  <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
                ) : (
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    activeTab === tab.id ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="p-4 max-h-96 overflow-y-auto">
        {activeTab === 'drivers' && renderDrivers()}
        {activeTab === 'rooms' && renderRooms()}
        {activeTab === 'vehicles' && renderVehicles()}
      </div>

      {/* Quick Actions */}
      <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
        <div className="space-y-3">
          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4 text-center">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <div key={tab.id} className="flex flex-col items-center space-y-1">
                  <Icon className="w-4 h-4 text-gray-500" />
                  <span className="text-lg font-semibold text-gray-900">{tab.count}</span>
                  <span className="text-xs text-gray-600 capitalize">{tab.label}</span>
                </div>
              );
            })}
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-2">
            {onCreateBooking && (
              <button
                onClick={onCreateBooking}
                className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Create Booking</span>
              </button>
            )}
            <button
              onClick={() => window.open('/bookings', '_blank')}
              className="flex items-center justify-center px-3 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-200 transition-colors cursor-pointer"
              title="View all bookings"
            >
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
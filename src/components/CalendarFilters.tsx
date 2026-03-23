'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@apollo/client/react';
import { ChevronDownIcon, FilterIcon } from 'lucide-react';
import { GET_DRIVERS, GET_ROOMS, GET_VEHICLES } from '@/lib/graphql';
import { Driver, Room, Vehicle } from '@/types';

export interface FilterState {
  entityTypes: string[];
  drivers: string[];
  rooms: string[];
  vehicles: string[];
  bookingStatuses: string[];
}

interface CalendarFiltersProps {
  onFilterChange: (filters: FilterState) => void;
  className?: string;
}

export default function CalendarFilters({ onFilterChange, className = '' }: CalendarFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
    entityTypes: ['bookings'], // Default to show bookings
    drivers: [],
    rooms: [],
    vehicles: [],
    bookingStatuses: ['PENDING', 'CONFIRMED'],
  });

  // Fetch data for filter options
  const { data: driversData } = useQuery(GET_DRIVERS);
  const { data: roomsData } = useQuery(GET_ROOMS);
  const { data: vehiclesData } = useQuery(GET_VEHICLES);

  useEffect(() => {
    onFilterChange(filters);
  }, [filters, onFilterChange]);

  const handleFilterToggle = (category: keyof FilterState, value: string) => {
    setFilters(prev => ({
      ...prev,
      [category]: prev[category].includes(value)
        ? prev[category].filter(item => item !== value)
        : [...prev[category], value]
    }));
  };

  const entityTypes = [
    { value: 'bookings', label: 'Group Bookings', color: 'bg-blue-500' },
    { value: 'drivers', label: 'Driver Assignments', color: 'bg-green-600' },
    { value: 'rooms', label: 'Room Bookings', color: 'bg-purple-600' },
    { value: 'vehicles', label: 'Vehicle Assignments', color: 'bg-orange-600' },
  ];

  const bookingStatuses = [
    { value: 'PENDING', label: 'Pending', color: 'bg-yellow-500' },
    { value: 'CONFIRMED', label: 'Confirmed', color: 'bg-green-500' },
    { value: 'COMPLETED', label: 'Completed', color: 'bg-gray-500' },
    { value: 'CANCELLED', label: 'Cancelled', color: 'bg-red-500' },
  ];

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
      {/* Filter Header */}
      <div
        className="flex items-center justify-between p-4 cursor-pointer border-b border-gray-200"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center space-x-2">
          <FilterIcon size={20} className="text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Calendar Filters</h3>
        </div>
        <ChevronDownIcon
          size={20}
          className={`text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
        />
      </div>

      {/* Filter Content */}
      {isExpanded && (
        <div className="p-4 space-y-6">
          {/* Entity Types */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">Display on Calendar</h4>
            <div className="grid grid-cols-2 gap-2">
              {entityTypes.map((type) => (
                <label key={type.value} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.entityTypes.includes(type.value)}
                    onChange={() => handleFilterToggle('entityTypes', type.value)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <div className={`w-3 h-3 rounded ${type.color}`}></div>
                  <span className="text-sm text-gray-700">{type.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Booking Status Filter */}
          {filters.entityTypes.includes('bookings') && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3">Booking Status</h4>
              <div className="grid grid-cols-2 gap-2">
                {bookingStatuses.map((status) => (
                  <label key={status.value} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.bookingStatuses.includes(status.value)}
                      onChange={() => handleFilterToggle('bookingStatuses', status.value)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div className={`w-3 h-3 rounded ${status.color}`}></div>
                    <span className="text-sm text-gray-700">{status.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Driver Filter */}
          {filters.entityTypes.includes('drivers') && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3">Specific Drivers</h4>
              <div className="max-h-40 overflow-y-auto space-y-1">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.drivers.length === 0}
                    onChange={() => setFilters(prev => ({ ...prev, drivers: [] }))}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700 font-medium">All Drivers</span>
                </label>
                {driversData?.drivers?.map((driver: Driver) => (
                  <label key={driver.id} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.drivers.includes(driver.id)}
                      onChange={() => handleFilterToggle('drivers', driver.id)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">{driver.name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Room Filter */}
          {filters.entityTypes.includes('rooms') && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3">Specific Rooms</h4>
              <div className="max-h-40 overflow-y-auto space-y-1">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.rooms.length === 0}
                    onChange={() => setFilters(prev => ({ ...prev, rooms: [] }))}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700 font-medium">All Rooms</span>
                </label>
                {roomsData?.rooms?.map((room: Room) => (
                  <label key={room.id} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.rooms.includes(room.id)}
                      onChange={() => handleFilterToggle('rooms', room.id)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">{room.name} ({room.type})</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Vehicle Filter */}
          {filters.entityTypes.includes('vehicles') && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3">Specific Vehicles</h4>
              <div className="max-h-40 overflow-y-auto space-y-1">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.vehicles.length === 0}
                    onChange={() => setFilters(prev => ({ ...prev, vehicles: [] }))}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700 font-medium">All Vehicles</span>
                </label>
                {vehiclesData?.vehicles?.map((vehicle: Vehicle) => (
                  <label key={vehicle.id} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.vehicles.includes(vehicle.id)}
                      onChange={() => handleFilterToggle('vehicles', vehicle.id)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">
                      {vehicle.make} {vehicle.model} ({vehicle.licensePlate})
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="pt-4 border-t border-gray-200">
            <div className="flex space-x-2">
              <button
                onClick={() => setFilters({
                  entityTypes: ['bookings', 'drivers', 'rooms', 'vehicles'],
                  drivers: [],
                  rooms: [],
                  vehicles: [],
                  bookingStatuses: ['PENDING', 'CONFIRMED'],
                })}
                className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 cursor-pointer"
              >
                Show All Assignments
              </button>
              <button
                onClick={() => setFilters({
                  entityTypes: ['bookings'],
                  drivers: [],
                  rooms: [],
                  vehicles: [],
                  bookingStatuses: ['CONFIRMED'],
                })}
                className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 cursor-pointer"
              >
                Group Bookings Only
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
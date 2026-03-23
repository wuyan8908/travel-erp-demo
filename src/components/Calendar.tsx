'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@apollo/client/react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { GET_BOOKINGS, GET_DRIVERS, GET_ROOMS, GET_VEHICLES } from '@/lib/graphql';
import { Booking, CalendarEvent, Driver, Room, Vehicle } from '@/types';
import { FilterState } from './CalendarFilters';

interface CalendarComponentProps {
  onEventClick?: (booking: Booking) => void;
  onDateSelect?: (start: Date, end: Date) => void;
  filters?: FilterState;
}

export default function CalendarComponent({ onEventClick, onDateSelect, filters }: CalendarComponentProps) {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  console.log("events",events)
  // Fetch all data
  const { data: bookingsData, loading: loadingBookings } = useQuery(GET_BOOKINGS, {
    fetchPolicy: 'cache-and-network',
  });
  const { data: driversData, loading: loadingDrivers } = useQuery(GET_DRIVERS, {
    skip: !filters?.entityTypes.includes('drivers'),
  });
  const { data: roomsData, loading: loadingRooms } = useQuery(GET_ROOMS, {
    skip: !filters?.entityTypes.includes('rooms'),
  });
  const { data: vehiclesData, loading: loadingVehicles } = useQuery(GET_VEHICLES, {
    skip: !filters?.entityTypes.includes('vehicles'),
  });

  const loading = loadingBookings || loadingDrivers || loadingRooms || loadingVehicles;

  useEffect(() => {
    const allEvents: CalendarEvent[] = [];

    // Add booking events
    if (filters?.entityTypes.includes('bookings') && bookingsData?.bookings) {
      const bookingEvents = bookingsData.bookings
        .filter((booking: Booking) =>
          filters.bookingStatuses.length === 0 || filters.bookingStatuses.includes(booking.status)
        )
        .map((booking: Booking) => ({
          id: `booking-${booking.id}`,
          title: booking.name || `${booking.group.name} (${booking.group.numberOfPeople} ppl)`,
          start: booking.startDate,
          end: booking.endDate,
          backgroundColor: getStatusColor(booking.status),
          borderColor: getStatusColor(booking.status),
          textColor: '#ffffff',
          extendedProps: {
            booking,
            type: 'booking' as const,
          },
        }));
      allEvents.push(...bookingEvents);
    }

    // Add driver assignment events (from bookings)
    if (filters?.entityTypes.includes('drivers') && bookingsData?.bookings) {
      const driverAssignments = bookingsData.bookings
        .filter((booking: Booking) =>
          booking.driver &&
          (filters.drivers.length === 0 || filters.drivers.includes(booking.driver.id))
        )
        .map((booking: Booking) => ({
          id: `driver-assignment-${booking.id}`,
          title: `${booking.driver!.name} → ${booking.name || booking.group.name}`,
          start: booking.startDate,
          end: booking.endDate,
          backgroundColor: '#059669', // Green for driver assignments
          borderColor: '#059669',
          textColor: '#ffffff',
          extendedProps: {
            booking,
            driver: booking.driver,
            type: 'driver' as const,
          },
        }));
      allEvents.push(...driverAssignments);
    }

    // Add room booking events (from bookings)
    if (filters?.entityTypes.includes('rooms') && bookingsData?.bookings) {
      const roomBookings = bookingsData.bookings
        .filter((booking: Booking) =>
          booking.room &&
          (filters.rooms.length === 0 || filters.rooms.includes(booking.room.id))
        )
        .map((booking: Booking) => ({
          id: `room-booking-${booking.id}`,
          title: `${booking.room!.name} → ${booking.name || booking.group.name}`,
          start: booking.startDate,
          end: booking.endDate,
          backgroundColor: '#7c3aed', // Purple for room bookings
          borderColor: '#7c3aed',
          textColor: '#ffffff',
          extendedProps: {
            booking,
            room: booking.room,
            type: 'room' as const,
          },
        }));
      allEvents.push(...roomBookings);
    }

    // Add vehicle assignment events (based on driver assignments with vehicles)
    if (filters?.entityTypes.includes('vehicles') && bookingsData?.bookings && vehiclesData?.vehicles) {
      const vehicleAssignments = bookingsData.bookings
        .filter((booking: Booking) => {
          if (!booking.driver) return false;

          // Find vehicles assigned to this driver
          const driverVehicles = vehiclesData.vehicles.filter(
            (vehicle: Vehicle) => vehicle.driverId === booking.driver!.id
          );

          // Check if we should show this vehicle
          return driverVehicles.some((vehicle: Vehicle) =>
            filters.vehicles.length === 0 || filters.vehicles.includes(vehicle.id)
          );
        })
        .flatMap((booking: Booking) => {
          // Get all vehicles for this driver
          const driverVehicles = vehiclesData.vehicles.filter(
            (vehicle: Vehicle) => vehicle.driverId === booking.driver!.id &&
            (filters.vehicles.length === 0 || filters.vehicles.includes(vehicle.id))
          );

          // Create events for each vehicle
          return driverVehicles.map((vehicle: Vehicle) => ({
            id: `vehicle-assignment-${booking.id}-${vehicle.id}`,
            title: `${vehicle.make} ${vehicle.model} → ${booking.name || booking.group.name}`,
            start: booking.startDate,
            end: booking.endDate,
            backgroundColor: '#ea580c', // Orange for vehicle assignments
            borderColor: '#ea580c',
            textColor: '#ffffff',
            extendedProps: {
              booking,
              vehicle,
              driver: booking.driver,
              type: 'vehicle' as const,
            },
          }));
        });
      allEvents.push(...vehicleAssignments);
    }

    setEvents(allEvents);
  }, [bookingsData, driversData, roomsData, vehiclesData, filters]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return '#10b981'; // green-500
      case 'PENDING':
        return '#f59e0b'; // yellow-500
      case 'CANCELLED':
        return '#ef4444'; // red-500
      case 'COMPLETED':
        return '#6b7280'; // gray-500
      default:
        return '#3b82f6'; // blue-500
    }
  };

  const handleEventClick = (clickInfo: any) => {
    const booking = clickInfo.event.extendedProps.booking;
    if (onEventClick && booking) {
      onEventClick(booking);
    }
  };

  const handleDateSelect = (selectInfo: any) => {
    if (onDateSelect) {
      onDateSelect(selectInfo.start, selectInfo.end);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }


  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Calendar</h2>
        <div className="flex flex-wrap items-center gap-4 mt-2">
          {/* Booking Status Legend */}
          {filters?.entityTypes.includes('bookings') && (
            <>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded"></div>
                <span className="text-sm text-gray-600">Confirmed</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-500 rounded"></div>
                <span className="text-sm text-gray-600">Pending</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-500 rounded"></div>
                <span className="text-sm text-gray-600">Cancelled</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-gray-500 rounded"></div>
                <span className="text-sm text-gray-600">Completed</span>
              </div>
            </>
          )}

          {/* Entity Type Legend */}
          {filters?.entityTypes.includes('drivers') && (
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-600 rounded"></div>
              <span className="text-sm text-gray-600">Driver Assignments</span>
            </div>
          )}
          {filters?.entityTypes.includes('rooms') && (
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-purple-600 rounded"></div>
              <span className="text-sm text-gray-600">Room Bookings</span>
            </div>
          )}
          {filters?.entityTypes.includes('vehicles') && (
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-orange-600 rounded"></div>
              <span className="text-sm text-gray-600">Vehicle Assignments</span>
            </div>
          )}
        </div>
      </div>

      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        headerToolbar={{
          left: 'prev next today',
          center: 'title',
          right: 'dayGridMonth timeGridWeek timeGridDay',
        }}
        initialView="dayGridMonth"
        editable={false}
        selectable={true}
        selectMirror={true}
        dayMaxEvents={true}
        weekends={true}
        events={events}
        eventClick={handleEventClick}
        select={handleDateSelect}
        height="auto"
        eventDisplay="block"
        eventTextColor="#ffffff"
        eventBorderWidth={0}
        eventClassNames="cursor-pointer"
        slotMinTime="06:00:00"
        slotMaxTime="22:00:00"
        allDaySlot={true}
        nowIndicator={true}
        businessHours={{
          daysOfWeek: [1, 2, 3, 4, 5, 6, 0], // Monday - Sunday
          startTime: '08:00',
          endTime: '18:00',
        }}
        displayEventTime={false}
      />
    </div>
  );
}
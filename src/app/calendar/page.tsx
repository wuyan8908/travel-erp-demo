'use client';

import { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import CalendarComponent from '@/components/Calendar';
import CalendarFilters, { FilterState } from '@/components/CalendarFilters';
import AvailabilityPanel from '@/components/AvailabilityPanel';
import Modal from '@/components/ui/Modal';
import BookingForm from '@/components/forms/BookingForm';
import { Booking } from '@/types';

export default function CalendarPage() {
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [showEditModal, setShowEditModal] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    entityTypes: ['bookings'],
    drivers: [],
    rooms: [],
    vehicles: [],
    bookingStatuses: ['PENDING', 'CONFIRMED'],
  });

  const handleEventClick = (booking: Booking) => {
    setSelectedBooking(booking);
  };

  const handleDateSelect = (start: Date, end: Date) => {
    console.log('Date selected:', start, end);
    setSelectedDate(start);
    // Could open a modal to create a new booking
  };

  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters);
  };

  const handleEditBooking = () => {
    setShowEditModal(true);
  };

  const handleModalClose = () => {
    setShowEditModal(false);
    setSelectedBooking(null);
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Calendar & Resource Management</h1>
          <p className="text-gray-600">View current bookings, resource assignments, and availability in calendar format</p>
        </div>

        {/* Filters */}
        <CalendarFilters onFilterChange={handleFilterChange} />

        {/* Main Content - Calendar and Availability */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar - Takes up 2/3 on large screens */}
          <div className="lg:col-span-2">
            <CalendarComponent
              onEventClick={handleEventClick}
              onDateSelect={handleDateSelect}
              filters={filters}
            />
          </div>

          {/* Availability Panel - Takes up 1/3 on large screens */}
          <div className="lg:col-span-1">
            <AvailabilityPanel selectedDate={selectedDate} />
          </div>
        </div>

        {/* Booking Details Modal */}
        {selectedBooking && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Booking Details</h3>
                <button
                  onClick={() => setSelectedBooking(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <div className="space-y-3">
                {selectedBooking.name && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Booking Name</label>
                    <p className="text-gray-900">{selectedBooking.name}</p>
                  </div>
                )}

                <div>
                  <label className="text-sm font-medium text-gray-600">Group</label>
                  <p className="text-gray-900">{selectedBooking.group.name}</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-600">People</label>
                  <p className="text-gray-900">{selectedBooking.group.numberOfPeople}</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-600">Contact</label>
                  <p className="text-gray-900">{selectedBooking.group.contactPhone}</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-600">Dates</label>
                  <p className="text-gray-900">
                    {new Date(selectedBooking.startDate).toLocaleDateString()} - {' '}
                    {new Date(selectedBooking.endDate).toLocaleDateString()}
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-600">Status</label>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    selectedBooking.status === 'CONFIRMED'
                      ? 'bg-green-100 text-green-800'
                      : selectedBooking.status === 'PENDING'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {selectedBooking.status}
                  </span>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-600">Total Amount</label>
                  <p className="text-gray-900">${selectedBooking.totalAmount}</p>
                </div>

                {selectedBooking.driver && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Driver</label>
                    <p className="text-gray-900">{selectedBooking.driver.name}</p>
                    <p className="text-sm text-gray-600">{selectedBooking.driver.phone}</p>
                  </div>
                )}

                {selectedBooking.room && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Room</label>
                    <p className="text-gray-900">{selectedBooking.room.name}</p>
                    <p className="text-sm text-gray-600">{selectedBooking.room.type}</p>
                  </div>
                )}

                {selectedBooking.notes && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Notes</label>
                    <p className="text-gray-900">{selectedBooking.notes}</p>
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setSelectedBooking(null)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 cursor-pointer"
                >
                  Close
                </button>
                <button
                  onClick={handleEditBooking}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer" 
                >
                  Edit Booking
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Booking Modal */}
        <Modal
          isOpen={showEditModal}
          onClose={handleModalClose}
          title="Edit Booking"
          maxWidth="lg"
        >
          {selectedBooking && (
            <BookingForm
              booking={selectedBooking}
              onSubmit={handleModalClose}
              onCancel={handleModalClose}
            />
          )}
        </Modal>
      </div>
    </MainLayout>
  );
}
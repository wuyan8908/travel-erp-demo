'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { CREATE_BOOKING, UPDATE_BOOKING, GET_BOOKINGS, GET_GROUPS, GET_DRIVERS, GET_ROOMS } from '@/lib/graphql';
import { Booking } from '@/types';

interface BookingFormProps {
  booking?: Booking;
  onSubmit: () => void;
  onCancel: () => void;
}

export default function BookingForm({ booking, onSubmit, onCancel }: BookingFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    groupId: '',
    driverId: '',
    roomId: '',
    startDate: '',
    endDate: '',
    totalAmount: 0,
    notes: '',
    status: 'PENDING' as 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch data for dropdowns
  const { data: groupsData } = useQuery(GET_GROUPS);
  const { data: driversData } = useQuery(GET_DRIVERS);
  const { data: roomsData } = useQuery(GET_ROOMS);

  const [createBooking, { loading: createLoading }] = useMutation(CREATE_BOOKING, {
    refetchQueries: [{ query: GET_BOOKINGS }],
  });

  const [updateBooking, { loading: updateLoading }] = useMutation(UPDATE_BOOKING, {
    refetchQueries: [{ query: GET_BOOKINGS }],
  });

  const loading = createLoading || updateLoading;

  useEffect(() => {
    if (booking) {
      setFormData({
        name: booking.name || '',
        groupId: booking.groupId,
        driverId: booking.driverId || '',
        roomId: booking.roomId || '',
        startDate: booking.startDate ? new Date(booking.startDate).toISOString().split('T')[0] : '',
        endDate: booking.endDate ? new Date(booking.endDate).toISOString().split('T')[0] : '',
        totalAmount: booking.totalAmount,
        notes: booking.notes || '',
        status: booking.status,
      });
    }
  }, [booking]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Booking name is optional but recommended

    if (!formData.groupId) {
      newErrors.groupId = 'Group is required';
    }

    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required';
    }

    if (!formData.endDate) {
      newErrors.endDate = 'End date is required';
    }

    if (formData.startDate && formData.endDate && new Date(formData.startDate) > new Date(formData.endDate)) {
      newErrors.endDate = 'End date must be after start date';
    }

    if (formData.totalAmount <= 0) {
      newErrors.totalAmount = 'Total amount must be greater than 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      const variables = {
        ...(formData.name.trim() && { name: formData.name.trim() }),
        groupId: formData.groupId,
        driverId: formData.driverId || undefined,
        roomId: formData.roomId || undefined,
        startDate: new Date(formData.startDate).toISOString(),
        endDate: new Date(formData.endDate).toISOString(),
        totalAmount: formData.totalAmount,
        notes: formData.notes || undefined,
        ...(booking && { status: formData.status }),
      };

      if (booking) {
        await updateBooking({
          variables: {
            id: booking.id,
            ...variables,
          },
        });
      } else {
        await createBooking({
          variables,
        });
      }
      onSubmit();
    } catch (error) {
      console.error('Error saving booking:', error);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const groups = groupsData?.groups || [];
  const drivers = driversData?.drivers || [];
  const rooms = roomsData?.rooms || [];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Booking Name (Optional)
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => handleInputChange('name', e.target.value)}
          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 ${
            errors.name ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="e.g., Pink Lake Tour, Rottnest Island Day Trip"
        />
        {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Group *
        </label>
        <select
          value={formData.groupId}
          onChange={(e) => handleInputChange('groupId', e.target.value)}
          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 ${
            errors.groupId ? 'border-red-500' : 'border-gray-300'
          }`}
        >
          <option value="">Select a group</option>
          {groups.map((group: any) => (
            <option key={group.id} value={group.id}>
              {group.name} ({group.numberOfPeople} people)
            </option>
          ))}
        </select>
        {errors.groupId && <p className="text-red-500 text-sm mt-1">{errors.groupId}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Driver (Optional)
          </label>
          <select
            value={formData.driverId}
            onChange={(e) => handleInputChange('driverId', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">Select a driver</option>
            {drivers.filter((driver: any) => driver.available).map((driver: any) => (
              <option key={driver.id} value={driver.id}>
                {driver.name} - {driver.phone}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Room (Optional)
          </label>
          <select
            value={formData.roomId}
            onChange={(e) => handleInputChange('roomId', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">Select a room</option>
            {rooms.filter((room: any) => room.available).map((room: any) => (
              <option key={room.id} value={room.id}>
                {room.name} - ${room.pricePerNight}/night ({room.type})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Date *
          </label>
          <input
            type="date"
            value={formData.startDate}
            onChange={(e) => handleInputChange('startDate', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 ${
              errors.startDate ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.startDate && <p className="text-red-500 text-sm mt-1">{errors.startDate}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            End Date *
          </label>
          <input
            type="date"
            value={formData.endDate}
            onChange={(e) => handleInputChange('endDate', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 ${
              errors.endDate ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.endDate && <p className="text-red-500 text-sm mt-1">{errors.endDate}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Total Amount *
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={formData.totalAmount}
            onChange={(e) => handleInputChange('totalAmount', parseFloat(e.target.value) || 0)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 ${
              errors.totalAmount ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="0.00"
          />
          {errors.totalAmount && <p className="text-red-500 text-sm mt-1">{errors.totalAmount}</p>}
        </div>

        {booking && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={formData.status}
              onChange={(e) => handleInputChange('status', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Notes
        </label>
        <textarea
          rows={3}
          value={formData.notes}
          onChange={(e) => handleInputChange('notes', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="Additional notes or special requirements"
        />
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:opacity-50 cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 cursor-pointer"
        >
          {loading ? (
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>{booking ? 'Updating...' : 'Creating...'}</span>
            </div>
          ) : (
            booking ? 'Update Booking' : 'Create Booking'
          )}
        </button>
      </div>
    </form>
  );
}
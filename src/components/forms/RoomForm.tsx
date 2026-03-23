'use client';

import { useState, useEffect } from 'react';
import { useMutation } from '@apollo/client/react';
import { CREATE_ROOM, UPDATE_ROOM, GET_ROOMS } from '@/lib/graphql';
import { Room } from '@/types';
import { X } from 'lucide-react';

interface RoomFormProps {
  room?: Room;
  onSubmit: () => void;
  onCancel: () => void;
}

const ROOM_TYPES = ['STANDARD', 'DELUXE', 'SUITE', 'FAMILY', 'ECONOMY'];
const AMENITY_OPTIONS = ['WiFi', 'Air Conditioning', 'TV', 'Mini Bar', 'Room Service', 'Ocean View', 'Balcony', 'Kitchen'];

export default function RoomForm({ room, onSubmit, onCancel }: RoomFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    type: 'STANDARD',
    capacity: 1,
    pricePerNight: 0,
    description: '',
    amenities: [] as string[],
    available: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [newAmenity, setNewAmenity] = useState('');

  const [createRoom, { loading: createLoading }] = useMutation(CREATE_ROOM, {
    refetchQueries: [{ query: GET_ROOMS }],
  });

  const [updateRoom, { loading: updateLoading }] = useMutation(UPDATE_ROOM, {
    refetchQueries: [{ query: GET_ROOMS }],
  });

  const loading = createLoading || updateLoading;

  useEffect(() => {
    if (room) {
      setFormData({
        name: room.name,
        type: room.type,
        capacity: room.capacity,
        pricePerNight: room.pricePerNight,
        description: room.description || '',
        amenities: room.amenities || [],
        available: room.available,
      });
    }
  }, [room]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Room name is required';
    }

    if (formData.capacity < 1) {
      newErrors.capacity = 'Capacity must be at least 1';
    }

    if (formData.pricePerNight <= 0) {
      newErrors.pricePerNight = 'Price must be greater than 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      const variables = {
        ...formData,
        description: formData.description || undefined,
        amenities: formData.amenities.length > 0 ? formData.amenities : undefined,
      };

      if (room) {
        await updateRoom({
          variables: {
            id: room.id,
            ...variables,
          },
        });
      } else {
        await createRoom({
          variables,
        });
      }
      onSubmit();
    } catch (error) {
      console.error('Error saving room:', error);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const addAmenity = (amenity: string) => {
    if (amenity && !formData.amenities.includes(amenity)) {
      setFormData(prev => ({
        ...prev,
        amenities: [...prev.amenities, amenity]
      }));
    }
    setNewAmenity('');
  };

  const removeAmenity = (amenity: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.filter(a => a !== amenity)
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Room Name *
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => handleInputChange('name', e.target.value)}
          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 ${
            errors.name ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Enter room name"
        />
        {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Type *
          </label>
          <select
            value={formData.type}
            onChange={(e) => handleInputChange('type', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {ROOM_TYPES.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Capacity *
          </label>
          <input
            type="number"
            min="1"
            value={formData.capacity}
            onChange={(e) => handleInputChange('capacity', parseInt(e.target.value) || 1)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 ${
              errors.capacity ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.capacity && <p className="text-red-500 text-sm mt-1">{errors.capacity}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Price per Night *
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={formData.pricePerNight}
            onChange={(e) => handleInputChange('pricePerNight', parseFloat(e.target.value) || 0)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 ${
              errors.pricePerNight ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="0.00"
          />
          {errors.pricePerNight && <p className="text-red-500 text-sm mt-1">{errors.pricePerNight}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          rows={3}
          value={formData.description}
          onChange={(e) => handleInputChange('description', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="Room description"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Amenities
        </label>

        {/* Add amenity */}
        <div className="flex gap-2 mb-3">
          <select
            value={newAmenity}
            onChange={(e) => setNewAmenity(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">Select amenity...</option>
            {AMENITY_OPTIONS.filter(a => !formData.amenities.includes(a)).map(amenity => (
              <option key={amenity} value={amenity}>{amenity}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => addAmenity(newAmenity)}
            disabled={!newAmenity}
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 disabled:opacity-50"
          >
            Add
          </button>
        </div>

        {/* Custom amenity input */}
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={newAmenity}
            onChange={(e) => setNewAmenity(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAmenity(newAmenity))}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="Or type custom amenity"
          />
          <button
            type="button"
            onClick={() => addAmenity(newAmenity)}
            disabled={!newAmenity}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            Add Custom
          </button>
        </div>

        {/* Selected amenities */}
        <div className="flex flex-wrap gap-2">
          {formData.amenities.map(amenity => (
            <div key={amenity} className="flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm">
              <span>{amenity}</span>
              <button
                type="button"
                onClick={() => removeAmenity(amenity)}
                className="text-blue-600 hover:text-blue-800"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center">
        <input
          type="checkbox"
          id="available"
          checked={formData.available}
          onChange={(e) => handleInputChange('available', e.target.checked)}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label htmlFor="available" className="ml-2 text-sm text-gray-700">
          Available for booking
        </label>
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
              <span>{room ? 'Updating...' : 'Creating...'}</span>
            </div>
          ) : (
            room ? 'Update Room' : 'Create Room'
          )}
        </button>
      </div>
    </form>
  );
}
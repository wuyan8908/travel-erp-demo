'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import MainLayout from '@/components/layout/MainLayout';
import { GET_ROOMS, DELETE_ROOM } from '@/lib/graphql';
import { Room } from '@/types';
import { Plus, Edit, Trash2, Eye, DollarSign, Users, CheckCircle, XCircle, Wifi, Car } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import RoomForm from '@/components/forms/RoomForm';

export default function RoomsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  const { data, loading, error } = useQuery(GET_ROOMS, {
    fetchPolicy: 'cache-and-network',
  });

  const [deleteRoom, { loading: deleteLoading }] = useMutation(DELETE_ROOM, {
    refetchQueries: [{ query: GET_ROOMS }],
  });

  const rooms: Room[] = data?.rooms || [];

  const filteredRooms = rooms.filter((room) => {
    const matchesSearch = room.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         room.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (room.description && room.description.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesType = typeFilter === 'all' || room.type === typeFilter;

    const matchesAvailability = availabilityFilter === 'all' ||
                               (availabilityFilter === 'available' && room.available) ||
                               (availabilityFilter === 'unavailable' && !room.available);

    return matchesSearch && matchesType && matchesAvailability;
  });

  // Get unique room types for filter
  const roomTypes = [...new Set(rooms.map(room => room.type))];

  const handleView = (room: Room) => {
    setSelectedRoom(room);
    setShowViewModal(true);
  };

  const handleEdit = (room: Room) => {
    setSelectedRoom(room);
    setShowEditModal(true);
  };

  const handleDelete = (room: Room) => {
    setSelectedRoom(room);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedRoom) return;

    try {
      await deleteRoom({
        variables: { id: selectedRoom.id },
      });
      setShowDeleteModal(false);
      setSelectedRoom(null);
    } catch (error) {
      console.error('Error deleting room:', error);
    }
  };

  const handleModalClose = () => {
    setShowCreateModal(false);
    setShowEditModal(false);
    setShowViewModal(false);
    setShowDeleteModal(false);
    setSelectedRoom(null);
  };

  const getAmenityIcon = (amenity: string) => {
    switch (amenity.toLowerCase()) {
      case 'wifi':
        return <Wifi className="h-4 w-4" />;
      case 'parking':
        return <Car className="h-4 w-4" />;
      default:
        return <div className="h-4 w-4 bg-gray-300 rounded-full"></div>;
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-600">Error loading rooms: {error.message}</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Rooms</h1>
            <p className="text-gray-600">Manage accommodation rooms and availability</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center space-x-2 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>New Room</span>
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search rooms by name, type, or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Types</option>
                {roomTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div>
              <select
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Rooms</option>
                <option value="available">Available</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>
          </div>
        </div>

        {/* Rooms Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRooms.map((room) => (
            <div key={room.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{room.name}</h3>
                    {room.available ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-500" />
                    )}
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-gray-600">
                      <span className="font-medium mr-2">Type:</span>
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                        {room.type}
                      </span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Users className="h-4 w-4 mr-2" />
                      Capacity: {room.capacity} people
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <DollarSign className="h-4 w-4 mr-2" />
                      ${room.pricePerNight}/night
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleView(room)}
                    className="text-blue-600 hover:text-blue-900 p-1 cursor-pointer"
                    title="View room"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleEdit(room)}
                    className="text-indigo-600 hover:text-indigo-900 p-1 cursor-pointer"
                    title="Edit room"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(room)}
                    className="text-red-600 hover:text-red-900 p-1 cursor-pointer"
                    title="Delete room"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {room.description && (
                <div className="mb-4">
                  <p className="text-sm text-gray-700 line-clamp-2">{room.description}</p>
                </div>
              )}

              {room.amenities && room.amenities.length > 0 && (
                <div className="mb-4">
                  <span className="text-sm font-medium text-gray-600 mb-2 block">Amenities</span>
                  <div className="flex flex-wrap gap-2">
                    {room.amenities.map((amenity, index) => (
                      <div key={index} className="flex items-center space-x-1 bg-gray-100 rounded-full px-2 py-1">
                        {getAmenityIcon(amenity)}
                        <span className="text-xs text-gray-700">{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="border-t border-gray-200 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">Status</span>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    room.available
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {room.available ? 'Available' : 'Unavailable'}
                  </span>
                </div>

                <div className="mt-4 text-xs text-gray-500">
                  Created: {new Date(room.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredRooms.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No rooms found</p>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="text-2xl font-bold text-gray-900">{rooms.length}</div>
            <div className="text-sm text-gray-600">Total Rooms</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="text-2xl font-bold text-green-600">
              {rooms.filter(room => room.available).length}
            </div>
            <div className="text-sm text-gray-600">Available</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="text-2xl font-bold text-blue-600">
              {rooms.reduce((sum, room) => sum + room.capacity, 0)}
            </div>
            <div className="text-sm text-gray-600">Total Capacity</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="text-2xl font-bold text-purple-600">
              ${Math.round(rooms.reduce((sum, room) => sum + room.pricePerNight, 0) / rooms.length || 0)}
            </div>
            <div className="text-sm text-gray-600">Avg. Price/Night</div>
          </div>
        </div>

        {/* Create Modal */}
        <Modal
          isOpen={showCreateModal}
          onClose={handleModalClose}
          title="Create New Room"
          maxWidth="lg"
        >
          <RoomForm
            onSubmit={handleModalClose}
            onCancel={handleModalClose}
          />
        </Modal>

        {/* Edit Modal */}
        <Modal
          isOpen={showEditModal}
          onClose={handleModalClose}
          title="Edit Room"
          maxWidth="lg"
        >
          {selectedRoom && (
            <RoomForm
              room={selectedRoom}
              onSubmit={handleModalClose}
              onCancel={handleModalClose}
            />
          )}
        </Modal>

        {/* View Modal */}
        <Modal
          isOpen={showViewModal}
          onClose={handleModalClose}
          title="Room Details"
          maxWidth="md"
        >
          {selectedRoom && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600">Room Name</label>
                  <p className="text-gray-900">{selectedRoom.name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Type</label>
                  <p className="text-gray-900">{selectedRoom.type}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Capacity</label>
                  <p className="text-gray-900">{selectedRoom.capacity} people</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Price per Night</label>
                  <p className="text-gray-900">${selectedRoom.pricePerNight}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Status</label>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    selectedRoom.available
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {selectedRoom.available ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Created</label>
                  <p className="text-gray-900">{new Date(selectedRoom.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              {selectedRoom.description && (
                <div>
                  <label className="block text-sm font-medium text-gray-600">Description</label>
                  <p className="text-gray-900">{selectedRoom.description}</p>
                </div>
              )}
              {selectedRoom.amenities && selectedRoom.amenities.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-600">Amenities</label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {selectedRoom.amenities.map((amenity, index) => (
                      <span key={index} className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div className="pt-4 flex justify-end">
                <button
                  onClick={handleModalClose}
                  className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </Modal>

        {/* Delete Confirmation */}
        <ConfirmDialog
          isOpen={showDeleteModal}
          onClose={handleModalClose}
          onConfirm={handleConfirmDelete}
          title="Delete Room"
          message={`Are you sure you want to delete "${selectedRoom?.name}"? This action cannot be undone.`}
          confirmText="Delete"
          variant="danger"
          loading={deleteLoading}
        />
      </div>
    </MainLayout>
  );
}
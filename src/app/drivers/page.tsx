'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import MainLayout from '@/components/layout/MainLayout';
import { GET_DRIVERS, DELETE_DRIVER } from '@/lib/graphql';
import { Driver } from '@/types';
import { Plus, Edit, Trash2, Eye, Phone, Mail, CreditCard, CheckCircle, XCircle } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import DriverForm from '@/components/forms/DriverForm';

export default function DriversPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);

  const { data, loading, error } = useQuery(GET_DRIVERS, {
    fetchPolicy: 'cache-and-network',
  });

  const [deleteDriver, { loading: deleteLoading }] = useMutation(DELETE_DRIVER, {
    refetchQueries: [{ query: GET_DRIVERS }],
  });

  const drivers: Driver[] = data?.drivers || [];

  const filteredDrivers = drivers.filter((driver) => {
    const matchesSearch = driver.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         driver.phone.includes(searchTerm) ||
                         (driver.email && driver.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         driver.licenseNumber.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAvailability = availabilityFilter === 'all' ||
                               (availabilityFilter === 'available' && driver.available) ||
                               (availabilityFilter === 'unavailable' && !driver.available);

    return matchesSearch && matchesAvailability;
  });

  const handleView = (driver: Driver) => {
    setSelectedDriver(driver);
    setShowViewModal(true);
  };

  const handleEdit = (driver: Driver) => {
    setSelectedDriver(driver);
    setShowEditModal(true);
  };

  const handleDelete = (driver: Driver) => {
    setSelectedDriver(driver);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedDriver) return;

    try {
      await deleteDriver({
        variables: { id: selectedDriver.id },
      });
      setShowDeleteModal(false);
      setSelectedDriver(null);
    } catch (error) {
      console.error('Error deleting driver:', error);
    }
  };

  const handleModalClose = () => {
    setShowCreateModal(false);
    setShowEditModal(false);
    setShowViewModal(false);
    setShowDeleteModal(false);
    setSelectedDriver(null);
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
          <p className="text-red-600">Error loading drivers: {error.message}</p>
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
            <h1 className="text-2xl font-bold text-gray-900">Drivers</h1>
            <p className="text-gray-600">Manage driver information and availability</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center space-x-2 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>New Driver</span>
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search drivers by name, phone, email, or license..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <select
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Drivers</option>
                <option value="available">Available</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>
          </div>
        </div>

        {/* Drivers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDrivers.map((driver) => (
            <div key={driver.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{driver.name}</h3>
                    {driver.available ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-500" />
                    )}
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-gray-600">
                      <Phone className="h-4 w-4 mr-2" />
                      {driver.phone}
                    </div>
                    {driver.email && (
                      <div className="flex items-center text-sm text-gray-600">
                        <Mail className="h-4 w-4 mr-2" />
                        {driver.email}
                      </div>
                    )}
                    <div className="flex items-center text-sm text-gray-600">
                      <CreditCard className="h-4 w-4 mr-2" />
                      {driver.licenseNumber}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleView(driver)}
                    className="text-blue-600 hover:text-blue-900 p-1 cursor-pointer"
                    title="View driver"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleEdit(driver)}
                    className="text-indigo-600 hover:text-indigo-900 p-1 cursor-pointer"
                    title="Edit driver"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(driver)}
                    className="text-red-600 hover:text-red-900 p-1 cursor-pointer"
                    title="Delete driver"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">Status</span>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    driver.available
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {driver.available ? 'Available' : 'Unavailable'}
                  </span>
                </div>

                <div className="mt-4 text-xs text-gray-500">
                  Created: {new Date(driver.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredDrivers.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No drivers found</p>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="text-2xl font-bold text-gray-900">{drivers.length}</div>
            <div className="text-sm text-gray-600">Total Drivers</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="text-2xl font-bold text-green-600">
              {drivers.filter(driver => driver.available).length}
            </div>
            <div className="text-sm text-gray-600">Available</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="text-2xl font-bold text-red-600">
              {drivers.filter(driver => !driver.available).length}
            </div>
            <div className="text-sm text-gray-600">Unavailable</div>
          </div>
        </div>

        {/* Create Modal */}
        <Modal
          isOpen={showCreateModal}
          onClose={handleModalClose}
          title="Create New Driver"
          maxWidth="lg"
        >
          <DriverForm
            onSubmit={handleModalClose}
            onCancel={handleModalClose}
          />
        </Modal>

        {/* Edit Modal */}
        <Modal
          isOpen={showEditModal}
          onClose={handleModalClose}
          title="Edit Driver"
          maxWidth="lg"
        >
          {selectedDriver && (
            <DriverForm
              driver={selectedDriver}
              onSubmit={handleModalClose}
              onCancel={handleModalClose}
            />
          )}
        </Modal>

        {/* View Modal */}
        <Modal
          isOpen={showViewModal}
          onClose={handleModalClose}
          title="Driver Details"
          maxWidth="md"
        >
          {selectedDriver && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600">Name</label>
                  <p className="text-gray-900">{selectedDriver.name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Phone</label>
                  <p className="text-gray-900">{selectedDriver.phone}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Email</label>
                  <p className="text-gray-900">{selectedDriver.email || 'Not provided'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">License Number</label>
                  <p className="text-gray-900">{selectedDriver.licenseNumber}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Status</label>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    selectedDriver.available
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {selectedDriver.available ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Created</label>
                  <p className="text-gray-900">{new Date(selectedDriver.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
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
          title="Delete Driver"
          message={`Are you sure you want to delete "${selectedDriver?.name}"? This action cannot be undone.`}
          confirmText="Delete"
          variant="danger"
          loading={deleteLoading}
        />
      </div>
    </MainLayout>
  );
}
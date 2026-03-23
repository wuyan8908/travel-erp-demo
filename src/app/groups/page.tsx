'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import MainLayout from '@/components/layout/MainLayout';
import { GET_GROUPS, DELETE_GROUP } from '@/lib/graphql';
import { Group } from '@/types';
import { Plus, Edit, Trash2, Eye, Phone, Calendar } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import GroupForm from '@/components/forms/GroupForm';

export default function GroupsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);

  const { data, loading, error } = useQuery(GET_GROUPS, {
    fetchPolicy: 'cache-and-network',
  });

  const [deleteGroup, { loading: deleteLoading }] = useMutation(DELETE_GROUP, {
    refetchQueries: [{ query: GET_GROUPS }],
  });

  const groups: Group[] = data?.groups || [];

  const filteredGroups = groups.filter((group) =>
    group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    group.contactPhone.includes(searchTerm) ||
    (group.comments && group.comments.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleView = (group: Group) => {
    setSelectedGroup(group);
    setShowViewModal(true);
  };

  const handleEdit = (group: Group) => {
    setSelectedGroup(group);
    setShowEditModal(true);
  };

  const handleDelete = (group: Group) => {
    setSelectedGroup(group);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedGroup) return;

    try {
      await deleteGroup({
        variables: { id: selectedGroup.id },
      });
      setShowDeleteModal(false);
      setSelectedGroup(null);
    } catch (error) {
      console.error('Error deleting group:', error);
    }
  };

  const handleModalClose = () => {
    setShowCreateModal(false);
    setShowEditModal(false);
    setShowViewModal(false);
    setShowDeleteModal(false);
    setSelectedGroup(null);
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
          <p className="text-red-600">Error loading groups: {error.message}</p>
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
            <h1 className="text-2xl font-bold text-gray-900">Groups</h1>
            <p className="text-gray-600">Manage travel groups and their information</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center space-x-2 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>New Group</span>
          </button>
        </div>

        {/* Search */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <input
            type="text"
            placeholder="Search groups by name, phone, or comments..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Groups Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGroups.map((group) => (
            <div key={group.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{group.name}</h3>
                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-gray-600">
                      <Phone className="h-4 w-4 mr-2" />
                      {group.contactPhone}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="h-4 w-4 mr-2" />
                      {new Date(group.startDate).toLocaleDateString()} - {new Date(group.endDate).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleView(group)}
                    className="text-blue-600 hover:text-blue-900 p-1 cursor-pointer"
                    title="View group"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleEdit(group)}
                    className="text-indigo-600 hover:text-indigo-900 p-1 cursor-pointer"
                    title="Edit group"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(group)}
                    className="text-red-600 hover:text-red-900 p-1 cursor-pointer"
                    title="Delete group"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600">Group Size</span>
                  <span className="text-sm font-bold text-gray-900">{group.numberOfPeople} people</span>
                </div>

                {group.comments && (
                  <div className="mt-3">
                    <span className="text-sm font-medium text-gray-600">Comments</span>
                    <p className="text-sm text-gray-700 mt-1 line-clamp-2">{group.comments}</p>
                  </div>
                )}

                <div className="mt-4 text-xs text-gray-500">
                  Created: {new Date(group.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredGroups.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No groups found</p>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="text-2xl font-bold text-gray-900">{groups.length}</div>
            <div className="text-sm text-gray-600">Total Groups</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="text-2xl font-bold text-blue-600">
              {groups.reduce((sum, group) => sum + group.numberOfPeople, 0)}
            </div>
            <div className="text-sm text-gray-600">Total People</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="text-2xl font-bold text-green-600">
              {groups.filter(group => {
                const now = new Date();
                const startDate = new Date(group.startDate);
                const endDate = new Date(group.endDate);
                return startDate <= now && now <= endDate;
              }).length}
            </div>
            <div className="text-sm text-gray-600">Currently Active</div>
          </div>
        </div>

        {/* Create Modal */}
        <Modal
          isOpen={showCreateModal}
          onClose={handleModalClose}
          title="Create New Group"
          maxWidth="lg"
        >
          <GroupForm
            onSubmit={handleModalClose}
            onCancel={handleModalClose}
          />
        </Modal>

        {/* Edit Modal */}
        <Modal
          isOpen={showEditModal}
          onClose={handleModalClose}
          title="Edit Group"
          maxWidth="lg"
        >
          {selectedGroup && (
            <GroupForm
              group={selectedGroup}
              onSubmit={handleModalClose}
              onCancel={handleModalClose}
            />
          )}
        </Modal>

        {/* View Modal */}
        <Modal
          isOpen={showViewModal}
          onClose={handleModalClose}
          title="Group Details"
          maxWidth="md"
        >
          {selectedGroup && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600">Group Name</label>
                  <p className="text-gray-900">{selectedGroup.name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Number of People</label>
                  <p className="text-gray-900">{selectedGroup.numberOfPeople}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Contact Phone</label>
                  <p className="text-gray-900">{selectedGroup.contactPhone}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Travel Dates</label>
                  <p className="text-gray-900">
                    {new Date(selectedGroup.startDate).toLocaleDateString()} - {new Date(selectedGroup.endDate).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Created</label>
                  <p className="text-gray-900">{new Date(selectedGroup.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              {selectedGroup.comments && (
                <div>
                  <label className="block text-sm font-medium text-gray-600">Comments</label>
                  <p className="text-gray-900">{selectedGroup.comments}</p>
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
          title="Delete Group"
          message={`Are you sure you want to delete "${selectedGroup?.name}"? This action cannot be undone.`}
          confirmText="Delete"
          variant="danger"
          loading={deleteLoading}
        />
      </div>
    </MainLayout>
  );
}
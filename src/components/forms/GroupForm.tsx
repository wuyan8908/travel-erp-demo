'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { CREATE_GROUP, UPDATE_GROUP, GET_GROUPS, GET_ACTIVE_PRODUCTS } from '@/lib/graphql';
import { Group, Product, TourType } from '@/types';

interface GroupFormProps {
  group?: Group;
  onSubmit: () => void;
  onCancel: () => void;
}

export default function GroupForm({ group, onSubmit, onCancel }: GroupFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    numberOfPeople: 1,
    contactPhone: '',
    comments: '',
    startDate: '',
    endDate: '',
    productId: '',
    tourType: 'CHARTER' as TourType,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: productsData } = useQuery(GET_ACTIVE_PRODUCTS);
  const activeProducts = productsData?.activeProducts || [];

  const [createGroup, { loading: createLoading }] = useMutation(CREATE_GROUP, {
    refetchQueries: [{ query: GET_GROUPS }],
  });

  const [updateGroup, { loading: updateLoading }] = useMutation(UPDATE_GROUP, {
    refetchQueries: [{ query: GET_GROUPS }],
  });

  const loading = createLoading || updateLoading;

  useEffect(() => {
    if (group) {
      setFormData({
        name: group.name,
        numberOfPeople: group.numberOfPeople,
        contactPhone: group.contactPhone,
        comments: group.comments || '',
        startDate: group.startDate ? new Date(group.startDate).toISOString().split('T')[0] : '',
        endDate: group.endDate ? new Date(group.endDate).toISOString().split('T')[0] : '',
        productId: group.productId || '',
        tourType: group.tourType || 'CHARTER',
      });
    }
  }, [group]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Group name is required';
    }

    if (formData.numberOfPeople < 1) {
      newErrors.numberOfPeople = 'Number of people must be at least 1';
    }

    if (!formData.contactPhone.trim()) {
      newErrors.contactPhone = 'Contact phone is required';
    }

    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required';
    }

    if (!formData.endDate) {
      newErrors.endDate = 'End date is required';
    }

    if (!formData.productId) {
      newErrors.productId = 'Product selection is required';
    }

    if (!formData.tourType) {
      newErrors.tourType = 'Tour type is required';
    }

    if (formData.startDate && formData.endDate && new Date(formData.startDate) > new Date(formData.endDate)) {
      newErrors.endDate = 'End date must be after start date';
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
        startDate: new Date(formData.startDate).toISOString(),
        endDate: new Date(formData.endDate).toISOString(),
        comments: formData.comments || undefined,
        productId: formData.productId,
      };

      if (group) {
        await updateGroup({
          variables: {
            id: group.id,
            ...variables,
          },
        });
      } else {
        await createGroup({
          variables,
        });
      }
      onSubmit();
    } catch (error) {
      console.error('Error saving group:', error);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Group Name *
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => handleInputChange('name', e.target.value)}
          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 ${
            errors.name ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Enter group name"
        />
        {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Product *
        </label>
        <select
          value={formData.productId}
          onChange={(e) => handleInputChange('productId', e.target.value)}
          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 ${
            errors.productId ? 'border-red-500' : 'border-gray-300'
          }`}
        >
          <option value="">Select a product...</option>
          {activeProducts.map((product: Product) => (
            <option key={product.id} value={product.id}>
              {product.name} - {product.duration} {product.duration === 1 ? 'day' : 'days'} - ${product.price}
            </option>
          ))}
        </select>
        {errors.productId && <p className="text-red-500 text-sm mt-1">{errors.productId}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Tour Type *
        </label>
        <select
          value={formData.tourType}
          onChange={(e) => handleInputChange('tourType', e.target.value as TourType)}
          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 ${
            errors.tourType ? 'border-red-500' : 'border-gray-300'
          }`}
        >
          <option value="CHARTER">Charter (包车定制) - Private charter tours</option>
          <option value="GROUP_JOIN">Group Join (散客拼团) - Join-in group tours</option>
        </select>
        {errors.tourType && <p className="text-red-500 text-sm mt-1">{errors.tourType}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Number of People *
          </label>
          <input
            type="number"
            min="1"
            value={formData.numberOfPeople}
            onChange={(e) => handleInputChange('numberOfPeople', parseInt(e.target.value) || 1)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 ${
              errors.numberOfPeople ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.numberOfPeople && <p className="text-red-500 text-sm mt-1">{errors.numberOfPeople}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Contact Phone *
          </label>
          <input
            type="tel"
            value={formData.contactPhone}
            onChange={(e) => handleInputChange('contactPhone', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 ${
              errors.contactPhone ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="+61400123456"
          />
          {errors.contactPhone && <p className="text-red-500 text-sm mt-1">{errors.contactPhone}</p>}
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

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Comments
        </label>
        <textarea
          rows={3}
          value={formData.comments}
          onChange={(e) => handleInputChange('comments', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="Additional comments or notes"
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
              <span>{group ? 'Updating...' : 'Creating...'}</span>
            </div>
          ) : (
            group ? 'Update Group' : 'Create Group'
          )}
        </button>
      </div>
    </form>
  );
}
'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { CREATE_PRODUCT, UPDATE_PRODUCT, GET_PRODUCTS, GET_INDIVIDUAL_PRODUCTS } from '@/lib/graphql';
import { Product, ProductType } from '@/types';
import { Plus, Minus } from 'lucide-react';

interface ProductFormProps {
  product?: Product;
  onSubmit: () => void;
  onCancel: () => void;
}

export default function ProductForm({ product, onSubmit, onCancel }: ProductFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    type: 'INDIVIDUAL' as ProductType,
    duration: 1,
    description: '',
    price: 0,
    isActive: true,
    individualTourIds: [] as string[],
    tourDetails: {
      destination: '',
      activities: [''],
      inclusions: [''],
    },
  });

  const { data: individualProductsData } = useQuery(GET_INDIVIDUAL_PRODUCTS);
  const individualProducts = individualProductsData?.individualProducts || [];

  const [createProduct, { loading: createLoading }] = useMutation(CREATE_PRODUCT, {
    refetchQueries: [{ query: GET_PRODUCTS }],
  });

  const [updateProduct, { loading: updateLoading }] = useMutation(UPDATE_PRODUCT, {
    refetchQueries: [{ query: GET_PRODUCTS }],
  });

  const loading = createLoading || updateLoading;

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        type: product.type,
        duration: product.duration,
        description: product.description || '',
        price: product.price,
        isActive: product.isActive,
        individualTourIds: product.individualTourIds || [],
        tourDetails: {
          destination: product.tourDetails?.destination || '',
          activities: product.tourDetails?.activities || [''],
          inclusions: product.tourDetails?.inclusions || [''],
        },
      });
    }
  }, [product]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleTourDetailsChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      tourDetails: {
        ...prev.tourDetails,
        [field]: value,
      },
    }));
  };

  const handleArrayFieldChange = (field: 'activities' | 'inclusions', index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      tourDetails: {
        ...prev.tourDetails,
        [field]: prev.tourDetails[field].map((item, i) => i === index ? value : item),
      },
    }));
  };

  const addArrayField = (field: 'activities' | 'inclusions') => {
    setFormData(prev => ({
      ...prev,
      tourDetails: {
        ...prev.tourDetails,
        [field]: [...prev.tourDetails[field], ''],
      },
    }));
  };

  const removeArrayField = (field: 'activities' | 'inclusions', index: number) => {
    setFormData(prev => ({
      ...prev,
      tourDetails: {
        ...prev.tourDetails,
        [field]: prev.tourDetails[field].filter((_, i) => i !== index),
      },
    }));
  };

  const handleIndividualTourToggle = (tourId: string) => {
    setFormData(prev => ({
      ...prev,
      individualTourIds: prev.individualTourIds.includes(tourId)
        ? prev.individualTourIds.filter(id => id !== tourId)
        : [...prev.individualTourIds, tourId],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const variables = {
        name: formData.name,
        type: formData.type,
        duration: formData.duration,
        description: formData.description || null,
        price: formData.price,
        isActive: formData.isActive,
        individualTourIds: formData.type === 'COMBINATION' ? formData.individualTourIds : null,
        tourDetails: formData.type === 'INDIVIDUAL' ? {
          destination: formData.tourDetails.destination,
          activities: formData.tourDetails.activities.filter(a => a.trim()),
          inclusions: formData.tourDetails.inclusions.filter(i => i.trim()),
        } : null,
      };

      if (product) {
        await updateProduct({
          variables: { id: product.id, ...variables },
        });
      } else {
        await createProduct({
          variables,
        });
      }

      onSubmit();
    } catch (error) {
      console.error('Error saving product:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900">Basic Information</h3>

        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700">
            Product Name
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="e.g., Pink Lake 3 Days, Western Australia 5 Days"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="type" className="block text-sm font-medium text-gray-700">
              Product Type
            </label>
            <select
              id="type"
              name="type"
              value={formData.type}
              onChange={handleInputChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="INDIVIDUAL">Individual Tour</option>
              <option value="COMBINATION">Combination Package</option>
            </select>
          </div>

          <div>
            <label htmlFor="duration" className="block text-sm font-medium text-gray-700">
              Duration (days)
            </label>
            <input
              type="number"
              id="duration"
              name="duration"
              value={formData.duration}
              onChange={handleInputChange}
              min="1"
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor="price" className="block text-sm font-medium text-gray-700">
              Price ($)
            </label>
            <input
              type="number"
              id="price"
              name="price"
              value={formData.price}
              onChange={handleInputChange}
              min="0"
              step="0.01"
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            rows={3}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="Product description..."
          />
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="isActive"
            name="isActive"
            checked={formData.isActive}
            onChange={handleInputChange}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="isActive" className="ml-2 block text-sm text-gray-700">
            Active (available for booking)
          </label>
        </div>
      </div>

      {/* Individual Tour Details */}
      {formData.type === 'INDIVIDUAL' && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">Tour Details</h3>

          <div>
            <label htmlFor="destination" className="block text-sm font-medium text-gray-700">
              Destination
            </label>
            <input
              type="text"
              id="destination"
              value={formData.tourDetails.destination}
              onChange={(e) => handleTourDetailsChange('destination', e.target.value)}
              required={formData.type === 'INDIVIDUAL'}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., Pink Lake, Rottnest Island"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Activities</label>
            {formData.tourDetails.activities.map((activity, index) => (
              <div key={index} className="flex items-center space-x-2 mt-2">
                <input
                  type="text"
                  value={activity}
                  onChange={(e) => handleArrayFieldChange('activities', index, e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Activity description"
                />
                {formData.tourDetails.activities.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeArrayField('activities', index)}
                    className="p-2 text-red-600 hover:text-red-800"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                )}
                {index === formData.tourDetails.activities.length - 1 && (
                  <button
                    type="button"
                    onClick={() => addArrayField('activities')}
                    className="p-2 text-blue-600 hover:text-blue-800"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Inclusions</label>
            {formData.tourDetails.inclusions.map((inclusion, index) => (
              <div key={index} className="flex items-center space-x-2 mt-2">
                <input
                  type="text"
                  value={inclusion}
                  onChange={(e) => handleArrayFieldChange('inclusions', index, e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="What's included"
                />
                {formData.tourDetails.inclusions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeArrayField('inclusions', index)}
                    className="p-2 text-red-600 hover:text-red-800"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                )}
                {index === formData.tourDetails.inclusions.length - 1 && (
                  <button
                    type="button"
                    onClick={() => addArrayField('inclusions')}
                    className="p-2 text-blue-600 hover:text-blue-800"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Combination Package Details */}
      {formData.type === 'COMBINATION' && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">Individual Tours</h3>
          <p className="text-sm text-gray-600">
            Select the individual tours that make up this combination package.
          </p>

          <div className="space-y-2 max-h-60 overflow-y-auto border border-gray-200 rounded-md p-4">
            {individualProducts.map((tour: Product) => (
              <div key={tour.id} className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id={`tour-${tour.id}`}
                  checked={formData.individualTourIds.includes(tour.id)}
                  onChange={() => handleIndividualTourToggle(tour.id)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor={`tour-${tour.id}`} className="flex-1 text-sm">
                  <div className="font-medium">{tour.name}</div>
                  <div className="text-gray-500">
                    {tour.duration} {tour.duration === 1 ? 'day' : 'days'} •
                    ${tour.price} • {tour.tourDetails?.destination}
                  </div>
                </label>
              </div>
            ))}
          </div>

          {individualProducts.length === 0 && (
            <p className="text-sm text-gray-500 italic">
              No individual tours available. Create individual tours first to build combination packages.
            </p>
          )}
        </div>
      )}

      {/* Form Actions */}
      <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Saving...' : product ? 'Update Product' : 'Create Product'}
        </button>
      </div>
    </form>
  );
}
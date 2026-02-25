import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Upload, X, Plus, Save } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const AdminLocationForm = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const isEditing = !!slug;
  const [types, setTypes] = useState([]);
  const [amenities, setAmenities] = useState([]);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [mediaFiles, setMediaFiles] = useState([]);
  const [existingMedia, setExistingMedia] = useState([]);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm();

  useEffect(() => {
    fetchTypes();
    fetchAmenities();
    if (isEditing) {
      fetchLocation();
    }
  }, [slug]);

  const fetchTypes = async () => {
    const response = await api.get('/locations/types/');
    setTypes(response.data.results || response.data);
  };

  const fetchAmenities = async () => {
    const response = await api.get('/locations/amenities/');
    setAmenities(response.data.results || response.data);
  };

  const fetchLocation = async () => {
    try {
      const response = await api.get(`/locations/${slug}/`);
      const loc = response.data;
      Object.keys(loc).forEach(key => setValue(key, loc[key]));
      setValue('location_type', loc.location_type?.id);
      setSelectedAmenities(loc.amenities?.map(a => a.id) || []);
      setExistingMedia(loc.media || []);
    } catch (error) {
      toast.error('Failed to load location');
    }
  };

  const toggleAmenity = (id) => {
    setSelectedAmenities(prev =>
      prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
    );
  };

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const payload = {
        ...data,
        amenity_ids: selectedAmenities,
      };

      let locationSlug;
      if (isEditing) {
        await api.put(`/locations/admin/${slug}/update/`, payload);
        locationSlug = slug;
        toast.success('Location updated successfully');
      } else {
        const response = await api.post('/locations/admin/create/', payload);
        locationSlug = response.data.slug;
        toast.success('Location created successfully');
      }

      // Upload media if any
      if (mediaFiles.length > 0) {
        const formData = new FormData();
        mediaFiles.forEach(file => formData.append('files', file));
        formData.append('media_type', 'photo');
        await api.post(`/locations/admin/${locationSlug}/media/`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      navigate('/admin/locations');
    } catch (error) {
      const errorMsg = Object.values(error.response?.data || {}).flat()[0] || 'Failed to save location';
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMediaChange = (e) => {
    const files = Array.from(e.target.files);
    setMediaFiles(prev => [...prev, ...files]);
  };

  const removeMedia = (index) => {
    setMediaFiles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="pt-20 min-h-screen">
      <div className="page-container py-8 max-w-4xl">
        <button onClick={() => navigate('/admin/locations')} className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Locations
        </button>

        <h1 className="text-3xl font-bold text-white font-display mb-8">
          {isEditing ? 'Edit Location' : 'Add New Location'}
        </h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Info */}
          <div className="card p-6">
            <h3 className="text-lg font-bold text-white mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="input-label">Location Title *</label>
                <input {...register('title', { required: true })} placeholder="e.g., Bandra Rooftop Studio" className="input-field" />
              </div>
              <div className="md:col-span-2">
                <label className="input-label">Short Description</label>
                <input {...register('short_description')} placeholder="Brief description (max 300 chars)" className="input-field" />
              </div>
              <div className="md:col-span-2">
                <label className="input-label">Full Description *</label>
                <textarea {...register('description', { required: true })} rows={4} placeholder="Detailed description of the location..." className="input-field resize-none" />
              </div>
              <div>
                <label className="input-label">Location Type</label>
                <select {...register('location_type')} className="input-field">
                  <option value="">Select Type</option>
                  {types.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div>
                <label className="input-label">Status</label>
                <select {...register('status')} className="input-field">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="maintenance">Under Maintenance</option>
                </select>
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="card p-6">
            <h3 className="text-lg font-bold text-white mb-4">Location Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="input-label">Address *</label>
                <input {...register('address', { required: true })} placeholder="Full address" className="input-field" />
              </div>
              <div>
                <label className="input-label">City *</label>
                <input {...register('city', { required: true })} placeholder="Mumbai" className="input-field" />
              </div>
              <div>
                <label className="input-label">State *</label>
                <input {...register('state', { required: true })} placeholder="Maharashtra" className="input-field" />
              </div>
              <div>
                <label className="input-label">Pincode</label>
                <input {...register('pincode')} placeholder="400001" className="input-field" />
              </div>
              <div>
                <label className="input-label">Google Maps URL</label>
                <input {...register('google_maps_url')} placeholder="https://maps.google.com/..." className="input-field" />
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div className="card p-6">
            <h3 className="text-lg font-bold text-white mb-4">Pricing (₹ INR)</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="input-label">Per Hour</label>
                <input {...register('price_per_hour')} type="number" placeholder="0" className="input-field" />
              </div>
              <div>
                <label className="input-label">Per Day</label>
                <input {...register('price_per_day')} type="number" placeholder="0" className="input-field" />
              </div>
              <div>
                <label className="input-label">Per Week</label>
                <input {...register('price_per_week')} type="number" placeholder="0" className="input-field" />
              </div>
              <div>
                <label className="input-label">Per Month</label>
                <input {...register('price_per_month')} type="number" placeholder="0" className="input-field" />
              </div>
            </div>
          </div>

          {/* Specs */}
          <div className="card p-6">
            <h3 className="text-lg font-bold text-white mb-4">Specifications</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="input-label">Max Capacity</label>
                <input {...register('max_capacity')} type="number" placeholder="50" className="input-field" />
              </div>
              <div>
                <label className="input-label">Area (sq.ft)</label>
                <input {...register('area_sqft')} type="number" placeholder="1000" className="input-field" />
              </div>
              <div>
                <label className="input-label">Min Booking Days</label>
                <input {...register('minimum_booking_days')} type="number" defaultValue={1} className="input-field" />
              </div>
              <div className="flex items-center gap-2 mt-6">
                <input {...register('is_featured')} type="checkbox" id="featured" className="w-4 h-4 accent-primary-500" />
                <label htmlFor="featured" className="text-gray-300 text-sm">Featured Location</label>
              </div>
            </div>
          </div>

          {/* Amenities */}
          <div className="card p-6">
            <h3 className="text-lg font-bold text-white mb-4">Amenities</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {amenities.map(amenity => (
                <button
                  key={amenity.id}
                  type="button"
                  onClick={() => toggleAmenity(amenity.id)}
                  className={`p-3 rounded-xl border text-sm text-left transition-all ${
                    selectedAmenities.includes(amenity.id)
                      ? 'border-primary-500 bg-primary-500/10 text-primary-400'
                      : 'border-dark-600 text-gray-400 hover:border-dark-500'
                  }`}
                >
                  {amenity.name}
                </button>
              ))}
            </div>
          </div>

          {/* Media Upload */}
          <div className="card p-6">
            <h3 className="text-lg font-bold text-white mb-4">Photos & Videos</h3>
            
            {existingMedia.length > 0 && (
              <div className="mb-4">
                <p className="text-gray-400 text-sm mb-2">Existing Media ({existingMedia.length})</p>
                <div className="grid grid-cols-4 gap-2">
                  {existingMedia.map(media => (
                    <div key={media.id} className="relative aspect-square bg-dark-700 rounded-xl overflow-hidden">
                      <img src={media.file_url || media.file} alt="" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-dark-600 hover:border-primary-500 rounded-xl cursor-pointer transition-colors">
              <Upload className="w-8 h-8 text-gray-400 mb-2" />
              <span className="text-gray-400 text-sm">Click to upload photos/videos</span>
              <input type="file" multiple accept="image/*,video/*" onChange={handleMediaChange} className="hidden" />
            </label>

            {mediaFiles.length > 0 && (
              <div className="grid grid-cols-4 gap-2 mt-3">
                {mediaFiles.map((file, i) => (
                  <div key={i} className="relative aspect-square bg-dark-700 rounded-xl overflow-hidden">
                    <img src={URL.createObjectURL(file)} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeMedia(i)}
                      className="absolute top-1 right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center"
                    >
                      <X className="w-3 h-3 text-white" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="flex gap-4">
            <button type="submit" disabled={isLoading} className="btn-primary flex items-center gap-2">
              <Save className="w-4 h-4" />
              {isLoading ? 'Saving...' : isEditing ? 'Update Location' : 'Create Location'}
            </button>
            <button type="button" onClick={() => navigate('/admin/locations')} className="btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminLocationForm;

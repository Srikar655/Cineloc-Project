import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, SlidersHorizontal, X, ChevronDown, MapPin } from 'lucide-react';
import { fetchLocations, fetchLocationTypes, fetchAmenities, setFilters } from '../store/slices/locationSlice';
import LocationCard from '../components/locations/LocationCard';

const LocationsPage = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { list, types, isLoading, pagination, filters } = useSelector(state => state.locations);
  const [showFilters, setShowFilters] = useState(false);
  const [localFilters, setLocalFilters] = useState({
    search: searchParams.get('search') || '',
    city: searchParams.get('city') || '',
    location_type: searchParams.get('location_type') || '',
    min_price: searchParams.get('min_price') || '',
    max_price: searchParams.get('max_price') || '',
    min_rating: searchParams.get('min_rating') || '',
    ordering: searchParams.get('ordering') || '-is_featured,-created_at',
  });

  useEffect(() => {
    dispatch(fetchLocationTypes());
    dispatch(fetchAmenities());
  }, [dispatch]);

  useEffect(() => {
    const params = {};
    Object.entries(localFilters).forEach(([key, value]) => {
      if (value) params[key] = value;
    });
    dispatch(fetchLocations(params));
  }, [localFilters, dispatch]);

  const handleFilterChange = (key, value) => {
    setLocalFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setLocalFilters({
      search: '',
      city: '',
      location_type: '',
      min_price: '',
      max_price: '',
      min_rating: '',
      ordering: '-is_featured,-created_at',
    });
  };

  const hasActiveFilters = Object.entries(localFilters).some(
    ([key, value]) => value && key !== 'ordering'
  );

  const sortOptions = [
    { value: '-is_featured,-created_at', label: 'Featured First' },
    { value: 'price_per_day', label: 'Price: Low to High' },
    { value: '-price_per_day', label: 'Price: High to Low' },
    { value: '-average_rating', label: 'Highest Rated' },
    { value: '-created_at', label: 'Newest First' },
  ];

  return (
    <div className="pt-20 min-h-screen">
      {/* Header */}
      <div className="bg-dark-900/50 border-b border-dark-700 py-8">
        <div className="page-container">
          <h1 className="text-3xl font-bold text-white font-display mb-2">Browse Locations</h1>
          <p className="text-gray-400">
            {pagination.count > 0 ? `${pagination.count} locations found` : 'Discover perfect locations for your production'}
          </p>
        </div>
      </div>

      <div className="page-container py-8">
        {/* Search & Filter Bar */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={localFilters.search}
              onChange={e => handleFilterChange('search', e.target.value)}
              placeholder="Search locations, cities, types..."
              className="input-field pl-12"
            />
          </div>

          {/* City Filter */}
          <div className="relative w-full md:w-48">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={localFilters.city}
              onChange={e => handleFilterChange('city', e.target.value)}
              placeholder="City"
              className="input-field pl-9"
            />
          </div>

          {/* Sort */}
          <div className="relative w-full md:w-52">
            <select
              value={localFilters.ordering}
              onChange={e => handleFilterChange('ordering', e.target.value)}
              className="input-field appearance-none pr-8"
            >
              {sortOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>

          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary flex items-center gap-2 whitespace-nowrap ${showFilters ? 'border-primary-500 text-primary-400' : ''}`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {hasActiveFilters && (
              <span className="w-2 h-2 bg-primary-500 rounded-full" />
            )}
          </button>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="card p-6 mb-8 animate-slide-down">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold">Advanced Filters</h3>
              {hasActiveFilters && (
                <button onClick={clearFilters} className="text-sm text-primary-400 hover:text-primary-300 flex items-center gap-1">
                  <X className="w-4 h-4" />
                  Clear All
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Location Type */}
              <div>
                <label className="input-label">Location Type</label>
                <select
                  value={localFilters.location_type}
                  onChange={e => handleFilterChange('location_type', e.target.value)}
                  className="input-field"
                >
                  <option value="">All Types</option>
                  {types.map(type => (
                    <option key={type.id} value={type.id}>{type.name}</option>
                  ))}
                </select>
              </div>

              {/* Min Price */}
              <div>
                <label className="input-label">Min Price (₹/day)</label>
                <input
                  type="number"
                  value={localFilters.min_price}
                  onChange={e => handleFilterChange('min_price', e.target.value)}
                  placeholder="0"
                  className="input-field"
                />
              </div>

              {/* Max Price */}
              <div>
                <label className="input-label">Max Price (₹/day)</label>
                <input
                  type="number"
                  value={localFilters.max_price}
                  onChange={e => handleFilterChange('max_price', e.target.value)}
                  placeholder="Any"
                  className="input-field"
                />
              </div>

              {/* Min Rating */}
              <div>
                <label className="input-label">Minimum Rating</label>
                <select
                  value={localFilters.min_rating}
                  onChange={e => handleFilterChange('min_rating', e.target.value)}
                  className="input-field"
                >
                  <option value="">Any Rating</option>
                  <option value="4">4+ Stars</option>
                  <option value="3">3+ Stars</option>
                  <option value="2">2+ Stars</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="card h-80 animate-pulse">
                <div className="h-48 bg-dark-700 rounded-t-2xl" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-dark-700 rounded w-3/4" />
                  <div className="h-3 bg-dark-700 rounded w-1/2" />
                  <div className="h-3 bg-dark-700 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : list.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🎬</div>
            <h3 className="text-xl font-bold text-white mb-2">No locations found</h3>
            <p className="text-gray-400 mb-6">Try adjusting your filters or search terms</p>
            <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {list.map(location => (
                <LocationCard key={location.id} location={location} />
              ))}
            </div>

            {/* Pagination */}
            {(pagination.next || pagination.previous) && (
              <div className="flex justify-center gap-3 mt-10">
                <button
                  disabled={!pagination.previous}
                  className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  disabled={!pagination.next}
                  className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default LocationsPage;

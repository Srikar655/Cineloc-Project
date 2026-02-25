import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Eye, Search, MapPin, Star } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const AdminLocations = () => {
  const [locations, setLocations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchLocations();
  }, []);

  const fetchLocations = async () => {
    try {
      const response = await api.get('/locations/admin/all/');
      setLocations(response.data.results || response.data);
    } catch (error) {
      toast.error('Failed to fetch locations');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (slug) => {
    if (!window.confirm('Are you sure you want to delete this location?')) return;
    setDeletingId(slug);
    try {
      await api.delete(`/locations/admin/${slug}/delete/`);
      toast.success('Location deleted');
      setLocations(prev => prev.filter(l => l.slug !== slug));
    } catch (error) {
      toast.error('Failed to delete location');
    } finally {
      setDeletingId(null);
    }
  };

  const filteredLocations = locations.filter(l =>
    l.title.toLowerCase().includes(search.toLowerCase()) ||
    l.city.toLowerCase().includes(search.toLowerCase())
  );

  const formatPrice = (price) => {
    if (!price) return 'N/A';
    return `₹${parseFloat(price).toLocaleString('en-IN')}`;
  };

  return (
    <div className="pt-20 min-h-screen">
      <div className="page-container py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white font-display">Manage Locations</h1>
            <p className="text-gray-400 mt-1">{locations.length} total locations</p>
          </div>
          <Link to="/admin/locations/new" className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Location
          </Link>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search locations..."
            className="input-field pl-12"
          />
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="card h-20 animate-pulse" />)}
          </div>
        ) : (
          <div className="card overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-700">
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">Location</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium hidden md:table-cell">Type</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium hidden lg:table-cell">Price/Day</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium hidden md:table-cell">Rating</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">Status</th>
                  <th className="text-right p-4 text-gray-400 text-sm font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLocations.map(location => (
                  <tr key={location.id} className="border-b border-dark-700/50 hover:bg-dark-700/30 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-dark-700 rounded-xl overflow-hidden flex-shrink-0">
                          {location.thumbnail ? (
                            <img src={location.thumbnail} alt={location.title} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xl">🎬</div>
                          )}
                        </div>
                        <div>
                          <p className="text-white font-medium text-sm">{location.title}</p>
                          <p className="text-gray-500 text-xs flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {location.city}, {location.state}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 hidden md:table-cell">
                      <span className="text-gray-300 text-sm">{location.location_type?.name || 'N/A'}</span>
                    </td>
                    <td className="p-4 hidden lg:table-cell">
                      <span className="text-primary-400 font-medium text-sm">{formatPrice(location.price_per_day)}</span>
                    </td>
                    <td className="p-4 hidden md:table-cell">
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                        <span className="text-gray-300 text-sm">{parseFloat(location.average_rating || 0).toFixed(1)}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`badge text-xs ${
                        location.status === 'active' ? 'badge-success' :
                        location.status === 'inactive' ? 'badge-danger' : 'badge-warning'
                      }`}>
                        {location.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/locations/${location.slug}`}
                          className="p-2 text-gray-400 hover:text-white hover:bg-dark-700 rounded-lg transition-colors"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link
                          to={`/admin/locations/${location.slug}/edit`}
                          className="p-2 text-gray-400 hover:text-primary-400 hover:bg-dark-700 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(location.slug)}
                          disabled={deletingId === location.slug}
                          className="p-2 text-gray-400 hover:text-red-400 hover:bg-dark-700 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredLocations.length === 0 && (
              <div className="p-8 text-center text-gray-400">
                {search ? 'No locations match your search' : 'No locations yet'}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminLocations;

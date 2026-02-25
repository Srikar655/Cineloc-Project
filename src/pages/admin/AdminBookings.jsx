import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Eye, ChevronDown } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const statusConfig = {
  pending: 'badge-warning',
  confirmed: 'badge-success',
  cancelled: 'badge-danger',
  completed: 'badge-info',
  refunded: 'badge-info',
};

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  const fetchBookings = async () => {
    setIsLoading(true);
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const response = await api.get('/bookings/admin/all/', { params });
      setBookings(response.data.results || response.data);
    } catch (error) {
      toast.error('Failed to fetch bookings');
    } finally {
      setIsLoading(false);
    }
  };

  const updateStatus = async (bookingId, newStatus) => {
    setUpdatingId(bookingId);
    try {
      await api.patch(`/bookings/admin/${bookingId}/status/`, { status: newStatus });
      toast.success(`Booking ${newStatus}`);
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.status?.[0] || 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const formatPrice = (price) => {
    return `₹${parseFloat(price || 0).toLocaleString('en-IN')}`;
  };

  const filteredBookings = bookings.filter(b =>
    b.location_title?.toLowerCase().includes(search.toLowerCase()) ||
    b.user_name?.toLowerCase().includes(search.toLowerCase()) ||
    b.user_email?.toLowerCase().includes(search.toLowerCase())
  );

  const statusActions = {
    pending: [{ value: 'confirmed', label: 'Confirm' }, { value: 'cancelled', label: 'Cancel' }],
    confirmed: [{ value: 'completed', label: 'Complete' }, { value: 'cancelled', label: 'Cancel' }],
    completed: [{ value: 'refunded', label: 'Refund' }],
  };

  return (
    <div className="pt-20 min-h-screen">
      <div className="page-container py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white font-display">Manage Bookings</h1>
            <p className="text-gray-400 mt-1">{bookings.length} total bookings</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by location, user..."
              className="input-field pl-12"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {['', 'pending', 'confirmed', 'completed', 'cancelled'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                  statusFilter === status
                    ? 'bg-primary-500 text-white'
                    : 'bg-dark-700 text-gray-400 hover:text-white'
                }`}
              >
                {status ? status.charAt(0).toUpperCase() + status.slice(1) : 'All'}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <div key={i} className="card h-20 animate-pulse" />)}
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-dark-700">
                    <th className="text-left p-4 text-gray-400 text-sm font-medium">Booking</th>
                    <th className="text-left p-4 text-gray-400 text-sm font-medium">User</th>
                    <th className="text-left p-4 text-gray-400 text-sm font-medium hidden lg:table-cell">Dates</th>
                    <th className="text-left p-4 text-gray-400 text-sm font-medium">Amount</th>
                    <th className="text-left p-4 text-gray-400 text-sm font-medium">Status</th>
                    <th className="text-right p-4 text-gray-400 text-sm font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map(booking => (
                    <tr key={booking.id} className="border-b border-dark-700/50 hover:bg-dark-700/30 transition-colors">
                      <td className="p-4">
                        <p className="text-white font-medium text-sm">{booking.location_title}</p>
                        <p className="text-gray-500 text-xs">{booking.location_city}</p>
                      </td>
                      <td className="p-4">
                        <p className="text-gray-300 text-sm">{booking.user_name}</p>
                        <p className="text-gray-500 text-xs">{booking.user_email}</p>
                      </td>
                      <td className="p-4 hidden lg:table-cell">
                        <p className="text-gray-300 text-sm">
                          {new Date(booking.start_date).toLocaleDateString('en-IN')} - {new Date(booking.end_date).toLocaleDateString('en-IN')}
                        </p>
                        <p className="text-gray-500 text-xs">{booking.duration_days} days</p>
                      </td>
                      <td className="p-4">
                        <p className="text-primary-400 font-semibold text-sm">{formatPrice(booking.total_amount)}</p>
                      </td>
                      <td className="p-4">
                        <span className={statusConfig[booking.status] || 'badge-info'}>
                          {booking.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          {statusActions[booking.status]?.map(action => (
                            <button
                              key={action.value}
                              onClick={() => updateStatus(booking.id, action.value)}
                              disabled={updatingId === booking.id}
                              className={`text-xs py-1 px-3 rounded-lg transition-colors ${
                                action.value === 'confirmed' ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30' :
                                action.value === 'cancelled' ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' :
                                'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30'
                              }`}
                            >
                              {updatingId === booking.id ? '...' : action.label}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredBookings.length === 0 && (
                <div className="p-8 text-center text-gray-400">No bookings found</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminBookings;

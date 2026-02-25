import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Calendar, MapPin, Clock, CheckCircle, XCircle, Filter } from 'lucide-react';
import { fetchUserBookings, cancelBooking } from '../../store/slices/bookingSlice';
import toast from 'react-hot-toast';

const statusConfig = {
  pending: { color: 'badge-warning', label: 'Pending Payment' },
  confirmed: { color: 'badge-success', label: 'Confirmed' },
  cancelled: { color: 'badge-danger', label: 'Cancelled' },
  completed: { color: 'badge-info', label: 'Completed' },
  refunded: { color: 'badge-info', label: 'Refunded' },
};

const UserBookings = () => {
  const dispatch = useDispatch();
  const { list: bookings, isLoading } = useSelector(state => state.bookings);
  const [statusFilter, setStatusFilter] = useState('all');
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    dispatch(fetchUserBookings());
  }, [dispatch]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price || 0);
  };

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setCancellingId(bookingId);
    const result = await dispatch(cancelBooking({ id: bookingId, reason: 'User cancelled' }));
    if (cancelBooking.fulfilled.match(result)) {
      toast.success('Booking cancelled successfully');
      dispatch(fetchUserBookings());
    } else {
      toast.error('Failed to cancel booking');
    }
    setCancellingId(null);
  };

  const filteredBookings = statusFilter === 'all' 
    ? bookings 
    : bookings.filter(b => b.status === statusFilter);

  return (
    <div className="pt-20 min-h-screen">
      <div className="page-container py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white font-display">My Bookings</h1>
            <p className="text-gray-400 mt-1">{bookings.length} total bookings</p>
          </div>
          <Link to="/locations" className="btn-primary text-sm">Book New Location</Link>
        </div>

        {/* Filter */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                statusFilter === status
                  ? 'bg-primary-500 text-white'
                  : 'bg-dark-700 text-gray-400 hover:text-white'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="card h-28 animate-pulse" />)}
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="card p-12 text-center">
            <Calendar className="w-16 h-16 text-dark-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No bookings found</h3>
            <p className="text-gray-400 mb-6">
              {statusFilter === 'all' ? "You haven't made any bookings yet." : `No ${statusFilter} bookings.`}
            </p>
            <Link to="/locations" className="btn-primary inline-block">Browse Locations</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map(booking => {
              const status = statusConfig[booking.status] || statusConfig.pending;
              return (
                <div key={booking.id} className="card p-5">
                  <div className="flex flex-col md:flex-row gap-4">
                    {/* Thumbnail */}
                    <div className="w-full md:w-24 h-24 bg-dark-700 rounded-xl overflow-hidden flex-shrink-0">
                      {booking.location_thumbnail ? (
                        <img src={booking.location_thumbnail} alt={booking.location_title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-3xl">🎬</div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <h3 className="text-white font-semibold">{booking.location_title}</h3>
                          <p className="text-gray-400 text-sm flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {booking.location_city}
                          </p>
                        </div>
                        <span className={status.color}>{status.label}</span>
                      </div>

                      <div className="flex flex-wrap gap-4 text-sm text-gray-400 mb-3">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(booking.start_date).toLocaleDateString('en-IN')} - {new Date(booking.end_date).toLocaleDateString('en-IN')}
                        </span>
                        <span>{booking.duration_days} days</span>
                        <span className="text-primary-400 font-semibold">{formatPrice(booking.total_amount)}</span>
                      </div>

                      <div className="flex gap-3">
                        <Link to={`/bookings/${booking.id}`} className="btn-secondary text-xs py-1.5 px-4">
                          View Details
                        </Link>
                        {booking.status === 'pending' && (
                          <Link to={`/book/${booking.location_slug}`} className="btn-primary text-xs py-1.5 px-4">
                            Complete Payment
                          </Link>
                        )}
                        {['pending', 'confirmed'].includes(booking.status) && (
                          <button
                            onClick={() => handleCancel(booking.id)}
                            disabled={cancellingId === booking.id}
                            className="text-xs py-1.5 px-4 text-red-400 hover:text-red-300 border border-red-500/30 hover:border-red-500/50 rounded-xl transition-colors"
                          >
                            {cancellingId === booking.id ? 'Cancelling...' : 'Cancel'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserBookings;

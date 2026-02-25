import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  Calendar, MapPin, Star, Bell, ArrowRight, 
  Clock, CheckCircle, XCircle, AlertCircle
} from 'lucide-react';
import { fetchUserBookings } from '../../store/slices/bookingSlice';
import { fetchNotifications } from '../../store/slices/notificationSlice';

const statusConfig = {
  pending: { color: 'badge-warning', icon: Clock, label: 'Pending' },
  confirmed: { color: 'badge-success', icon: CheckCircle, label: 'Confirmed' },
  cancelled: { color: 'badge-danger', icon: XCircle, label: 'Cancelled' },
  completed: { color: 'badge-info', icon: CheckCircle, label: 'Completed' },
};

const UserDashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { list: bookings, isLoading } = useSelector(state => state.bookings);
  const { list: notifications } = useSelector(state => state.notifications);

  useEffect(() => {
    dispatch(fetchUserBookings());
    dispatch(fetchNotifications());
  }, [dispatch]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price || 0);
  };

  const stats = {
    total: bookings.length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    pending: bookings.filter(b => b.status === 'pending').length,
    completed: bookings.filter(b => b.status === 'completed').length,
  };

  return (
    <div className="pt-20 min-h-screen">
      <div className="page-container py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white font-display">
            Welcome back, <span className="gradient-text">{user?.first_name}!</span>
          </h1>
          <p className="text-gray-400 mt-1">Here's an overview of your bookings and activity.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Bookings', value: stats.total, color: 'text-white' },
            { label: 'Confirmed', value: stats.confirmed, color: 'text-green-400' },
            { label: 'Pending', value: stats.pending, color: 'text-yellow-400' },
            { label: 'Completed', value: stats.completed, color: 'text-blue-400' },
          ].map(stat => (
            <div key={stat.label} className="card p-5 text-center">
              <div className={`text-3xl font-bold ${stat.color} mb-1`}>{stat.value}</div>
              <div className="text-gray-400 text-sm">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Bookings */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">Recent Bookings</h2>
              <Link to="/bookings" className="text-primary-400 hover:text-primary-300 text-sm flex items-center gap-1">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="card h-24 animate-pulse" />
                ))}
              </div>
            ) : bookings.length === 0 ? (
              <div className="card p-10 text-center">
                <Calendar className="w-12 h-12 text-dark-600 mx-auto mb-3" />
                <h3 className="text-white font-semibold mb-2">No bookings yet</h3>
                <p className="text-gray-400 text-sm mb-4">Start exploring locations for your next production</p>
                <Link to="/locations" className="btn-primary inline-block text-sm">Browse Locations</Link>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.slice(0, 5).map(booking => {
                  const status = statusConfig[booking.status] || statusConfig.pending;
                  const StatusIcon = status.icon;
                  return (
                    <Link key={booking.id} to={`/bookings/${booking.id}`}>
                      <div className="card p-4 hover:border-primary-500/30 transition-colors">
                        <div className="flex items-center gap-4">
                          {booking.location_thumbnail ? (
                            <img
                              src={booking.location_thumbnail}
                              alt={booking.location_title}
                              className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                            />
                          ) : (
                            <div className="w-16 h-16 bg-dark-700 rounded-xl flex items-center justify-center flex-shrink-0 text-2xl">
                              🎬
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="text-white font-medium truncate">{booking.location_title}</h4>
                              <span className={`${status.color} flex-shrink-0`}>{status.label}</span>
                            </div>
                            <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {booking.location_city}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {new Date(booking.start_date).toLocaleDateString('en-IN')} - {new Date(booking.end_date).toLocaleDateString('en-IN')}
                              </span>
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <div className="text-primary-400 font-bold">{formatPrice(booking.total_amount)}</div>
                            <div className="text-gray-500 text-xs">{booking.duration_days} days</div>
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Notifications */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">Notifications</h2>
              <Link to="/notifications" className="text-primary-400 hover:text-primary-300 text-sm flex items-center gap-1">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {notifications.length === 0 ? (
              <div className="card p-6 text-center">
                <Bell className="w-10 h-10 text-dark-600 mx-auto mb-2" />
                <p className="text-gray-400 text-sm">No notifications</p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.slice(0, 5).map(notif => (
                  <div key={notif.id} className={`card p-4 ${!notif.is_read ? 'border-primary-500/30' : ''}`}>
                    <div className="flex items-start gap-3">
                      <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${!notif.is_read ? 'bg-primary-500' : 'bg-dark-600'}`} />
                      <div>
                        <p className="text-white text-sm font-medium">{notif.title}</p>
                        <p className="text-gray-400 text-xs mt-1 line-clamp-2">{notif.message}</p>
                        <p className="text-gray-600 text-xs mt-1">
                          {new Date(notif.created_at).toLocaleDateString('en-IN')}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Quick Actions */}
            <div className="mt-6">
              <h3 className="text-lg font-bold text-white mb-3">Quick Actions</h3>
              <div className="space-y-2">
                <Link to="/locations" className="flex items-center justify-between p-3 bg-dark-800 hover:bg-dark-700 rounded-xl transition-colors">
                  <span className="text-gray-300 text-sm">Browse Locations</span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </Link>
                <Link to="/bookings" className="flex items-center justify-between p-3 bg-dark-800 hover:bg-dark-700 rounded-xl transition-colors">
                  <span className="text-gray-300 text-sm">My Bookings</span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </Link>
                <Link to="/profile" className="flex items-center justify-between p-3 bg-dark-800 hover:bg-dark-700 rounded-xl transition-colors">
                  <span className="text-gray-300 text-sm">Edit Profile</span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;

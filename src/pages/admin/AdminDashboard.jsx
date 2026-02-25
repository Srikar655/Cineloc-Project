import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, MapPin, Calendar, IndianRupee, TrendingUp, 
  Clock, CheckCircle, XCircle, ArrowRight, LayoutDashboard
} from 'lucide-react';
import api from '../../services/api';

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await api.get('/auth/admin/dashboard/');
      setDashboardData(response.data);
    } catch (error) {
      console.error('Failed to fetch dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price || 0);
  };

  const stats = dashboardData?.stats || {};

  const statCards = [
    { label: 'Total Users', value: stats.total_users || 0, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: 'Total Locations', value: stats.total_locations || 0, icon: MapPin, color: 'text-green-400', bg: 'bg-green-500/10' },
    { label: 'Total Bookings', value: stats.total_bookings || 0, icon: Calendar, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
    { label: 'Total Revenue', value: formatPrice(stats.total_revenue), icon: IndianRupee, color: 'text-primary-400', bg: 'bg-primary-500/10' },
    { label: 'Pending Bookings', value: stats.pending_bookings || 0, icon: Clock, color: 'text-orange-400', bg: 'bg-orange-500/10' },
    { label: 'Confirmed Bookings', value: stats.confirmed_bookings || 0, icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/10' },
  ];

  const statusConfig = {
    pending: 'badge-warning',
    confirmed: 'badge-success',
    cancelled: 'badge-danger',
    completed: 'badge-info',
  };

  return (
    <div className="pt-20 min-h-screen">
      <div className="page-container py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white font-display">Admin Dashboard</h1>
            <p className="text-gray-400 mt-1">Overview of CINELOC platform</p>
          </div>
          <div className="flex gap-3">
            <Link to="/admin/locations/new" className="btn-primary text-sm">+ Add Location</Link>
          </div>
        </div>

        {/* Stats Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="card h-24 animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            {statCards.map(stat => (
              <div key={stat.label} className="card p-5">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center`}>
                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                  <div>
                    <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
                    <div className="text-gray-400 text-sm">{stat.label}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Quick Navigation */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {[
            { to: '/admin/locations', label: 'Manage Locations', icon: MapPin, desc: 'Add, edit, delete locations' },
            { to: '/admin/bookings', label: 'Manage Bookings', icon: Calendar, desc: 'View and update booking status' },
            { to: '/admin/users', label: 'Manage Users', icon: Users, desc: 'View and manage user accounts' },
          ].map(item => (
            <Link key={item.to} to={item.to} className="card p-5 hover:border-primary-500/50 transition-colors group">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-primary-500/10 group-hover:bg-primary-500/20 rounded-xl flex items-center justify-center transition-colors">
                  <item.icon className="w-5 h-5 text-primary-400" />
                </div>
                <h3 className="text-white font-semibold">{item.label}</h3>
              </div>
              <p className="text-gray-400 text-sm">{item.desc}</p>
              <div className="flex items-center gap-1 text-primary-400 text-sm mt-3 group-hover:translate-x-1 transition-transform">
                Go to {item.label.split(' ')[1]} <ArrowRight className="w-4 h-4" />
              </div>
            </Link>
          ))}
        </div>

        {/* Recent Bookings */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white">Recent Bookings</h2>
            <Link to="/admin/bookings" className="text-primary-400 hover:text-primary-300 text-sm flex items-center gap-1">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <div key={i} className="card h-16 animate-pulse" />)}
            </div>
          ) : (
            <div className="card overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-dark-700">
                    <th className="text-left p-4 text-gray-400 text-sm font-medium">Booking</th>
                    <th className="text-left p-4 text-gray-400 text-sm font-medium hidden md:table-cell">User</th>
                    <th className="text-left p-4 text-gray-400 text-sm font-medium hidden lg:table-cell">Dates</th>
                    <th className="text-left p-4 text-gray-400 text-sm font-medium">Amount</th>
                    <th className="text-left p-4 text-gray-400 text-sm font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(dashboardData?.recent_bookings || []).map(booking => (
                    <tr key={booking.id} className="border-b border-dark-700/50 hover:bg-dark-700/30 transition-colors">
                      <td className="p-4">
                        <div>
                          <p className="text-white text-sm font-medium">{booking.location_title}</p>
                          <p className="text-gray-500 text-xs">{booking.location_city}</p>
                        </div>
                      </td>
                      <td className="p-4 hidden md:table-cell">
                        <p className="text-gray-300 text-sm">{booking.user_name}</p>
                        <p className="text-gray-500 text-xs">{booking.user_email}</p>
                      </td>
                      <td className="p-4 hidden lg:table-cell">
                        <p className="text-gray-300 text-sm">
                          {new Date(booking.start_date).toLocaleDateString('en-IN')} - {new Date(booking.end_date).toLocaleDateString('en-IN')}
                        </p>
                      </td>
                      <td className="p-4">
                        <p className="text-primary-400 font-semibold text-sm">
                          ₹{parseFloat(booking.total_amount).toLocaleString('en-IN')}
                        </p>
                      </td>
                      <td className="p-4">
                        <span className={statusConfig[booking.status] || 'badge-info'}>
                          {booking.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {(!dashboardData?.recent_bookings || dashboardData.recent_bookings.length === 0) && (
                <div className="p-8 text-center text-gray-400">No recent bookings</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

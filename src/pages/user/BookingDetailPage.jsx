import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { MapPin, Calendar, Clock, CreditCard, User, CheckCircle, ArrowLeft } from 'lucide-react';
import { fetchBookingDetail } from '../../store/slices/bookingSlice';

const statusConfig = {
  pending: { color: 'badge-warning', label: 'Pending Payment' },
  confirmed: { color: 'badge-success', label: 'Confirmed' },
  cancelled: { color: 'badge-danger', label: 'Cancelled' },
  completed: { color: 'badge-info', label: 'Completed' },
};

const BookingDetailPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { currentBooking: booking, isLoading } = useSelector(state => state.bookings);

  useEffect(() => {
    dispatch(fetchBookingDetail(id));
  }, [id, dispatch]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price || 0);
  };

  if (isLoading || !booking) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="spinner w-10 h-10" />
      </div>
    );
  }

  const status = statusConfig[booking.status] || statusConfig.pending;

  return (
    <div className="pt-20 min-h-screen">
      <div className="page-container py-8">
        <Link to="/bookings" className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Bookings
        </Link>

        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">Booking #{booking.id}</h1>
          <span className={status.color}>{status.label}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Location Info */}
            <div className="card p-6">
              <h3 className="text-lg font-bold text-white mb-4">Location Details</h3>
              <div className="flex gap-4">
                <div className="w-20 h-20 bg-dark-700 rounded-xl overflow-hidden flex-shrink-0">
                  {booking.location?.thumbnail ? (
                    <img src={booking.location.thumbnail} alt={booking.location.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl">🎬</div>
                  )}
                </div>
                <div>
                  <h4 className="text-white font-semibold">{booking.location?.title}</h4>
                  <p className="text-gray-400 text-sm flex items-center gap-1 mt-1">
                    <MapPin className="w-3 h-3" />
                    {booking.location?.city}, {booking.location?.state}
                  </p>
                  <Link to={`/locations/${booking.location?.slug}`} className="text-primary-400 text-sm hover:underline mt-1 inline-block">
                    View Location →
                  </Link>
                </div>
              </div>
            </div>

            {/* Booking Details */}
            <div className="card p-6">
              <h3 className="text-lg font-bold text-white mb-4">Booking Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-400 text-sm">Check-in</p>
                  <p className="text-white font-medium">{new Date(booking.start_date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Check-out</p>
                  <p className="text-white font-medium">{new Date(booking.end_date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Duration</p>
                  <p className="text-white font-medium">{booking.duration_days} days</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Pricing Type</p>
                  <p className="text-white font-medium capitalize">{booking.pricing_type}</p>
                </div>
                {booking.purpose && (
                  <div className="col-span-2">
                    <p className="text-gray-400 text-sm">Purpose</p>
                    <p className="text-white">{booking.purpose}</p>
                  </div>
                )}
                {booking.crew_size && (
                  <div>
                    <p className="text-gray-400 text-sm">Crew Size</p>
                    <p className="text-white">{booking.crew_size} people</p>
                  </div>
                )}
              </div>
            </div>

            {/* Payment Info */}
            {booking.payment && (
              <div className="card p-6">
                <h3 className="text-lg font-bold text-white mb-4">Payment Details</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Payment ID</span>
                    <span className="text-white font-mono text-sm">{booking.payment.razorpay_payment_id || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Status</span>
                    <span className={booking.payment.status === 'paid' ? 'text-green-400' : 'text-yellow-400'}>
                      {booking.payment.status?.toUpperCase()}
                    </span>
                  </div>
                  {booking.payment.paid_at && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">Paid On</span>
                      <span className="text-white">{new Date(booking.payment.paid_at).toLocaleDateString('en-IN')}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Price Summary */}
          <div>
            <div className="card p-6 sticky top-24">
              <h3 className="text-lg font-bold text-white mb-4">Price Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Base Amount</span>
                  <span className="text-white">{formatPrice(booking.base_amount)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">GST (18%)</span>
                  <span className="text-white">{formatPrice(booking.tax_amount)}</span>
                </div>
                <div className="border-t border-dark-600 pt-3 flex justify-between">
                  <span className="text-white font-bold">Total</span>
                  <span className="text-primary-400 font-bold text-xl">{formatPrice(booking.total_amount)}</span>
                </div>
              </div>

              {booking.status === 'pending' && (
                <Link to={`/book/${booking.location?.slug}`} className="btn-primary w-full text-center block mt-4">
                  Complete Payment
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingDetailPage;

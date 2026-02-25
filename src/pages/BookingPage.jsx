import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { 
  Calendar, MapPin, IndianRupee, Clock, Users, 
  CheckCircle, ArrowRight, AlertCircle, CreditCard
} from 'lucide-react';
import { fetchLocationDetail } from '../store/slices/locationSlice';
import { createBooking, calculatePrice } from '../store/slices/bookingSlice';
import api from '../services/api';
import toast from 'react-hot-toast';

const BookingPage = () => {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentLocation: location } = useSelector(state => state.locations);
  const { currentBooking, priceCalculation, isLoading } = useSelector(state => state.bookings);
  const { user } = useSelector(state => state.auth);
  
  const [step, setStep] = useState(1); // 1: Details, 2: Payment
  const [selectedPricingType, setSelectedPricingType] = useState('daily');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isPaymentLoading, setIsPaymentLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm();

  useEffect(() => {
    if (!location || location.slug !== slug) {
      dispatch(fetchLocationDetail(slug));
    }
  }, [slug, dispatch, location]);

  useEffect(() => {
    if (startDate && endDate && location) {
      dispatch(calculatePrice({
        location_id: location.id,
        start_date: startDate,
        end_date: endDate,
        pricing_type: selectedPricingType,
      }));
    }
  }, [startDate, endDate, selectedPricingType, location, dispatch]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price || 0);
  };

  const onSubmitBooking = async (formData) => {
    if (!startDate || !endDate) {
      toast.error('Please select booking dates');
      return;
    }

    const bookingData = {
      location: location.id,
      start_date: startDate,
      end_date: endDate,
      pricing_type: selectedPricingType,
      purpose: formData.purpose,
      crew_size: formData.crew_size,
      special_requirements: formData.special_requirements,
    };

    const result = await dispatch(createBooking(bookingData));
    if (createBooking.fulfilled.match(result)) {
      setStep(2);
      toast.success('Booking created! Please complete payment.');
    } else {
      const error = result.payload;
      const errorMsg = Object.values(error || {}).flat()[0] || 'Booking failed';
      toast.error(errorMsg);
    }
  };

  const handlePayment = async () => {
    if (!currentBooking) return;
    setIsPaymentLoading(true);

    try {
      // Create Razorpay order
      const orderResponse = await api.post('/payments/create-order/', {
        booking_id: currentBooking.id,
      });

      const { order_id, amount, currency, key, prefill } = orderResponse.data;

      // Load Razorpay script
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      document.body.appendChild(script);

      script.onload = () => {
        const options = {
          key,
          amount,
          currency,
          name: 'CINELOC',
          description: `Booking for ${location.title}`,
          order_id,
          prefill,
          theme: {
            color: '#e94560',
          },
          handler: async (response) => {
            try {
              // Verify payment
              const verifyResponse = await api.post('/payments/verify/', {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });

              toast.success('Payment successful! Booking confirmed 🎬');
              navigate(`/bookings/${currentBooking.id}`);
            } catch (error) {
              toast.error('Payment verification failed. Please contact support.');
            }
          },
          modal: {
            ondismiss: () => {
              setIsPaymentLoading(false);
              toast.error('Payment cancelled');
            },
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
        setIsPaymentLoading(false);
      };
    } catch (error) {
      toast.error('Failed to initiate payment. Please try again.');
      setIsPaymentLoading(false);
    }
  };

  if (!location) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="spinner w-10 h-10" />
      </div>
    );
  }

  const pricingOptions = [
    { value: 'hourly', label: 'Per Hour', price: location.price_per_hour },
    { value: 'daily', label: 'Per Day', price: location.price_per_day },
    { value: 'weekly', label: 'Per Week', price: location.price_per_week },
    { value: 'monthly', label: 'Per Month', price: location.price_per_month },
  ].filter(opt => opt.price);

  return (
    <div className="pt-20 min-h-screen">
      <div className="page-container py-8">
        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-4 mb-10">
          {[
            { num: 1, label: 'Booking Details' },
            { num: 2, label: 'Payment' },
            { num: 3, label: 'Confirmation' },
          ].map((s, i) => (
            <React.Fragment key={s.num}>
              <div className={`flex items-center gap-2 ${step >= s.num ? 'text-primary-400' : 'text-gray-600'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 ${
                  step > s.num ? 'bg-primary-500 border-primary-500 text-white' :
                  step === s.num ? 'border-primary-500 text-primary-400' :
                  'border-dark-600 text-gray-600'
                }`}>
                  {step > s.num ? <CheckCircle className="w-4 h-4" /> : s.num}
                </div>
                <span className="text-sm font-medium hidden md:block">{s.label}</span>
              </div>
              {i < 2 && <div className={`flex-1 h-0.5 max-w-16 ${step > s.num ? 'bg-primary-500' : 'bg-dark-700'}`} />}
            </React.Fragment>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2">
            {step === 1 && (
              <div className="card p-6">
                <h2 className="text-2xl font-bold text-white mb-6">Booking Details</h2>

                <form onSubmit={handleSubmit(onSubmitBooking)} className="space-y-6">
                  {/* Pricing Type */}
                  <div>
                    <label className="input-label">Pricing Plan</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {pricingOptions.map(opt => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setSelectedPricingType(opt.value)}
                          className={`p-3 rounded-xl border-2 text-center transition-all ${
                            selectedPricingType === opt.value
                              ? 'border-primary-500 bg-primary-500/10 text-primary-400'
                              : 'border-dark-600 text-gray-400 hover:border-dark-500'
                          }`}
                        >
                          <div className="text-sm font-medium">{opt.label}</div>
                          <div className="text-xs mt-1">{formatPrice(opt.price)}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dates */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="input-label">Start Date</label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={e => setStartDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        className="input-field"
                        required
                      />
                    </div>
                    <div>
                      <label className="input-label">End Date</label>
                      <input
                        type="date"
                        value={endDate}
                        onChange={e => setEndDate(e.target.value)}
                        min={startDate || new Date().toISOString().split('T')[0]}
                        className="input-field"
                        required
                      />
                    </div>
                  </div>

                  {/* Purpose */}
                  <div>
                    <label className="input-label">Production Purpose</label>
                    <input
                      {...register('purpose')}
                      placeholder="e.g., Feature film, TV commercial, Music video..."
                      className="input-field"
                    />
                  </div>

                  {/* Crew Size */}
                  <div>
                    <label className="input-label">Expected Crew Size</label>
                    <div className="relative">
                      <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        {...register('crew_size')}
                        type="number"
                        placeholder="Number of crew members"
                        className="input-field pl-10"
                      />
                    </div>
                  </div>

                  {/* Special Requirements */}
                  <div>
                    <label className="input-label">Special Requirements (Optional)</label>
                    <textarea
                      {...register('special_requirements')}
                      rows={3}
                      placeholder="Any special requirements or notes..."
                      className="input-field resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || !startDate || !endDate}
                    className="btn-primary w-full flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <><div className="spinner w-5 h-5" /> Processing...</>
                    ) : (
                      <>Continue to Payment <ArrowRight className="w-4 h-4" /></>
                    )}
                  </button>
                </form>
              </div>
            )}

            {step === 2 && currentBooking && (
              <div className="card p-6">
                <h2 className="text-2xl font-bold text-white mb-6">Complete Payment</h2>
                
                <div className="bg-dark-700 rounded-xl p-4 mb-6">
                  <div className="flex items-center gap-3 mb-3">
                    <AlertCircle className="w-5 h-5 text-yellow-400" />
                    <p className="text-yellow-400 text-sm font-medium">Secure Payment via Razorpay</p>
                  </div>
                  <p className="text-gray-400 text-sm">
                    Your booking will be confirmed immediately after successful payment. 
                    The location will be blocked for your selected dates.
                  </p>
                </div>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Base Amount</span>
                    <span className="text-white">{formatPrice(currentBooking.base_amount)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">GST (18%)</span>
                    <span className="text-white">{formatPrice(currentBooking.tax_amount)}</span>
                  </div>
                  <div className="border-t border-dark-600 pt-3 flex justify-between">
                    <span className="text-white font-bold">Total Amount</span>
                    <span className="text-primary-400 font-bold text-xl">{formatPrice(currentBooking.total_amount)}</span>
                  </div>
                </div>

                <button
                  onClick={handlePayment}
                  disabled={isPaymentLoading}
                  className="btn-primary w-full flex items-center justify-center gap-2"
                >
                  {isPaymentLoading ? (
                    <><div className="spinner w-5 h-5" /> Loading Payment...</>
                  ) : (
                    <><CreditCard className="w-5 h-5" /> Pay {formatPrice(currentBooking.total_amount)}</>
                  )}
                </button>

                <p className="text-xs text-gray-500 text-center mt-3">
                  Secured by Razorpay • UPI, Cards, Net Banking accepted
                </p>
              </div>
            )}
          </div>

          {/* Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="card p-5 sticky top-24">
              <h3 className="text-lg font-bold text-white mb-4">Booking Summary</h3>
              
              {/* Location */}
              <div className="flex gap-3 mb-4 pb-4 border-b border-dark-700">
                <div className="w-16 h-16 bg-dark-700 rounded-xl overflow-hidden flex-shrink-0">
                  {location.media?.[0]?.file_url ? (
                    <img src={location.media[0].file_url} alt={location.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl">🎬</div>
                  )}
                </div>
                <div>
                  <p className="text-white font-medium text-sm">{location.title}</p>
                  <p className="text-gray-400 text-xs flex items-center gap-1 mt-1">
                    <MapPin className="w-3 h-3" />
                    {location.city}, {location.state}
                  </p>
                </div>
              </div>

              {/* Dates */}
              {startDate && endDate && (
                <div className="space-y-2 mb-4 pb-4 border-b border-dark-700">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Check-in</span>
                    <span className="text-white">{new Date(startDate).toLocaleDateString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Check-out</span>
                    <span className="text-white">{new Date(endDate).toLocaleDateString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Duration</span>
                    <span className="text-white">
                      {Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) + 1} days
                    </span>
                  </div>
                </div>
              )}

              {/* Price Calculation */}
              {priceCalculation && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Base Amount</span>
                    <span className="text-white">{formatPrice(priceCalculation.base_amount)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">GST (18%)</span>
                    <span className="text-white">{formatPrice(priceCalculation.tax_amount)}</span>
                  </div>
                  <div className="border-t border-dark-600 pt-2 flex justify-between">
                    <span className="text-white font-bold">Total</span>
                    <span className="text-primary-400 font-bold">{formatPrice(priceCalculation.total_amount)}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;

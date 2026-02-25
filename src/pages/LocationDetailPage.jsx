import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  MapPin, Star, Users, Maximize2, Calendar, CheckCircle,
  ExternalLink, ChevronLeft, ChevronRight, Play, Image,
  IndianRupee, Clock, ArrowRight, Share2, Heart
} from 'lucide-react';
import { fetchLocationDetail } from '../store/slices/locationSlice';
import api from '../services/api';
import toast from 'react-hot-toast';

const LocationDetailPage = () => {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentLocation: location, isLoading } = useSelector(state => state.locations);
  const { isAuthenticated } = useSelector(state => state.auth);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    dispatch(fetchLocationDetail(slug));
    fetchReviews();
  }, [slug, dispatch]);

  const fetchReviews = async () => {
    try {
      const response = await api.get(`/reviews/${slug}/`);
      setReviews(response.data.results || response.data);
    } catch (error) {
      console.error('Failed to fetch reviews');
    }
  };

  const formatPrice = (price) => {
    if (!price) return null;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const handleBookNow = () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to book this location');
      navigate('/login', { state: { from: { pathname: `/book/${slug}` } } });
      return;
    }
    navigate(`/book/${slug}`);
  };

  if (isLoading) {
    return (
      <div className="pt-20 min-h-screen">
        <div className="page-container py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-96 bg-dark-700 rounded-2xl" />
            <div className="grid grid-cols-3 gap-4">
              <div className="h-24 bg-dark-700 rounded-xl" />
              <div className="h-24 bg-dark-700 rounded-xl" />
              <div className="h-24 bg-dark-700 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!location) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🎬</div>
          <h2 className="text-2xl font-bold text-white mb-2">Location Not Found</h2>
          <Link to="/locations" className="btn-primary mt-4 inline-block">Browse Locations</Link>
        </div>
      </div>
    );
  }

  const photos = location.media?.filter(m => m.media_type === 'photo') || [];
  const videos = location.media?.filter(m => m.media_type === 'video') || [];
  const allMedia = [...photos, ...videos];

  return (
    <div className="pt-20 min-h-screen">
      {/* Media Gallery */}
      <div className="relative h-[60vh] bg-dark-900 overflow-hidden">
        {allMedia.length > 0 ? (
          <>
            <img
              src={allMedia[currentMediaIndex]?.file_url || allMedia[currentMediaIndex]?.file}
              alt={location.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-dark-950/80 via-transparent to-transparent" />
            
            {/* Navigation */}
            {allMedia.length > 1 && (
              <>
                <button
                  onClick={() => setCurrentMediaIndex(i => (i - 1 + allMedia.length) % allMedia.length)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-dark-900/80 rounded-full flex items-center justify-center text-white hover:bg-dark-800 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setCurrentMediaIndex(i => (i + 1) % allMedia.length)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-dark-900/80 rounded-full flex items-center justify-center text-white hover:bg-dark-800 transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                
                {/* Dots */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                  {allMedia.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentMediaIndex(i)}
                      className={`w-2 h-2 rounded-full transition-colors ${i === currentMediaIndex ? 'bg-primary-500' : 'bg-white/40'}`}
                    />
                  ))}
                </div>
              </>
            )}

            {/* Media count */}
            <div className="absolute top-4 right-4 flex gap-2">
              {photos.length > 0 && (
                <div className="flex items-center gap-1 bg-dark-900/80 rounded-lg px-3 py-1.5 text-white text-sm">
                  <Image className="w-4 h-4" />
                  <span>{photos.length}</span>
                </div>
              )}
              {videos.length > 0 && (
                <div className="flex items-center gap-1 bg-dark-900/80 rounded-lg px-3 py-1.5 text-white text-sm">
                  <Play className="w-4 h-4" />
                  <span>{videos.length}</span>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-dark-800 to-dark-900">
            <div className="text-8xl">🎬</div>
          </div>
        )}
      </div>

      <div className="page-container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Title & Basic Info */}
            <div className="mb-6">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  {location.location_type && (
                    <span className="badge-primary text-xs mb-2 inline-block">{location.location_type.name}</span>
                  )}
                  <h1 className="text-3xl font-bold text-white font-display">{location.title}</h1>
                </div>
                <div className="flex gap-2">
                  <button className="p-2 bg-dark-700 hover:bg-dark-600 rounded-xl text-gray-400 hover:text-white transition-colors">
                    <Share2 className="w-5 h-5" />
                  </button>
                  <button className="p-2 bg-dark-700 hover:bg-dark-600 rounded-xl text-gray-400 hover:text-red-400 transition-colors">
                    <Heart className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-primary-400" />
                  <span>{location.address}, {location.city}, {location.state}</span>
                </div>
                {location.average_rating > 0 && (
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                    <span className="text-white font-semibold">{parseFloat(location.average_rating).toFixed(1)}</span>
                    <span>({location.total_reviews} reviews)</span>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {location.max_capacity && (
                <div className="card p-4 text-center">
                  <Users className="w-6 h-6 text-primary-400 mx-auto mb-2" />
                  <div className="text-white font-bold">{location.max_capacity}</div>
                  <div className="text-gray-400 text-xs">Max Capacity</div>
                </div>
              )}
              {location.area_sqft && (
                <div className="card p-4 text-center">
                  <Maximize2 className="w-6 h-6 text-primary-400 mx-auto mb-2" />
                  <div className="text-white font-bold">{location.area_sqft}</div>
                  <div className="text-gray-400 text-xs">Sq. Feet</div>
                </div>
              )}
              {location.minimum_booking_days && (
                <div className="card p-4 text-center">
                  <Calendar className="w-6 h-6 text-primary-400 mx-auto mb-2" />
                  <div className="text-white font-bold">{location.minimum_booking_days}</div>
                  <div className="text-gray-400 text-xs">Min. Days</div>
                </div>
              )}
              <div className="card p-4 text-center">
                <CheckCircle className="w-6 h-6 text-green-400 mx-auto mb-2" />
                <div className="text-white font-bold capitalize">{location.status}</div>
                <div className="text-gray-400 text-xs">Status</div>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-dark-800 rounded-xl p-1 mb-6">
              {['overview', 'amenities', 'reviews'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium capitalize transition-colors ${
                    activeTab === tab
                      ? 'bg-primary-500 text-white'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {tab} {tab === 'reviews' && reviews.length > 0 && `(${reviews.length})`}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-white mb-3">About This Location</h3>
                  <p className="text-gray-400 leading-relaxed">{location.description}</p>
                </div>

                {location.google_maps_url && (
                  <div>
                    <h3 className="text-lg font-bold text-white mb-3">Location on Map</h3>
                    <a
                      href={location.google_maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-primary-400 hover:text-primary-300 transition-colors"
                    >
                      <MapPin className="w-4 h-4" />
                      View on Google Maps
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'amenities' && (
              <div>
                <h3 className="text-lg font-bold text-white mb-4">Amenities & Features</h3>
                {location.amenities?.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {location.amenities.map(amenity => (
                      <div key={amenity.id} className="flex items-center gap-2 bg-dark-800 rounded-xl p-3">
                        <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                        <span className="text-gray-300 text-sm">{amenity.name}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400">No amenities listed</p>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div>
                <h3 className="text-lg font-bold text-white mb-4">
                  Reviews {reviews.length > 0 && `(${reviews.length})`}
                </h3>
                {reviews.length > 0 ? (
                  <div className="space-y-4">
                    {reviews.map(review => (
                      <div key={review.id} className="card p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="text-white font-medium">{review.user_name}</p>
                            <div className="flex gap-1 mt-1">
                              {[1, 2, 3, 4, 5].map(star => (
                                <Star
                                  key={star}
                                  className={`w-4 h-4 ${star <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-dark-600'}`}
                                />
                              ))}
                            </div>
                          </div>
                          <span className="text-gray-500 text-xs">
                            {new Date(review.created_at).toLocaleDateString('en-IN')}
                          </span>
                        </div>
                        {review.title && <p className="text-white font-medium text-sm mb-1">{review.title}</p>}
                        <p className="text-gray-400 text-sm">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Star className="w-12 h-12 text-dark-600 mx-auto mb-3" />
                    <p className="text-gray-400">No reviews yet. Be the first to review!</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-24">
              <h3 className="text-xl font-bold text-white mb-4">Book This Location</h3>

              {/* Pricing */}
              <div className="space-y-3 mb-6">
                {location.price_per_hour && (
                  <div className="flex items-center justify-between py-2 border-b border-dark-700">
                    <div className="flex items-center gap-2 text-gray-400">
                      <Clock className="w-4 h-4" />
                      <span>Per Hour</span>
                    </div>
                    <span className="text-white font-bold">{formatPrice(location.price_per_hour)}</span>
                  </div>
                )}
                {location.price_per_day && (
                  <div className="flex items-center justify-between py-2 border-b border-dark-700">
                    <div className="flex items-center gap-2 text-gray-400">
                      <Calendar className="w-4 h-4" />
                      <span>Per Day</span>
                    </div>
                    <span className="text-white font-bold">{formatPrice(location.price_per_day)}</span>
                  </div>
                )}
                {location.price_per_week && (
                  <div className="flex items-center justify-between py-2 border-b border-dark-700">
                    <div className="flex items-center gap-2 text-gray-400">
                      <Calendar className="w-4 h-4" />
                      <span>Per Week</span>
                    </div>
                    <span className="text-white font-bold">{formatPrice(location.price_per_week)}</span>
                  </div>
                )}
                {location.price_per_month && (
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-2 text-gray-400">
                      <Calendar className="w-4 h-4" />
                      <span>Per Month</span>
                    </div>
                    <span className="text-white font-bold">{formatPrice(location.price_per_month)}</span>
                  </div>
                )}
              </div>

              <p className="text-xs text-gray-500 mb-4">* All prices include 18% GST</p>

              <button
                onClick={handleBookNow}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                Book Now
                <ArrowRight className="w-4 h-4" />
              </button>

              {location.minimum_booking_days > 1 && (
                <p className="text-xs text-gray-500 text-center mt-3">
                  Minimum booking: {location.minimum_booking_days} days
                </p>
              )}

              {/* Blocked Dates Preview */}
              {location.blocked_dates?.length > 0 && (
                <div className="mt-4 p-3 bg-dark-700 rounded-xl">
                  <p className="text-xs text-gray-400 font-medium mb-2">Unavailable Dates:</p>
                  {location.blocked_dates.slice(0, 3).map((date, i) => (
                    <p key={i} className="text-xs text-red-400">
                      {new Date(date.start).toLocaleDateString('en-IN')} - {new Date(date.end).toLocaleDateString('en-IN')}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationDetailPage;

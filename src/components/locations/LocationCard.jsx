import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Star, Users, Maximize2, IndianRupee } from 'lucide-react';

const LocationCard = ({ location }) => {
  const {
    slug, title, short_description, city, state,
    location_type, price_per_day, price_per_week, price_per_month,
    average_rating, total_reviews, thumbnail, is_featured,
    max_capacity, area_sqft, status
  } = location;

  const formatPrice = (price) => {
    if (!price) return null;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const displayPrice = price_per_day || price_per_week || price_per_month;
  const priceLabel = price_per_day ? '/day' : price_per_week ? '/week' : '/month';

  return (
    <Link to={`/locations/${slug}`} className="group block">
      <div className="card overflow-hidden hover:-translate-y-2 transition-all duration-300">
        {/* Image */}
        <div className="relative h-52 overflow-hidden bg-dark-700">
          {thumbnail ? (
            <img
              src={thumbnail}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-dark-700 to-dark-800">
              <div className="text-dark-500 text-6xl">🎬</div>
            </div>
          )}
          
          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-dark-900/80 via-transparent to-transparent" />
          
          {/* Badges */}
          <div className="absolute top-3 left-3 flex gap-2">
            {is_featured && (
              <span className="badge-primary text-xs">Featured</span>
            )}
            {location_type && (
              <span className="badge bg-dark-800/80 text-gray-300 border border-dark-600 text-xs">
                {location_type.name}
              </span>
            )}
          </div>

          {/* Rating */}
          {average_rating > 0 && (
            <div className="absolute top-3 right-3 flex items-center gap-1 bg-dark-900/80 backdrop-blur-sm rounded-lg px-2 py-1">
              <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
              <span className="text-white text-xs font-semibold">{parseFloat(average_rating).toFixed(1)}</span>
            </div>
          )}

          {/* Location */}
          <div className="absolute bottom-3 left-3 flex items-center gap-1">
            <MapPin className="w-3 h-3 text-primary-400" />
            <span className="text-white text-xs font-medium">{city}, {state}</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="text-white font-semibold text-lg mb-1 group-hover:text-primary-400 transition-colors line-clamp-1">
            {title}
          </h3>
          
          {short_description && (
            <p className="text-gray-400 text-sm mb-3 line-clamp-2">{short_description}</p>
          )}

          {/* Specs */}
          <div className="flex items-center gap-4 mb-4 text-xs text-gray-500">
            {max_capacity && (
              <div className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                <span>Up to {max_capacity}</span>
              </div>
            )}
            {area_sqft && (
              <div className="flex items-center gap-1">
                <Maximize2 className="w-3 h-3" />
                <span>{area_sqft} sq.ft</span>
              </div>
            )}
            {total_reviews > 0 && (
              <div className="flex items-center gap-1">
                <Star className="w-3 h-3 text-yellow-400" />
                <span>{total_reviews} reviews</span>
              </div>
            )}
          </div>

          {/* Price */}
          <div className="flex items-center justify-between">
            {displayPrice ? (
              <div className="flex items-baseline gap-1">
                <span className="text-primary-400 font-bold text-lg">
                  {formatPrice(displayPrice)}
                </span>
                <span className="text-gray-500 text-xs">{priceLabel}</span>
              </div>
            ) : (
              <span className="text-gray-500 text-sm">Contact for pricing</span>
            )}
            
            <span className="text-primary-400 text-sm font-medium group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
              View Details →
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default LocationCard;

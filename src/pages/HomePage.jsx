import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  Search, MapPin, Star, ArrowRight, Film, Camera, 
  Building, Trees, Waves, Factory, CheckCircle, 
  Shield, Clock, CreditCard, Users
} from 'lucide-react';
import { fetchLocations, fetchLocationTypes } from '../store/slices/locationSlice';
import LocationCard from '../components/locations/LocationCard';

const HomePage = () => {
  const dispatch = useDispatch();
  const { list: locations, types, isLoading } = useSelector(state => state.locations);

  useEffect(() => {
    dispatch(fetchLocations({ ordering: '-is_featured,-created_at', page_size: 6 }));
    dispatch(fetchLocationTypes());
  }, [dispatch]);

  const locationTypeIcons = {
    'outdoor': Trees,
    'indoor': Building,
    'beach': Waves,
    'industrial': Factory,
    'heritage': Building,
    'studio': Camera,
  };

  const features = [
    {
      icon: Shield,
      title: 'Verified Locations',
      description: 'Every location is personally verified by our team for quality and accuracy.',
    },
    {
      icon: CreditCard,
      title: 'Secure Payments',
      description: 'Pay safely with Razorpay. All transactions in Indian Rupees with GST included.',
    },
    {
      icon: Clock,
      title: 'Flexible Booking',
      description: 'Book by hour, day, week, or month. Flexible pricing to suit your production needs.',
    },
    {
      icon: Users,
      title: '24/7 Support',
      description: 'Our dedicated team is always available to help with your location needs.',
    },
  ];

  return (
    <div className="pt-16">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-dark-950 via-dark-900 to-dark-800" />
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary-700/10 rounded-full blur-3xl" />
          {/* Film strip decoration */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-primary-500 via-primary-600 to-primary-500" />
        </div>

        <div className="relative page-container text-center py-20">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-primary-500/10 border border-primary-500/30 rounded-full px-4 py-2 mb-8 animate-fade-in">
            <Film className="w-4 h-4 text-primary-400" />
            <span className="text-primary-400 text-sm font-medium">India's #1 Cinema Location Platform</span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-7xl font-bold font-display mb-6 animate-slide-up">
            <span className="text-white">Find Your Perfect</span>
            <br />
            <span className="gradient-text">Shooting Location</span>
          </h1>

          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10 animate-fade-in">
            Discover and book unique locations across India for your film, TV, commercial, or photography production. 
            All in Indian Rupees.
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-12 animate-slide-up">
            <div className="flex gap-3 bg-dark-800 border border-dark-600 rounded-2xl p-2 shadow-xl">
              <div className="flex-1 flex items-center gap-3 px-3">
                <Search className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search by location, city, or type..."
                  className="flex-1 bg-transparent text-white placeholder-gray-500 outline-none text-sm"
                />
              </div>
              <div className="flex items-center gap-2 px-3 border-l border-dark-600">
                <MapPin className="w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="City"
                  className="w-24 bg-transparent text-white placeholder-gray-500 outline-none text-sm"
                />
              </div>
              <Link to="/locations" className="btn-primary text-sm py-2 px-5 whitespace-nowrap">
                Search
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap justify-center gap-8 animate-fade-in">
            {[
              { value: '500+', label: 'Locations' },
              { value: '50+', label: 'Cities' },
              { value: '1000+', label: 'Productions' },
              { value: '4.9★', label: 'Rating' },
            ].map(stat => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-bold gradient-text">{stat.value}</div>
                <div className="text-gray-400 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-gray-600 rounded-full flex items-start justify-center p-1">
            <div className="w-1.5 h-3 bg-primary-500 rounded-full animate-bounce" />
          </div>
        </div>
      </section>

      {/* Location Types */}
      <section className="py-20 page-container">
        <div className="text-center mb-12">
          <h2 className="section-title">Browse by Type</h2>
          <p className="section-subtitle">Find the perfect setting for your production</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {(types.length > 0 ? types : [
            { id: 1, name: 'Outdoor', icon: 'trees' },
            { id: 2, name: 'Indoor Studio', icon: 'building' },
            { id: 3, name: 'Beach', icon: 'waves' },
            { id: 4, name: 'Industrial', icon: 'factory' },
            { id: 5, name: 'Heritage', icon: 'building' },
            { id: 6, name: 'Rooftop', icon: 'camera' },
          ]).map(type => {
            const Icon = locationTypeIcons[type.name?.toLowerCase()] || Building;
            return (
              <Link
                key={type.id}
                to={`/locations?location_type=${type.id}`}
                className="card p-6 text-center hover:border-primary-500/50 hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className="w-12 h-12 bg-primary-500/10 group-hover:bg-primary-500/20 rounded-xl flex items-center justify-center mx-auto mb-3 transition-colors">
                  <Icon className="w-6 h-6 text-primary-400" />
                </div>
                <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">
                  {type.name}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Locations */}
      <section className="py-20 bg-dark-900/50">
        <div className="page-container">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="section-title">Featured Locations</h2>
              <p className="section-subtitle">Handpicked premium locations for your production</p>
            </div>
            <Link to="/locations" className="btn-outline text-sm hidden md:flex items-center gap-2">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="card h-80 animate-pulse">
                  <div className="h-48 bg-dark-700 rounded-t-2xl" />
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-dark-700 rounded w-3/4" />
                    <div className="h-3 bg-dark-700 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {locations.slice(0, 6).map(location => (
                <LocationCard key={location.id} location={location} />
              ))}
            </div>
          )}

          <div className="text-center mt-10 md:hidden">
            <Link to="/locations" className="btn-outline inline-flex items-center gap-2">
              View All Locations <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 page-container">
        <div className="text-center mb-16">
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">Book your perfect location in 3 simple steps</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              step: '01',
              icon: Search,
              title: 'Browse & Discover',
              description: 'Search through hundreds of verified locations across India. Filter by type, city, price, and amenities.',
            },
            {
              step: '02',
              icon: Camera,
              title: 'Book & Pay',
              description: 'Select your dates, choose pricing plan (hourly/daily/weekly/monthly), and pay securely via Razorpay.',
            },
            {
              step: '03',
              icon: Film,
              title: 'Shoot & Create',
              description: 'Arrive at your confirmed location and bring your creative vision to life. Our team is always available.',
            },
          ].map((item, i) => (
            <div key={i} className="relative text-center group">
              <div className="card p-8 hover:-translate-y-2 transition-all duration-300">
                <div className="text-6xl font-bold text-primary-500/10 font-display mb-4">{item.step}</div>
                <div className="w-16 h-16 bg-primary-500/10 group-hover:bg-primary-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-colors">
                  <item.icon className="w-8 h-8 text-primary-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{item.title}</h3>
                <p className="text-gray-400 leading-relaxed">{item.description}</p>
              </div>
              {i < 2 && (
                <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2 z-10">
                  <ArrowRight className="w-8 h-8 text-primary-500/30" />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-dark-900/50">
        <div className="page-container">
          <div className="text-center mb-16">
            <h2 className="section-title">Why Choose CINELOC?</h2>
            <p className="section-subtitle">Everything you need for a seamless production experience</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, i) => (
              <div key={i} className="card p-6 hover:-translate-y-1 transition-all duration-300 group">
                <div className="w-12 h-12 bg-primary-500/10 group-hover:bg-primary-500/20 rounded-xl flex items-center justify-center mb-4 transition-colors">
                  <feature.icon className="w-6 h-6 text-primary-400" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 page-container">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-600 to-primary-800 p-12 text-center">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-white rounded-full translate-x-1/2 translate-y-1/2" />
          </div>
          <div className="relative">
            <h2 className="text-4xl font-bold text-white font-display mb-4">
              Ready to Find Your Location?
            </h2>
            <p className="text-primary-100 text-lg mb-8 max-w-xl mx-auto">
              Join thousands of filmmakers who trust CINELOC for their production needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/locations" className="bg-white text-primary-600 hover:bg-primary-50 font-semibold py-3 px-8 rounded-xl transition-colors">
                Browse Locations
              </Link>
              <Link to="/register" className="border-2 border-white text-white hover:bg-white/10 font-semibold py-3 px-8 rounded-xl transition-colors">
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;

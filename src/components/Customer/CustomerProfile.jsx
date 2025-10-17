import React, { useContext, useState, useEffect } from 'react';
import { X, Save, MapPin } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { PAGES } from '../utils/constants';
import './CustomerStyles.css';

export const CustomerProfile = () => {
  const { currentUser, setCurrentUser, setCurrentPage, customers, setCustomers } = useContext(AppContext);
  const [location, setLocation] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    city: '',
    currentLocation: ''
  });

  useEffect(() => {
    if (currentUser) {
      setFormData({
        name: currentUser.name || '',
        email: currentUser.email || '',
        address: currentUser.address || '',
        city: currentUser.city || '',
        currentLocation: currentUser.currentLocation || ''
      });
    }
  }, [currentUser]);

  const handleGetCurrentLocation = () => {
    setIsLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ latitude, longitude });
          setFormData({
            ...formData,
            currentLocation: `${latitude}, ${longitude}`
          });
          setIsLoading(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('Unable to retrieve your location. Please check your browser permissions.');
          setIsLoading(false);
        }
      );
    } else {
      alert('Geolocation is not supported by this browser.');
      setIsLoading(false);
    }
  };

  const handleSave = () => {
    // Update the current user
    const updatedUser = {
      ...currentUser,
      name: formData.name,
      email: formData.email,
      address: formData.address,
      city: formData.city,
      currentLocation: formData.currentLocation
    };

    // Update the current user in context
    setCurrentUser(updatedUser);

    // Update the user in the customers array
    const updatedCustomers = customers.map(customer => 
      customer.id === currentUser.id ? updatedUser : customer
    );
    setCustomers(updatedCustomers);

    alert('Profile updated successfully!');
    setCurrentPage(PAGES.CUSTOMER_DASHBOARD);
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-xl shadow-xl max-w-md w-full">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error: User Not Found</h2>
          <p className="text-gray-700 mb-6">Unable to load customer data. Please try logging in again.</p>
          <button 
            onClick={() => {
              setCurrentPage(PAGES.LOGIN);
              setUserType(null);
            }}
            className="w-full bg-cyan-500 text-white py-3 rounded-lg font-semibold hover:bg-cyan-600"
          >
            Return to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 customer-dashboard-container">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-cyan-600">Edit Profile</h2>
          <button
            onClick={() => setCurrentPage(PAGES.CUSTOMER_DASHBOARD)}
            className="text-gray-600 hover:text-gray-800"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 profile-form">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold mb-2">Full Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-cyan-500 focus:outline-none"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-cyan-500 focus:outline-none"
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Address</label>
              <textarea
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-cyan-500 focus:outline-none"
                rows="3"
                placeholder="Enter your address"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">City</label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-cyan-500 focus:outline-none"
                placeholder="Enter your city"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Current Location</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={formData.currentLocation}
                  onChange={(e) => setFormData({ ...formData, currentLocation: e.target.value })}
                  className="flex-1 border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-cyan-500 focus:outline-none"
                  placeholder="Latitude, Longitude"
                  readOnly
                />
                <button
                  onClick={handleGetCurrentLocation}
                  className="bg-cyan-500 text-white px-4 py-3 rounded-xl font-semibold hover:bg-cyan-600 flex items-center gap-2"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="animate-pulse">Loading...</span>
                  ) : (
                    <>
                      <MapPin className="w-5 h-5" />
                      Get Location
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-1">This helps our delivery team locate you easily</p>
            </div>

            <div className="pt-4">
              <button
                onClick={handleSave}
                className="w-full bg-cyan-500 text-white py-4 rounded-xl font-bold text-lg hover:bg-cyan-600 transition-all flex items-center justify-center gap-2"
              >
                <Save className="w-5 h-5" />
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
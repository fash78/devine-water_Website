import React, { useContext, useState, useEffect } from 'react';
import { Phone, Calendar, Clock, MessageCircle, CheckCircle, Edit, Save, MapPin } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { checkRenewalStatus, calculateMonthlyBill } from '../utils/calculations';
import { PAGES } from '../utils/constants';
import { NavBar } from '../Common/NavBar';

export const CustomerDetail = ({ customer }) => {
  const { recordPayment, addDelivery, setCurrentPage, customers, setCustomers } = useContext(AppContext);
  const [deliveryQty, setDeliveryQty] = useState(1);
  const [isEditing, setIsEditing] = useState(false);
  const [location, setLocation] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [editedCustomer, setEditedCustomer] = useState(null);

  useEffect(() => {
    if (customer) {
      setEditedCustomer({
        ...customer,
        currentLocation: customer.currentLocation || ''
      });
    }
  }, [customer]);

  const handleSendReminder = (customer) => {
    const message = `Dear ${customer.name}, your payment of Rs. ${calculateMonthlyBill(customer)} is due. Renewal: ${customer.renewalDate}. Thank you! - Devine Water`;
    const whatsappUrl = `https://wa.me/${customer.phone.replace(/[-\s]/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleGetCurrentLocation = () => {
    setIsLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ latitude, longitude });
          setEditedCustomer({
            ...editedCustomer,
            currentLocation: `${latitude}, ${longitude}`
          });
          setIsLoading(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('Unable to retrieve location. Please check browser permissions.');
          setIsLoading(false);
        }
      );
    } else {
      alert('Geolocation is not supported by this browser.');
      setIsLoading(false);
    }
  };

  const handleSaveChanges = () => {
    // Update the customer in the customers array
    const updatedCustomers = customers.map(c => 
      c.id === editedCustomer.id ? editedCustomer : c
    );
    setCustomers(updatedCustomers);
    setIsEditing(false);
    alert('Customer details updated successfully!');
  };

  if (!customer) return null;
  
  if (!editedCustomer) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar isAdmin={true} />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <button
          onClick={() => setCurrentPage(PAGES.ADMIN_CUSTOMERS)}
          className="text-cyan-600 font-semibold mb-6"
        >
          Back
        </button>

        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
          <div className="flex justify-between mb-6">
          <div>
            {isEditing ? (
              <div className="space-y-2">
                <input
                  type="text"
                  value={editedCustomer.name}
                  onChange={(e) => setEditedCustomer({ ...editedCustomer, name: e.target.value })}
                  className="text-2xl font-bold border-2 rounded-lg px-2 py-1 w-full"
                />
                <input
                  type="email"
                  value={editedCustomer.email}
                  onChange={(e) => setEditedCustomer({ ...editedCustomer, email: e.target.value })}
                  className="text-gray-600 border-2 rounded-lg px-2 py-1 w-full"
                  placeholder="Email"
                />
              </div>
            ) : (
              <div>
                <h2 className="text-4xl font-bold text-cyan-600">{customer.name}</h2>
                <p className="text-gray-600">{customer.email}</p>
              </div>
            )}
          </div>
          <div className="flex items-start gap-2">
            <span className={`px-6 py-3 rounded-full font-bold ${customer.isPaid && !checkRenewalStatus(customer) ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {customer.isPaid && !checkRenewalStatus(customer) ? 'Paid' : 'Unpaid'}
            </span>
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="bg-cyan-500 text-white p-3 rounded-full hover:bg-cyan-600"
                title="Edit Customer"
              >
                <Edit className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={handleSaveChanges}
                className="bg-green-500 text-white p-3 rounded-full hover:bg-green-600"
                title="Save Changes"
              >
                <Save className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

          <div className="grid md:grid-cols-3 gap-6 mb-6">
            <div className="bg-cyan-50 p-6 rounded-xl">
              <Phone className="w-6 h-6 text-cyan-600 mb-2" />
              <p className="text-sm text-gray-600">Phone</p>
              <p className="font-semibold">{customer.phone}</p>
              <p className="text-xs text-gray-500 mt-1">(Phone number cannot be changed)</p>
            </div>
            <div className="bg-purple-50 p-6 rounded-xl">
              <Calendar className="w-6 h-6 text-purple-600 mb-2" />
              <p className="text-sm text-gray-600">Join Date</p>
              <p className="font-semibold">{customer.joinDate}</p>
            </div>
            <div className="bg-orange-50 p-6 rounded-xl">
              <Clock className="w-6 h-6 text-orange-600 mb-2" />
              <p className="text-sm text-gray-600">Renewal</p>
              <p className="font-semibold">{customer.renewalDate}</p>
            </div>
          </div>
          
          {isEditing && (
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div className="bg-white border-2 border-cyan-100 p-6 rounded-xl">
                <label className="block text-sm font-semibold mb-2">Address</label>
                <textarea
                  value={editedCustomer.address}
                  onChange={(e) => setEditedCustomer({ ...editedCustomer, address: e.target.value })}
                  className="w-full border-2 rounded-lg px-3 py-2"
                  rows="3"
                />
              </div>
              <div className="bg-white border-2 border-cyan-100 p-6 rounded-xl">
                <label className="block text-sm font-semibold mb-2">City</label>
                <input
                  type="text"
                  value={editedCustomer.city}
                  onChange={(e) => setEditedCustomer({ ...editedCustomer, city: e.target.value })}
                  className="w-full border-2 rounded-lg px-3 py-2 mb-4"
                />
                
                <label className="block text-sm font-semibold mb-2">Current Location</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editedCustomer.currentLocation}
                    className="flex-1 border-2 rounded-lg px-3 py-2"
                    placeholder="Latitude, Longitude"
                    readOnly
                  />
                  <button
                    onClick={handleGetCurrentLocation}
                    className="bg-cyan-500 text-white px-3 py-2 rounded-lg flex items-center gap-1"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <span className="animate-pulse">Loading...</span>
                    ) : (
                      <>
                        <MapPin className="w-4 h-4" />
                        Get
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-3 gap-6 mb-6">
            <div className="bg-blue-500 text-white p-8 rounded-2xl text-center">
              <p className="text-5xl font-bold">{customer.totalBottles}</p>
              <p className="text-sm opacity-90">Total Bottles</p>
            </div>
            <div className="bg-purple-500 text-white p-8 rounded-2xl text-center">
              <p className="text-5xl font-bold">{customer.monthlyConsumption}</p>
              <p className="text-sm opacity-90">This Month</p>
            </div>
            <div className="bg-green-500 text-white p-8 rounded-2xl text-center">
              <p className="text-5xl font-bold">Rs. {calculateMonthlyBill(customer)}</p>
              <p className="text-sm opacity-90">Current Bill</p>
            </div>
          </div>

          <div className="flex gap-4 mb-8">
            <button
              onClick={() => handleSendReminder(customer)}
              className="flex-1 bg-orange-500 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-6 h-6" />
              Send Reminder
            </button>
            <button
              onClick={() => {
                recordPayment(customer.id, calculateMonthlyBill(customer));
                alert('Payment recorded successfully!');
              }}
              className="flex-1 bg-green-500 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2"
            >
              <CheckCircle className="w-6 h-6" />
              Record Payment
            </button>
          </div>

          <div className="bg-cyan-50 p-6 rounded-xl mb-6">
            <h3 className="font-bold text-xl mb-4">Record Delivery</h3>
            <div className="flex gap-4">
              <input
                type="number"
                min="1"
                value={deliveryQty}
                onChange={(e) => setDeliveryQty(parseInt(e.target.value) || 1)}
                className="flex-1 border-2 rounded-xl px-4 py-3"
              />
              <button
                onClick={() => {
                  addDelivery(customer.id, deliveryQty);
                  setDeliveryQty(1);
                  alert('Delivery recorded successfully!');
                }}
                className="bg-cyan-600 text-white px-8 py-3 rounded-xl font-semibold"
              >
                Add
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <h3 className="text-2xl font-bold mb-4">Delivery History</h3>
          {(!customer.deliveries || customer.deliveries.length === 0) ? (
            <p className="text-gray-500">No deliveries</p>
          ) : (
            <div className="space-y-3">
              {customer.deliveries.map(delivery => (
                <div key={delivery.id} className="flex justify-between border-b pb-3">
                  <div>
                    <p className="font-semibold">{delivery.quantity} bottles ({delivery.liters}L)</p>
                    <p className="text-sm text-gray-600">{delivery.date}</p>
                  </div>
                  <span className="text-green-600 font-bold">Rs. {delivery.quantity * 45}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h3 className="text-2xl font-bold mb-4">Payment History</h3>
          {(!customer.payments || customer.payments.length === 0) ? (
            <p className="text-gray-500">No payments</p>
          ) : (
            <div className="space-y-3">
              {customer.payments.map(payment => (
                <div key={payment.id} className="flex justify-between border-b pb-3">
                  <div>
                    <p className="font-semibold">Rs. {payment.amount}</p>
                    <p className="text-sm text-gray-600">{payment.date}</p>
                  </div>
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
import React, { useContext, useState } from 'react';
import { Package, Calendar, DollarSign, ShoppingCart, MessageCircle, X, User } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { checkRenewalStatus, calculateMonthlyBill } from '../utils/calculations';
import { NavBar } from '../Common/NavBar';
import { OrderPopup } from './OrderPopup';
import { PAGES } from '../utils/constants';
import './CustomerStyles.css';

export const CustomerDashboard = () => {
  const { currentUser, orders, placeOrder, setCurrentPage, setUserType } = useContext(AppContext);
  console.log('CustomerDashboard rendered with currentUser:', currentUser);
  const [showOrderPopup, setShowOrderPopup] = useState(false);
  const [orderQuantity, setOrderQuantity] = useState(1);

  if (!currentUser) {
    console.log('No current user found in CustomerDashboard');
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

  const userOrders = orders.filter(o => o.customerId === currentUser.id);
  const userDeliveries = currentUser.deliveries || [];
  const isPaymentDue = !currentUser.isPaid || checkRenewalStatus(currentUser);

  const handlePlaceOrder = () => {
    if (orderQuantity < 1) {
      alert('Please enter valid quantity');
      return;
    }
    placeOrder(currentUser.id, orderQuantity);
    setShowOrderPopup(false);
    setOrderQuantity(1);
    alert('Order placed successfully!');
  };

  const contactWhatsApp = () => {
    const message = `Hello Devine Water! I need assistance. Customer: ${currentUser.name}`;
    const whatsappUrl = `https://wa.me/923010209897?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="min-h-screen bg-gray-50 customer-dashboard-container">
      <NavBar isAdmin={false} />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 text-white rounded-2xl shadow-2xl p-10 mb-8">
          <h2 className="text-4xl font-bold mb-2">Welcome, {currentUser.name}!</h2>
          <p className="text-xl">{currentUser.address}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8 dashboard-grid">
          <div className="bg-cyan-500 text-white rounded-2xl shadow-xl p-8 dashboard-card">
            <Package className="w-12 h-12 mb-3" />
            <p className="text-sm opacity-90">Total Bottles</p>
            <p className="text-5xl font-bold">{currentUser.totalBottles || 0}</p>
          </div>

          <div className="bg-purple-500 text-white rounded-2xl shadow-xl p-8 dashboard-card">
            <Calendar className="w-12 h-12 mb-3" />
            <p className="text-sm opacity-90">This Month</p>
            <p className="text-5xl font-bold">{currentUser.monthlyConsumption || 0}</p>
          </div>

          <div className="bg-green-500 text-white rounded-2xl shadow-xl p-8 dashboard-card">
            <DollarSign className="w-12 h-12 mb-3" />
            <p className="text-sm opacity-90">Current Bill</p>
            <p className="text-5xl font-bold">Rs. {calculateMonthlyBill(currentUser)}</p>
          </div>
        </div>

        {isPaymentDue && (
          <div className="bg-red-500 text-white rounded-2xl shadow-xl p-6 mb-8">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-2xl font-bold">Payment Due!</p>
                <p className="text-lg">Rs. {calculateMonthlyBill(currentUser)} - Due: {currentUser.renewalDate}</p>
              </div>
              <button
                onClick={contactWhatsApp}
                className="bg-white text-red-600 px-6 py-3 rounded-xl font-bold hover:bg-gray-100"
              >
                Contact Admin
              </button>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <button
            onClick={() => setShowOrderPopup(true)}
            className="bg-cyan-500 text-white p-10 rounded-2xl shadow-xl flex items-center justify-center gap-4 hover:bg-cyan-600 transition-all action-button"
          >
            <ShoppingCart className="w-12 h-12" />
            <span className="text-3xl font-bold">Place Order</span>
          </button>

          <button
            onClick={contactWhatsApp}
            className="bg-green-500 text-white p-10 rounded-2xl shadow-xl flex items-center justify-center gap-4 hover:bg-green-600 transition-all action-button"
          >
            <MessageCircle className="w-12 h-12" />
            <span className="text-3xl font-bold">Contact Us</span>
          </button>
          
          <button
            onClick={() => setCurrentPage(PAGES.CUSTOMER_PROFILE)}
            className="bg-purple-500 text-white p-10 rounded-2xl shadow-xl flex items-center justify-center gap-4 hover:bg-purple-600 transition-all action-button"
          >
            <User className="w-12 h-12" />
            <span className="text-3xl font-bold">Edit Profile</span>
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <h3 className="text-2xl font-bold mb-4">My Orders</h3>
          {userOrders.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No orders yet</p>
          ) : (
            <div className="space-y-3 custom-scrollbar" style={{maxHeight: '300px', overflowY: 'auto'}}>
              {userOrders.map(order => (
                <div key={order.id} className={`p-5 rounded-xl border-l-4 ${order.status === 'pending' ? 'bg-yellow-50 border-yellow-500' : 'bg-green-50 border-green-500'} list-item`}>
                  <div className="flex justify-between">
                    <div>
                      <p className="font-semibold">{order.quantity} bottles</p>
                      <p className="text-sm text-gray-600">{order.date}</p>
                    </div>
                    <span className={`px-4 py-2 rounded-full text-sm font-bold ${order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                      {order.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h3 className="text-2xl font-bold mb-4">Delivery History</h3>
          {userDeliveries.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No deliveries yet</p>
          ) : (
            <div className="space-y-3 custom-scrollbar" style={{maxHeight: '300px', overflowY: 'auto'}}>
              {userDeliveries.map(delivery => (
                <div key={delivery.id} className="flex justify-between border-b pb-3 list-item">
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

        {showOrderPopup && (
          <OrderPopup
            quantity={orderQuantity}
            onQuantityChange={setOrderQuantity}
            onConfirm={handlePlaceOrder}
            onClose={() => setShowOrderPopup(false)}
          />
        )}
      </div>
    </div>
  );
};
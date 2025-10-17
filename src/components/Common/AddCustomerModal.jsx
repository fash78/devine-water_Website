import React, { useState } from 'react';
import { X } from 'lucide-react';

export const AddCustomerModal = ({ onClose, onAdd }) => {
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    phone: '',
    password: '',
    address: '',
    city: '',
    email: '',
    joinDate: new Date().toISOString().split('T')[0]
  });

  const handleSubmit = () => {
    onAdd(newCustomer);
    setNewCustomer({
      name: '',
      phone: '',
      password: '',
      address: '',
      city: '',
      email: '',
      joinDate: new Date().toISOString().split('T')[0]
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-8 max-h-screen overflow-y-auto">
        <div className="flex justify-between mb-6">
          <h2 className="text-3xl font-bold text-cyan-600">Add Customer</h2>
          <button onClick={onClose}>
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Full Name *</label>
            <input
              type="text"
              value={newCustomer.name}
              onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
              className="w-full border-2 rounded-xl px-4 py-3"
              placeholder="Enter full name"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Phone *</label>
            <input
              type="tel"
              value={newCustomer.phone}
              onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
              className="w-full border-2 rounded-xl px-4 py-3"
              placeholder="03XX-XXXXXXX"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Password *</label>
            <input
              type="password"
              value={newCustomer.password}
              onChange={(e) => setNewCustomer({ ...newCustomer, password: e.target.value })}
              className="w-full border-2 rounded-xl px-4 py-3"
              placeholder="Enter password"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Email</label>
            <input
              type="email"
              value={newCustomer.email}
              onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
              className="w-full border-2 rounded-xl px-4 py-3"
              placeholder="example@email.com"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Address *</label>
            <textarea
              value={newCustomer.address}
              onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })}
              className="w-full border-2 rounded-xl px-4 py-3"
              rows="3"
              placeholder="Enter address"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">City</label>
            <input
              type="text"
              value={newCustomer.city}
              onChange={(e) => setNewCustomer({ ...newCustomer, city: e.target.value })}
              className="w-full border-2 rounded-xl px-4 py-3"
              placeholder="Enter city"
            />
          </div>

          <button
            onClick={handleSubmit}
            className="w-full bg-cyan-500 text-white py-4 rounded-xl font-bold text-lg hover:bg-cyan-600 transition-all"
          >
            Add Customer
          </button>
        </div>
      </div>
    </div>
  );
};
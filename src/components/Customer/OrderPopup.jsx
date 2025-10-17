import React from 'react';
import { X } from 'lucide-react';
import { PRICE_PER_BOTTLE } from '../utils/constants';
import './CustomerStyles.css';

export const OrderPopup = ({ quantity, onQuantityChange, onConfirm, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-8 order-popup">
        <div className="flex justify-between mb-6">
          <h2 className="text-3xl font-bold text-cyan-600">Place Order</h2>
          <button onClick={onClose} className="hover:bg-gray-100 p-2 rounded-lg">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold mb-2">Number of Bottles</label>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => onQuantityChange(parseInt(e.target.value) || 1)}
            className="w-full border-2 rounded-xl px-4 py-4 text-xl focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="bg-cyan-50 p-6 rounded-xl mb-6">
          <div className="flex justify-between">
            <span className="font-bold text-lg">Total:</span>
            <span className="text-3xl font-bold text-cyan-600">Rs. {quantity * PRICE_PER_BOTTLE}</span>
          </div>
        </div>

        <button
          onClick={onConfirm}
          className="w-full bg-cyan-500 text-white py-4 rounded-xl font-bold text-lg hover:bg-cyan-600 transition-all action-button"
        >
          Confirm Order
        </button>
      </div>
    </div>
  );
};
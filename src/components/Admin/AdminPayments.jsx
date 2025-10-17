import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { checkRenewalStatus, calculateMonthlyBill } from '../utils/calculations';
import { PAGES } from '../utils/constants';
import { NavBar } from '../Common/NavBar';

export const AdminPayments = () => {
  const { customers, recordPayment, setCurrentPage } = useContext(AppContext);

  const unpaidCustomers = customers.filter(c => !c.isPaid || checkRenewalStatus(c));

  const handleSendReminder = (customer) => {
    const message = `Dear ${customer.name}, your payment of Rs. ${calculateMonthlyBill(customer)} is due. Renewal: ${customer.renewalDate}. Thank you! - Devine Water`;
    const whatsappUrl = `https://wa.me/${customer.phone.replace(/[-\s]/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const allPayments = customers
    .flatMap(c => (c.payments || []).map(p => ({ ...p, customerName: c.name })))
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar isAdmin={true} />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <button
          onClick={() => setCurrentPage(PAGES.ADMIN_DASHBOARD)}
          className="text-cyan-600 font-semibold mb-6"
        >
          Back
        </button>

        <h2 className="text-4xl font-bold text-cyan-600 mb-6">Payment Management</h2>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h3 className="text-2xl font-bold mb-4 text-red-700">Unpaid Customers</h3>
            {unpaidCustomers.length === 0 ? (
              <p className="text-gray-500">All paid!</p>
            ) : (
              <div className="space-y-4">
                {unpaidCustomers.map(customer => (
                  <div key={customer.id} className="bg-red-50 p-5 rounded-xl border-l-4 border-red-500">
                    <div className="flex justify-between mb-3">
                      <div>
                        <p className="font-bold text-xl">{customer.name}</p>
                        <p className="text-sm text-gray-600">{customer.phone}</p>
                      </div>
                      <p className="text-3xl font-bold text-red-600">Rs. {calculateMonthlyBill(customer)}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSendReminder(customer)}
                        className="flex-1 bg-orange-500 text-white px-3 py-3 rounded-xl text-sm"
                      >
                        Send Reminder
                      </button>
                      <button
                        onClick={() => {
                          recordPayment(customer.id, calculateMonthlyBill(customer));
                          alert('Payment recorded successfully!');
                        }}
                        className="flex-1 bg-green-500 text-white px-3 py-3 rounded-xl text-sm"
                      >
                        Mark Paid
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h3 className="text-2xl font-bold mb-4 text-green-700">Recent Payments</h3>
            {allPayments.length === 0 ? (
              <p className="text-gray-500">No payments yet</p>
            ) : (
              <div className="space-y-3">
                {allPayments.slice(0, 10).map(payment => (
                  <div key={payment.id} className="bg-green-50 p-5 rounded-xl border-l-4 border-green-500">
                    <div className="flex justify-between">
                      <div>
                        <p className="font-bold">{payment.customerName}</p>
                        <p className="text-sm text-gray-600">{payment.date}</p>
                      </div>
                      <p className="text-2xl font-bold text-green-600">Rs. {payment.amount}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
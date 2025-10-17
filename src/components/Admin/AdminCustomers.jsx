import React, { useContext, useEffect, useState } from "react";
import { Eye, Trash2, Plus } from "lucide-react";
import Swal from "sweetalert2";
import { AppContext } from "../context/AppContext";
import { PAGES } from "../utils/constants";
import { NavBar } from "../Common/NavBar";
import { AddCustomerModal } from "../Common/AddCustomerModal";

export const AdminCustomers = () => {
  const { setCurrentPage, setSelectedCustomer } = useContext(AppContext);
  const [customers, setCustomers] = useState([]);
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [loading, setLoading] = useState(true);

  // ✅ Fetch all customers
  const fetchCustomers = async () => {
    try {
      const res = await fetch("/api/customers");
      const data = await res.json();
      setCustomers(data);
    } catch (err) {
      console.error("Error fetching customers:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // ✅ Delete customer with confirmation popup
  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: "This customer will be deleted permanently!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    });

    if (!confirm.isConfirmed) return; // ❌ User clicked cancel

    try {
      const res = await fetch(`/api/customers/${id}`, { method: "DELETE" });
      if (res.ok) {
        setCustomers(customers.filter((c) => c.id !== id));

        Swal.fire({
          title: "Deleted!",
          text: "Customer deleted successfully.",
          icon: "success",
          confirmButtonColor: "#3085d6",
          timer: 1500,
          showConfirmButton: false,
        });
      } else {
        Swal.fire("Error", "Failed to delete customer.", "error");
      }
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Something went wrong.", "error");
    }
  };

  // ✅ Add new customer with success popup
  const handleAddCustomer = async (newCustomer) => {
    try {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCustomer),
      });

      if (res.ok) {
        setShowAddCustomer(false);
        fetchCustomers();

        Swal.fire({
          title: "Customer Added!",
          text: "New customer has been added successfully.",
          icon: "success",
          confirmButtonColor: "#3085d6",
          timer: 1500,
          showConfirmButton: false,
        });
      } else {
        Swal.fire("Error", "Failed to add customer.", "error");
      }
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Something went wrong.", "error");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar isAdmin={true} />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => setCurrentPage(PAGES.ADMIN_DASHBOARD)}
            className="text-cyan-600 font-semibold hover:text-cyan-800 flex items-center gap-2"
          >
            ← Back to Dashboard
          </button>

          <button
            onClick={() => setShowAddCustomer(true)}
            className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-8 py-4 rounded-xl flex items-center gap-2 font-bold text-lg hover:from-cyan-600 hover:to-blue-600 transform hover:scale-105 transition-all shadow-lg"
          >
            <Plus className="w-6 h-6" />
            Add New Customer
          </button>
        </div>

        <div className="bg-cyan-50 border-2 border-cyan-200 rounded-xl p-4 mb-6">
          <p className="text-cyan-800 font-semibold">
            💡 Click 👁️ View to see details or 🗑️ Delete to remove a customer.
          </p>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {loading ? (
            <p className="p-6 text-gray-500">Loading customers...</p>
          ) : customers.length === 0 ? (
            <p className="p-6 text-gray-500">No customers found.</p>
          ) : (
            <table className="w-full">
              <thead className="bg-cyan-600 text-white">
                <tr>
                  <th className="px-6 py-4 text-left">Name</th>
                  <th className="px-6 py-4 text-left">Phone</th>
                  <th className="px-6 py-4 text-left">Address</th>
                  <th className="px-6 py-4 text-left">City</th>
                  <th className="px-6 py-4 text-left">Join Date</th>
                  <th className="px-6 py-4 text-left">Renewal</th>
                  <th className="px-6 py-4 text-left">Bottles</th>
                  <th className="px-6 py-4 text-left">Status</th>
                  <th className="px-6 py-4 text-left">Actions</th>
                </tr>
              </thead>

              <tbody>
                {customers.map((customer, idx) => (
                  <tr
                    key={customer.id}
                    className={idx % 2 === 0 ? "bg-gray-50" : "bg-white"}
                  >
                    <td className="px-6 py-4 font-semibold">{customer.name}</td>
                    <td className="px-6 py-4">{customer.phone}</td>
                    <td className="px-6 py-4">{customer.address}</td>
                    <td className="px-6 py-4">{customer.city}</td>
                    <td className="px-6 py-4">
                      {customer.join_date
                        ? new Date(customer.join_date).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="px-6 py-4">
                      {customer.renewal_date
                        ? new Date(customer.renewal_date).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {customer.total_bottles || 0}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          customer.is_paid
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {customer.is_paid ? "Paid" : "Unpaid"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-3">
                        <button
                          onClick={() => {
                            setSelectedCustomer(customer);
                            setCurrentPage(PAGES.CUSTOMER_DETAIL);
                          }}
                          className="text-cyan-600 hover:text-cyan-800 transform hover:scale-125 transition-all"
                        >
                          <Eye className="w-6 h-6" />
                        </button>
                        <button
                          onClick={() => handleDelete(customer.id)}
                          className="text-red-600 hover:text-red-800 transform hover:scale-125 transition-all"
                        >
                          <Trash2 className="w-6 h-6" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {showAddCustomer && (
          <AddCustomerModal
            onClose={() => setShowAddCustomer(false)}
            onAdd={handleAddCustomer}
          />
        )}
      </div>
    </div>
  );
};

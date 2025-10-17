import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/AppContext";
import { PAGES } from "../utils/constants";
import { NavBar } from "../Common/NavBar";
import Swal from "sweetalert2";

export const AdminOrders = () => {
  const { setCurrentPage } = useContext(AppContext);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);

  // ✅ Fetch orders & customers
  useEffect(() => {
    fetch("/api/orders")
      .then((res) => res.json())
      .then((data) => setOrders(data))
      .catch((err) => console.error("Error fetching orders:", err));

    fetch("/api/customers")
      .then((res) => res.json())
      .then((data) => setCustomers(data))
      .catch((err) => console.error("Error fetching customers:", err));
  }, []);

  // ✅ Mark order delivered
  const markOrderDelivered = async (id) => {
    const confirm = await Swal.fire({
      title: "Mark as Delivered?",
      text: "This order will be marked as delivered.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#22c55e",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, Deliver it!",
    });

    if (confirm.isConfirmed) {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "delivered" }),
      });

      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) => (o.id === id ? { ...o, status: "delivered" } : o))
        );
        Swal.fire("✅ Delivered!", "Order marked as delivered successfully.", "success");
      } else {
        Swal.fire("Error", "Failed to update order.", "error");
      }
    }
  };

  // ✅ Add new order
  const addNewOrder = async () => {
    const customerOptions = customers.map((c) => ({
      id: c.id,
      name: c.name,
    }));

    const { value: formValues } = await Swal.fire({
      title: "Add New Order",
      html: `
        <label>Customer:</label>
        <select id="customer" class="swal2-input">
          ${customerOptions
            .map((c) => `<option value="${c.id}">${c.name}</option>`)
            .join("")}
        </select>
        <input id="quantity" type="number" placeholder="Enter quantity" class="swal2-input" />
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: "Add Order",
      preConfirm: () => {
        const customer_id = document.getElementById("customer").value;
        const quantity = document.getElementById("quantity").value;
        if (!quantity || quantity <= 0) {
          Swal.showValidationMessage("Please enter a valid quantity!");
          return false;
        }
        return { customer_id, quantity };
      },
    });

    if (formValues) {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_id: formValues.customer_id,
          quantity: formValues.quantity,
          status: "pending",
        }),
      });

      if (res.ok) {
        const newOrder = await res.json();
        setOrders((prev) => [
          { id: newOrder.id, customer_name: customers.find(c => c.id == formValues.customer_id)?.name, quantity: formValues.quantity, order_date: new Date(), status: "pending" },
          ...prev,
        ]);
        Swal.fire("✅ Success!", "New order added successfully!", "success");
      } else {
        Swal.fire("❌ Error", "Failed to add new order.", "error");
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar isAdmin={true} />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between mb-6">
          <button
            onClick={() => setCurrentPage(PAGES.ADMIN_DASHBOARD)}
            className="text-cyan-600 font-semibold hover:text-cyan-800 transition-all"
          >
            ← Back to Dashboard
          </button>

          <button
            onClick={addNewOrder}
            className="bg-cyan-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-cyan-600 transition-all shadow-md"
          >
            ➕ Add Order
          </button>
        </div>

        <h2 className="text-4xl font-bold text-cyan-600 mb-6">All Orders</h2>

        <div className="bg-white rounded-2xl shadow-xl p-6">
          {orders.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No orders found.</p>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className={`p-6 rounded-xl border-l-4 ${
                    order.status === "pending"
                      ? "bg-yellow-50 border-yellow-500"
                      : "bg-green-50 border-green-500"
                  }`}
                >
                  <div className="flex justify-between">
                    <div>
                      <p className="font-bold text-xl">
                        {order.customer_name || "Unknown Customer"}
                      </p>
                      <p className="text-gray-600">
                        {order.quantity} bottles —{" "}
                        {new Date(order.order_date).toLocaleDateString()}
                      </p>
                      {order.status === "delivered" && (
                        <p className="text-sm text-green-600 mt-1">Delivered ✅</p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span
                        className={`px-4 py-2 rounded-full text-sm font-bold ${
                          order.status === "pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {order.status.toUpperCase()}
                      </span>
                      {order.status === "pending" && (
                        <button
                          onClick={() => markOrderDelivered(order.id)}
                          className="bg-green-500 text-white px-5 py-2 rounded-xl text-sm hover:bg-green-600 transition-all"
                        >
                          Deliver
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

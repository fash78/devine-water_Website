import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/AppContext";
import { PAGES } from "../utils/constants";
import { NavBar } from "../Common/NavBar";
import Swal from "sweetalert2";

export const AdminDeliveries = () => {
  const { setCurrentPage } = useContext(AppContext);
  const [deliveries, setDeliveries] = useState([]);
  const [customers, setCustomers] = useState([]);

  // ✅ Fetch data from backend
  useEffect(() => {
    // Get deliveries
    fetch("/api/deliveries")
      .then((res) => res.json())
      .then((data) => setDeliveries(data))
      .catch((err) => console.error("Error fetching deliveries:", err));

    // Get customers
    fetch("/api/customers")
      .then((res) => res.json())
      .then((data) => setCustomers(data))
      .catch((err) => console.error("Error fetching customers:", err));
  }, []);

  // ✅ Add delivery manually (SweetAlert popup)
  const addDelivery = async () => {
    const customerOptions = customers.map(
      (c) => `<option value="${c.id}">${c.name}</option>`
    );

    const { value: formValues } = await Swal.fire({
      title: "Add New Delivery",
      html: `
        <label style="font-weight:600;display:block;text-align:left;margin-bottom:4px;">Customer:</label>
        <select id="customer" class="swal2-input">${customerOptions.join("")}</select>
        <input id="quantity" type="number" class="swal2-input" placeholder="Bottles Quantity" />
        <input id="liters" type="number" class="swal2-input" placeholder="Liters (optional)" />
        <input id="amount" type="number" class="swal2-input" placeholder="Amount (optional)" />
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: "Add Delivery",
      preConfirm: () => {
        const customer_id = document.getElementById("customer").value;
        const quantity = document.getElementById("quantity").value;
        const liters = document.getElementById("liters").value;
        const amount = document.getElementById("amount").value;

        if (!customer_id || !quantity) {
          Swal.showValidationMessage("Customer and Quantity are required!");
          return false;
        }
        return { customer_id, quantity, liters, amount };
      },
    });

    if (formValues) {
      try {
        const res = await fetch("/api/deliveries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customer_id: formValues.customer_id,
            quantity: formValues.quantity,
            liters: formValues.liters,
            amount: formValues.amount,
          }),
        });

        if (res.ok) {
          const newDelivery = await res.json();
          const selectedCustomer = customers.find(
            (c) => c.id == formValues.customer_id
          );

          setDeliveries((prev) => [
            {
              id: newDelivery.id,
              customer_name: selectedCustomer?.name || "Unknown",
              quantity: formValues.quantity,
              liters: formValues.liters || 0,
              amount:
                formValues.amount ||
                (formValues.quantity ? formValues.quantity * 45 : 0),
              delivery_date: new Date().toISOString(),
            },
            ...prev,
          ]);

          Swal.fire("✅ Success!", "Delivery added successfully.", "success");
        } else {
          Swal.fire("❌ Error", "Failed to add delivery.", "error");
        }
      } catch (err) {
        console.error(err);
        Swal.fire("❌ Error", "Something went wrong.", "error");
      }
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
            className="text-cyan-600 font-semibold hover:text-cyan-800 transition-all"
          >
            ← Back to Dashboard
          </button>

          <button
            onClick={addDelivery}
            className="bg-cyan-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-cyan-600 transition-all shadow-md"
          >
            ➕ Add Delivery
          </button>
        </div>

        <h2 className="text-4xl font-bold text-cyan-600 mb-6">All Deliveries</h2>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <table className="w-full">
            <thead className="bg-cyan-600 text-white">
              <tr>
                <th className="px-6 py-4 text-left">Date</th>
                <th className="px-6 py-4 text-left">Customer</th>
                <th className="px-6 py-4 text-left">Bottles</th>
                <th className="px-6 py-4 text-left">Liters</th>
                <th className="px-6 py-4 text-left">Amount</th>
              </tr>
            </thead>
            <tbody>
              {deliveries.length > 0 ? (
                deliveries.map((delivery, idx) => (
                  <tr
                    key={delivery.id}
                    className={idx % 2 === 0 ? "bg-gray-50" : "bg-white"}
                  >
                    <td className="px-6 py-4">
                      {delivery.delivery_date
                        ? new Date(delivery.delivery_date).toLocaleDateString()
                        : "-"}
                    </td>
                    <td className="px-6 py-4 font-semibold">
                      {delivery.customer_name || "Unknown"}
                    </td>
                    <td className="px-6 py-4">{delivery.quantity}</td>
                    <td className="px-6 py-4">
                      {delivery.liters ? `${delivery.liters} L` : "-"}
                    </td>
                    <td className="px-6 py-4 text-green-600 font-bold">
                      Rs.{" "}
                      {delivery.amount
                        ? delivery.amount
                        : delivery.quantity * 45}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    className="text-center text-gray-500 py-8"
                  >
                    No deliveries found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

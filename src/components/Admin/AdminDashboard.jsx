import React, { useEffect, useState, useContext } from "react";
import { Users, AlertCircle, Bell, Package } from "lucide-react";
import { AppContext } from "../context/AppContext";
import { PAGES } from "../utils/constants";
import { NavBar } from "../Common/NavBar";

export const AdminDashboard = () => {
  const { setCurrentPage } = useContext(AppContext);
  const [stats, setStats] = useState({
    total_customers: 0,
    unpaid_customers: [],
    pending_orders: [],
    total_deliveries: 0,
  });
  const [loading, setLoading] = useState(true);

  // ✅ Fetch dashboard data from backend
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Total customers count
        const res1 = await fetch("/api/customers/stats/count");
        const countData = await res1.json();

        // All customers (for unpaid list)
        const res2 = await fetch("/api/customers");
        const customers = await res2.json();
        const unpaidList = customers.filter((c) => !c.is_paid);

        // Pending orders (if orders API available)
        let pendingOrders = [];
        try {
          const res3 = await fetch("/api/orders");
          if (res3.ok) {
            const orders = await res3.json();
            pendingOrders = orders.filter((o) => o.status === "pending");
          }
        } catch {
          console.warn("Orders API not found yet.");
        }

        // Deliveries count (optional)
        let deliveriesCount = 0;
        try {
          const res4 = await fetch("/api/deliveries");
          if (res4.ok) {
            const deliveries = await res4.json();
            deliveriesCount = deliveries.length;
          }
        } catch {
          console.warn("Deliveries API not found yet.");
        }

        setStats({
          total_customers: countData.total_customers || 0,
          unpaid_customers: unpaidList,
          pending_orders: pendingOrders,
          total_deliveries: deliveriesCount,
        });
      } catch (err) {
        console.error("Error fetching dashboard stats:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) return <p className="p-6">Loading dashboard...</p>;

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar isAdmin={true} />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-cyan-600 mb-8">
          Admin Dashboard
        </h1>

        {/* ======= Top Summary Cards ======= */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-cyan-500 to-blue-500 text-white p-6 rounded-2xl shadow-xl">
            <Users className="w-10 h-10 mb-2" />
            <p className="text-sm opacity-90">Total Customers</p>
            <p className="text-4xl font-bold">{stats.total_customers}</p>
          </div>

          <div className="bg-gradient-to-br from-red-500 to-pink-500 text-white p-6 rounded-2xl shadow-xl">
            <AlertCircle className="w-10 h-10 mb-2" />
            <p className="text-sm opacity-90">Unpaid</p>
            <p className="text-4xl font-bold">{stats.unpaid_customers.length}</p>
          </div>

          <div className="bg-gradient-to-br from-yellow-500 to-orange-500 text-white p-6 rounded-2xl shadow-xl">
            <Bell className="w-10 h-10 mb-2" />
            <p className="text-sm opacity-90">Pending Orders</p>
            <p className="text-4xl font-bold">{stats.pending_orders.length}</p>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-teal-500 text-white p-6 rounded-2xl shadow-xl">
            <Package className="w-10 h-10 mb-2" />
            <p className="text-sm opacity-90">Deliveries</p>
            <p className="text-4xl font-bold">{stats.total_deliveries}</p>
          </div>
        </div>

        {/* ======= Navigation Buttons ======= */}
        <div className="bg-white rounded-2xl shadow-xl mb-6 p-4">
          <div className="flex gap-4 flex-wrap">
            <button
              onClick={() => setCurrentPage(PAGES.ADMIN_CUSTOMERS)}
              className="px-6 py-3 bg-cyan-500 text-white rounded-xl font-semibold"
            >
              Customers
            </button>
            <button
              onClick={() => setCurrentPage(PAGES.ADMIN_ORDERS)}
              className="px-6 py-3 bg-gray-200 rounded-xl font-semibold"
            >
              Orders
            </button>
            <button
              onClick={() => setCurrentPage(PAGES.ADMIN_DELIVERIES)}
              className="px-6 py-3 bg-gray-200 rounded-xl font-semibold"
            >
              Deliveries
            </button>
            <button
              onClick={() => setCurrentPage(PAGES.ADMIN_PAYMENTS)}
              className="px-6 py-3 bg-gray-200 rounded-xl font-semibold"
            >
              Payments
            </button>
          </div>
        </div>

        {/* ======= Unpaid Customers & Recent Orders Section ======= */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Unpaid Customers */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <AlertCircle className="w-6 h-6 text-red-600" />
              Unpaid Customers
            </h3>
            {stats.unpaid_customers.length === 0 ? (
              <p className="text-gray-500">All paid!</p>
            ) : (
              <div className="space-y-3">
                {stats.unpaid_customers.slice(0, 5).map((customer) => (
                  <div
                    key={customer.id}
                    className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-semibold">{customer.name}</p>
                        <p className="text-sm text-red-600">
                          {customer.city || "Unknown City"}
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          setCurrentPage(PAGES.CUSTOMER_DETAIL)
                        }
                        className="bg-red-500 text-white px-3 py-1 rounded-lg text-sm"
                      >
                        View
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Orders */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Bell className="w-6 h-6 text-yellow-600" />
              Recent Orders
            </h3>
            {stats.pending_orders.length === 0 ? (
              <p className="text-gray-500">No pending orders</p>
            ) : (
              <div className="space-y-3">
                {stats.pending_orders.slice(0, 5).map((order) => (
                  <div
                    key={order.id}
                    className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-lg"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-semibold">
                          {order.customerName || "Customer"}
                        </p>
                        <p className="text-sm">
                          {order.quantity} bottles — {order.status}
                        </p>
                      </div>
                      <span className="text-yellow-600 font-bold">
                        Pending
                      </span>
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

import React, { useContext } from 'react';
import { AppProvider, AppContext } from './components/context/AppContext';
import { LoginPage } from './components/Auth/LoginPage';
import { AdminDashboard } from './components/Admin/AdminDashboard';
import { AdminCustomers } from './components/Admin/AdminCustomers';
import { CustomerDetail } from './components/Admin/CustomerDetail';
import { AdminOrders } from './components/Admin/AdminOrders';
import { AdminDeliveries } from './components/Admin/AdminDeliveries';
import { AdminPayments } from './components/Admin/AdminPayments';
import { CustomerDashboard } from './components/Customer/CustomerDashboard';
import { CustomerProfile } from './components/Customer/CustomerProfile';
import { PAGES, LOGIN_TYPES } from './components/utils/constants';
import './App.css';

function AppContent() {
  const { userType, currentPage, selectedCustomer } = useContext(AppContext);

  if (!userType || currentPage === PAGES.LOGIN) {
    return <LoginPage />;
  }

  if (userType === LOGIN_TYPES.ADMIN) {
    switch (currentPage) {
      case PAGES.ADMIN_DASHBOARD:
        return <AdminDashboard />;
      case PAGES.ADMIN_CUSTOMERS:
        return <AdminCustomers />;
      case PAGES.CUSTOMER_DETAIL:
        return <CustomerDetail customer={selectedCustomer} />;
      case PAGES.ADMIN_ORDERS:
        return <AdminOrders />;
      case PAGES.ADMIN_DELIVERIES:
        return <AdminDeliveries />;
      case PAGES.ADMIN_PAYMENTS:
        return <AdminPayments />;
      default:
        return <AdminDashboard />;
    }
  }

  if (userType === LOGIN_TYPES.CUSTOMER) {
    console.log('Rendering Customer component with userType:', userType, 'and page:', currentPage);
    switch (currentPage) {
      case PAGES.CUSTOMER_PROFILE:
        return <CustomerProfile />;
      case PAGES.CUSTOMER_DASHBOARD:
      default:
        return <CustomerDashboard />;
    }
  }

  return null;
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
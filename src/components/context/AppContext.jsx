import React, { createContext, useState, useCallback } from 'react';
import { calculateRenewalDate } from '../utils/calculations';
import { PRICE_PER_BOTTLE, LITERS_PER_BOTTLE } from '../utils/constants';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [userType, setUserType] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('login');
  const [adminCredentials, setAdminCredentials] = useState({ 
    username: 'admin', 
    password: 'admin' 
  });

  const [customers, setCustomers] = useState([
    {
      id: 1,
      name: 'Ahmed Khan',
      phone: '03001234567',
      password: 'ahmed123',
      address: 'House 123, Block A, Gulshan',
      city: 'Karachi',
      email: 'ahmed@email.com',
      joinDate: '2025-01-15',
      renewalDate: '2025-02-15',
      totalBottles: 8,
      monthlyConsumption: 8,
      isPaid: false,
      deliveries: [
        {
          id: 1,
          customerId: 1,
          quantity: 8,
          liters: 151.2,
          date: '2025-01-20',
          time: '10:30 AM'
        }
      ],
      payments: []
    }
  ]);

  const [deliveries, setDeliveries] = useState([
    {
      id: 1,
      customerId: 1,
      quantity: 8,
      liters: 151.2,
      date: '2025-01-20',
      time: '10:30 AM'
    }
  ]);

  const [orders, setOrders] = useState([]);

  const addDelivery = useCallback((customerId, quantity) => {
    const delivery = {
      id: Date.now(),
      customerId,
      quantity,
      liters: quantity * LITERS_PER_BOTTLE,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString()
    };

    setDeliveries(prev => [delivery, ...prev]);

    setCustomers(prev => prev.map(c => {
      if (c.id === customerId) {
        return {
          ...c,
          totalBottles: c.totalBottles + quantity,
          monthlyConsumption: c.monthlyConsumption + quantity,
          deliveries: [delivery, ...(c.deliveries || [])]
        };
      }
      return c;
    }));

    if (currentUser?.id === customerId) {
      setCurrentUser(prev => ({
        ...prev,
        totalBottles: prev.totalBottles + quantity,
        monthlyConsumption: prev.monthlyConsumption + quantity,
        deliveries: [delivery, ...(prev.deliveries || [])]
      }));
    }

    return true;
  }, [currentUser]);

  const addCustomer = useCallback((newCustomer) => {
    const joinDate = new Date(newCustomer.joinDate);
    const renewalDate = calculateRenewalDate(newCustomer.joinDate);

    const customer = {
      id: Date.now(),
      ...newCustomer,
      renewalDate,
      totalBottles: 0,
      monthlyConsumption: 0,
      isPaid: true,
      deliveries: [],
      payments: []
    };

    setCustomers(prev => [...prev, customer]);
    return true;
  }, []);

  const deleteCustomer = useCallback((id) => {
    setCustomers(prev => prev.filter(c => c.id !== id));
    setDeliveries(prev => prev.filter(d => d.customerId !== id));
    setOrders(prev => prev.filter(o => o.customerId !== id));
    return true;
  }, []);

  const recordPayment = useCallback((customerId, amount) => {
    const payment = {
      id: Date.now(),
      amount,
      date: new Date().toISOString().split('T')[0],
      method: 'cash'
    };

    setCustomers(prev => prev.map(c => {
      if (c.id === customerId) {
        const renewalDate = new Date(c.renewalDate);
        renewalDate.setMonth(renewalDate.getMonth() + 1);

        return {
          ...c,
          isPaid: true,
          monthlyConsumption: 0,
          renewalDate: renewalDate.toISOString().split('T')[0],
          payments: [payment, ...(c.payments || [])]
        };
      }
      return c;
    }));

    if (currentUser?.id === customerId) {
      const renewalDate = new Date(currentUser.renewalDate);
      renewalDate.setMonth(renewalDate.getMonth() + 1);
      setCurrentUser(prev => ({
        ...prev,
        isPaid: true,
        monthlyConsumption: 0,
        renewalDate: renewalDate.toISOString().split('T')[0],
        payments: [payment, ...(prev.payments || [])]
      }));
    }

    return true;
  }, [currentUser]);

  const placeOrder = useCallback((customerId, quantity) => {
    const customer = customers.find(c => c.id === customerId);
    if (!customer) return false;

    const order = {
      id: Date.now(),
      customerId,
      customerName: customer.name,
      customerPhone: customer.phone,
      quantity,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString(),
      status: 'pending'
    };

    setOrders(prev => [order, ...prev]);
    return true;
  }, [customers]);

  const markOrderDelivered = useCallback((orderId) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return false;

    addDelivery(order.customerId, order.quantity);
    setOrders(prev => prev.map(o =>
      o.id === orderId
        ? { ...o, status: 'delivered', deliveredDate: new Date().toISOString().split('T')[0] }
        : o
    ));
    return true;
  }, [orders, addDelivery]);

  const value = {
    userType,
    setUserType,
    currentUser,
    setCurrentUser,
    currentPage,
    setCurrentPage,
    adminCredentials,
    setAdminCredentials,
    customers,
    setCustomers,
    deliveries,
    setDeliveries,
    orders,
    setOrders,
    addDelivery,
    addCustomer,
    deleteCustomer,
    recordPayment,
    placeOrder,
    markOrderDelivered
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
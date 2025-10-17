import { PRICE_PER_BOTTLE } from './constants';

export const calculateMonthlyBill = (customer) => {
  return customer.monthlyConsumption * PRICE_PER_BOTTLE;
};

export const checkRenewalStatus = (customer) => {
  const today = new Date();
  const renewal = new Date(customer.renewalDate);
  return renewal < today;
};

export const calculateRenewalDate = (joinDate) => {
  const renewal = new Date(joinDate);
  renewal.setMonth(renewal.getMonth() + 1);
  return renewal.toISOString().split('T')[0];
};
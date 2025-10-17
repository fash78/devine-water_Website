export const validateCustomerForm = (customer) => {
  if (!customer.name || !customer.phone || !customer.password || !customer.address) {
    return { valid: false, message: 'Please fill all required fields' };
  }
  
  if (customer.phone.length < 10) {
    return { valid: false, message: 'Invalid phone number' };
  }
  
  if (customer.password.length < 4) {
    return { valid: false, message: 'Password must be at least 4 characters' };
  }
  
  return { valid: true };
};

export const validateLoginForm = (form) => {
  if (!form.username || !form.password) {
    return { valid: false, message: 'Please enter credentials' };
  }
  return { valid: true };
};
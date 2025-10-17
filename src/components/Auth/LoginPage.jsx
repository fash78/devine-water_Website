import React, { useState, useContext } from 'react';
import { Droplets, X, Eye, EyeOff } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { LOGIN_TYPES, PAGES } from '../utils/constants';
import './LoginPage.css';

export const LoginPage = () => {
  const { setUserType, setCurrentPage, adminCredentials, setAdminCredentials, customers, setCurrentUser } = useContext(AppContext);
  const [loginType, setLoginType] = useState(LOGIN_TYPES.ADMIN);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [showAdminSettings, setShowAdminSettings] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = () => {
    setError('');

    if (!loginForm.username || !loginForm.password) {
      setError('Please enter all credentials');
      return;
    }

    if (loginType === LOGIN_TYPES.ADMIN) {
      if (
        loginForm.username === adminCredentials.username &&
        loginForm.password === adminCredentials.password
      ) {
        setUserType(LOGIN_TYPES.ADMIN);
        setCurrentPage(PAGES.ADMIN_DASHBOARD);
        setLoginForm({ username: '', password: '' });
      } else {
        setError('Invalid admin credentials!');
      }
    } else {
      const customer = customers.find(
        c => c.phone === loginForm.username && c.password === loginForm.password
      );
      if (customer) {
        console.log('Customer found:', customer);
        setCurrentUser(customer);
        setUserType(LOGIN_TYPES.CUSTOMER);
        setCurrentPage(PAGES.CUSTOMER_DASHBOARD);
        setLoginForm({ username: '', password: '' });
      } else {
        setError('Invalid customer credentials!');
      }
    }
  };

  const updateAdminPassword = (newPassword) => {
    if (newPassword.length < 4) {
      setError('Password must be at least 4 characters long');
      return;
    }
    setAdminCredentials({ ...adminCredentials, password: newPassword });
    setShowAdminSettings(false);
    setError('');
    alert('Admin password updated successfully!');
  };

  return (
    <div className="login-container">
      <div className="login-background"></div>
      <div className="login-card">
        <div className="login-header">
          <Droplets className="w-20 h-20 animate-bounce" />
          <h1>Devine Water</h1>
          <p>Pure. Fresh. Divine.</p>
        </div>

        <div className="login-tabs">
          <button
            onClick={() => setLoginType(LOGIN_TYPES.ADMIN)}
            className={loginType === LOGIN_TYPES.ADMIN ? 'active' : ''}
          >
            Admin
          </button>
          <button
            onClick={() => setLoginType(LOGIN_TYPES.CUSTOMER)}
            className={loginType === LOGIN_TYPES.CUSTOMER ? 'active' : ''}
          >
            Customer
          </button>
        </div>

        <div className="login-form">
          <div>
            <label>
              {loginType === LOGIN_TYPES.ADMIN ? 'Username' : 'Phone Number'}
            </label>
            <input
              type="text"
              value={loginForm.username}
              onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
              placeholder={loginType === LOGIN_TYPES.ADMIN ? 'admin' : '03XX-XXXXXXX'}
              onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
            />
          </div>

          <div>
            <label>Password</label>
            <div className="password-input-container">
              <input
                type={showPassword ? "text" : "password"}
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                placeholder="Enter password"
                onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              />
              <button 
                type="button" 
                className="password-toggle-btn" 
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}

          <button onClick={handleLogin} className="login-button">
            Login
          </button>

          {loginType === LOGIN_TYPES.ADMIN && (
            <div className="admin-help">
              <p>Default: admin / admin</p>
              <button onClick={() => setShowAdminSettings(true)}>
                Change Password
              </button>
            </div>
          )}
        </div>
      </div>

      {showAdminSettings && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Admin Settings</h2>
              <button onClick={() => setShowAdminSettings(false)}>
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="modal-body">
              <div>
                <label>Username</label>
                <input type="text" value={adminCredentials.username} disabled />
              </div>
              <div>
                <label>New Password</label>
                <div className="password-input-container">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="newAdminPassword"
                    placeholder="Enter new password"
                  />
                  <button 
                    type="button" 
                    className="password-toggle-btn" 
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <button
                onClick={() => {
                  const newPass = document.getElementById('newAdminPassword').value;
                  if (newPass) updateAdminPassword(newPass);
                }}
                className="modal-button"
              >
                Update Password
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
import React, { useContext } from 'react';
import { Droplets } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { PAGES } from '../utils/constants';

export const NavBar = ({ isAdmin }) => {
  const { setUserType, setCurrentUser, setCurrentPage, currentUser } = useContext(AppContext);

  const handleLogout = () => {
    setUserType(null);
    setCurrentUser(null);
    setCurrentPage(PAGES.LOGIN);
  };

  const handleLogoClick = () => {
    setCurrentPage(isAdmin ? PAGES.ADMIN_DASHBOARD : PAGES.CUSTOMER_DASHBOARD);
  };

  return (
    <nav className="bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 text-white shadow-2xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div 
            className="flex items-center space-x-3 cursor-pointer"
            onClick={handleLogoClick}
          >
            <Droplets className="w-8 h-8" />
            <span className="text-2xl font-bold">
              Devine Water{isAdmin ? ' - Admin' : ''}
            </span>
          </div>

          <div className="flex items-center gap-4">
            {!isAdmin && currentUser && (
              <span className="text-sm">Welcome, {currentUser.name}</span>
            )}
            <button
              onClick={handleLogout}
              className="bg-white bg-opacity-20 px-6 py-2 rounded-full font-semibold hover:bg-opacity-30"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};
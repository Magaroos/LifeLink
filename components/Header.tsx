import React from 'react';
import { Link } from 'react-router-dom';
import { BloodDropIcon } from '../assets/icons';

const Header: React.FC = () => {
  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <BloodDropIcon className="h-8 w-8 text-brand-red-600" />
              <span className="text-2xl font-bold text-slate-800">
                LIFELINK
              </span>
            </Link>
          </div>
          <div className="flex items-center space-x-6">
            <Link
              to="/"
              className="text-sm font-medium text-slate-600 hover:text-brand-red-600 transition-colors duration-200"
            >
              Home
            </Link>
            <Link
              to="/about"
              className="text-sm font-medium text-slate-600 hover:text-brand-red-600 transition-colors duration-200"
            >
              About Us
            </Link>
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-medium text-white bg-brand-red-600 border border-transparent rounded-md hover:bg-brand-red-700 transition-colors duration-200"
            >
              Login
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
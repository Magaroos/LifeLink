import React from 'react';
import { BloodDropIcon } from '../assets/icons';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-800 text-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center space-x-2 mb-4 md:mb-0">
            <BloodDropIcon className="h-8 w-8 text-brand-red-500" />
            <span className="text-2xl font-bold">LIFELINK</span>
          </div>
          <p className="text-slate-400 text-center md:text-left">
            Connecting donors, saving lives.
          </p>
          <div className="text-slate-400 mt-4 md:mt-0">
            &copy; {new Date().getFullYear()} LIFELINK. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
import React from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { BloodDropIcon, CheckCircleIcon, UsersIcon } from '../assets/icons';

const LandingPage: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative bg-white">
            <div className="absolute inset-0 bg-brand-red-50 opacity-30"></div>
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 relative">
                <div className="max-w-3xl mx-auto text-center">
                    <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 leading-tight">
                        Become a Hero. <span className="text-brand-red-600">Save a Life.</span>
                    </h1>
                    <p className="mt-6 text-lg md:text-xl text-slate-600 max-w-2xl mx-auto">
                        Join our community of voluntary blood donors and recipients. Your single donation can make a monumental difference.
                    </p>
                    <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link
                            to="/register/donor"
                            className="w-full sm:w-auto px-8 py-4 text-lg font-semibold text-white bg-brand-red-600 rounded-lg shadow-lg hover:bg-brand-red-700 transform hover:-translate-y-1 transition-all duration-300"
                        >
                            I'm a Donor
                        </Link>
                        <Link
                            to="/register/recipient"
                            className="w-full sm:w-auto px-8 py-4 text-lg font-semibold text-brand-red-600 bg-white border-2 border-brand-red-600 rounded-lg shadow-lg hover:bg-brand-red-50 transform hover:-translate-y-1 transition-all duration-300"
                        >
                            I Need Blood
                        </Link>
                    </div>
                </div>
            </div>
        </section>

        {/* Features Section */}
        <section id="features" className="bg-slate-50 py-20">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-800">Why Choose LIFELINK?</h2>
                    <p className="mt-4 text-lg text-slate-600">A seamless and secure platform for blood donation.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="bg-white p-8 rounded-lg shadow-md text-center">
                        <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-brand-red-100 mb-6">
                            <BloodDropIcon className="h-8 w-8 text-brand-red-600" />
                        </div>
                        <h3 className="text-xl font-semibold text-slate-800 mb-2">Smart Matching</h3>
                        <p className="text-slate-600">
                            Our intelligent algorithm matches eligible donors with recipients based on blood group and location, ensuring quick and accurate connections.
                        </p>
                    </div>
                    <div className="bg-white p-8 rounded-lg shadow-md text-center">
                        <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-brand-red-100 mb-6">
                            <UsersIcon className="h-8 w-8 text-brand-red-600" />
                        </div>
                        <h3 className="text-xl font-semibold text-slate-800 mb-2">Secure & Private</h3>
                        <p className="text-slate-600">
                            Your data is safe with us. Contact details are only shared upon mutual consent between the donor and recipient, protecting your privacy.
                        </p>
                    </div>
                    <div className="bg-white p-8 rounded-lg shadow-md text-center">
                        <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-brand-red-100 mb-6">
                            <CheckCircleIcon className="h-8 w-8 text-brand-red-600" />
                        </div>
                        <h3 className="text-xl font-semibold text-slate-800 mb-2">Eligibility Tracking</h3>
                        <p className="text-slate-600">
                            We automatically track the 90-day donation cycle to ensure donor safety and eligibility, keeping the system reliable and efficient.
                        </p>
                    </div>
                </div>
            </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default LandingPage;
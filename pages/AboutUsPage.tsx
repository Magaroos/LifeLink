import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';

const AboutUsPage: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Header />
      <main className="flex-grow py-16 sm:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto bg-white p-8 sm:p-12 rounded-lg shadow-lg">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-center text-slate-800 mb-8">
              <span className="text-brand-red-600">❤️</span> ABOUT US – LIFELINK
            </h1>
            <div className="space-y-6 text-base sm:text-lg text-slate-700 leading-relaxed">
              <p>
                LIFELINK is an online platform created to make blood donation easier, faster, and safer for everyone. It connects people who are willing to donate blood with patients who urgently need it, helping save lives during medical emergencies.
              </p>
              <p>
                On LIFELINK, donors and recipients can register within minutes. Patients simply enter their details and request the blood type they need. The platform instantly searches for donors in the same city who have the matching blood group and are eligible to donate.
              </p>
              <p>
                Once a match is found, both the donor and the recipient are connected through a secure acceptance process:
              </p>
              <ul className="list-disc list-inside space-y-2 pl-4">
                <li>First, the donor sees the recipient’s name and chooses to accept or decline the request.</li>
                <li>Then, the recipient also accepts the donor.</li>
                <li>Only when both agree, their contact details are safely shared with each other.</li>
              </ul>
              <p>
                This ensures privacy, trust, and a safe connection between both sides.
              </p>
              <p>
                LIFELINK removes the stress and delay of searching for blood by providing a direct, reliable, and controlled way for donors and recipients to communicate. The platform also reminds donors about their 90-day eligibility period, ensuring that only safe and healthy donations take place.
              </p>
              <div className="pt-4">
                <h2 className="text-2xl font-bold text-slate-800 mb-2">Our goal is simple:</h2>
                <p>
                  To make sure help reaches the right person at the right time, and that no life is lost due to the unavailability of blood.
                </p>
              </div>
              <p className="font-semibold text-slate-800 pt-2">
                LIFELINK stands as a bridge of hope—bringing donors and patients together, promoting voluntary blood donation, and supporting a healthier, stronger community.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AboutUsPage;
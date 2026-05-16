import React, { useState, useMemo, useContext, useEffect, useCallback } from 'react';
import { Match, MatchStatus, User } from '../../types';
import Modal from '../../components/Modal';
import { PhoneIcon, DocumentDownloadIcon } from '../../assets/icons';
import { AppContext } from '../../context/AppContext';

const API_URL = 'http://localhost:5000/api';

const DonorDashboard: React.FC = () => {
    const context = useContext(AppContext);
    const donor = context?.loggedInUser;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRecipient, setSelectedRecipient] = useState<User | null>(null);
    const [matches, setMatches] = useState<Match[]>([]);
    const [downloading, setDownloading] = useState<string | null>(null);

    const fetchMatches = useCallback(async () => {
        if(context?.token) {
            try {
                const res = await fetch(`${API_URL}/matches/my-matches`, { headers: { 'x-auth-token': context.token } });
                if(res.ok) {
                    setMatches(await res.json());
                }
            } catch(err) {
                console.error("Failed to fetch matches", err);
            }
        }
    }, [context?.token]);
    
    useEffect(() => {
        fetchMatches();
    }, [fetchMatches]);


    const { isEligible, daysSinceDonation, daysUntilEligible } = useMemo(() => {
        if (!donor?.lastDonationDate) {
            return { isEligible: true, daysSinceDonation: null, daysUntilEligible: 0 };
        }
        const today = new Date();
        const lastDonation = new Date(donor.lastDonationDate);
        const diffTime = Math.abs(today.getTime() - lastDonation.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const eligible = diffDays >= 90;
        return {
            isEligible: eligible,
            daysSinceDonation: diffDays,
            daysUntilEligible: eligible ? 0 : 90 - diffDays
        };
    }, [donor]);
    
    const pendingAndInProgressMatches = useMemo(() => {
        return matches.filter(match => 
            match.status !== MatchStatus.DONATION_COMPLETED && 
            match.status !== MatchStatus.DONATION_CANCELLED &&
            match.status !== MatchStatus.DONOR_DECLINED &&
            match.status !== MatchStatus.RECIPIENT_DECLINED
        );
    }, [matches]);

    const donationHistory = useMemo(() => {
        return matches
            .filter(match => match.status === MatchStatus.DONATION_COMPLETED)
            .sort((a, b) => new Date(b.completedDate!).getTime() - new Date(a.completedDate!).getTime());
    }, [matches]);

    const handleAvailabilityChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (donor && context?.token) {
            try {
                const res = await fetch(`${API_URL}/users/availability`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json', 'x-auth-token': context.token },
                    body: JSON.stringify({ isAvailable: e.target.checked })
                });
                if(res.ok){
                    const updatedUser = await res.json();
                    context.setUser(updatedUser);
                }
            } catch (err) {
                 console.error("Failed to update availability", err);
            }
        }
    };

    const updateMatchStatus = async (matchId: string, status: MatchStatus) => {
        if(!context?.token) return;
        try {
            const res = await fetch(`${API_URL}/matches/${matchId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'x-auth-token': context.token },
                body: JSON.stringify({ status })
            });
            if(res.ok) {
                // Re-fetch matches to ensure UI is perfectly in sync
                await fetchMatches();
                await context.fetchNotifications();
            }
        } catch(err) {
            console.error("Failed to update match status", err);
        }
    }

    const handleAccept = (match: Match) => {
        if (match.status === MatchStatus.AWAITING_DONOR_APPROVAL) {
            updateMatchStatus(match._id, MatchStatus.AWAITING_RECIPIENT_APPROVAL);
        }
    };

    const handleDecline = (matchId: string) => {
        updateMatchStatus(matchId, MatchStatus.DONOR_DECLINED);
    };

    const handleViewContact = (recipient: User) => {
        setSelectedRecipient(recipient);
        setIsModalOpen(true);
    };

    const handleDownloadCertificate = async (matchId: string) => {
        if (!context?.token) return;
        setDownloading(matchId);
        try {
            const response = await fetch(`${API_URL}/matches/${matchId}/certificate`, {
                headers: { 'x-auth-token': context.token }
            });

            if (!response.ok) {
                throw new Error('Certificate generation failed.');
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `LifeLink_Certificate_${matchId.slice(-6)}.pdf`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);

        } catch (error) {
            console.error("Failed to download certificate:", error);
            // You might want to show an error message to the user here
        } finally {
            setDownloading(null);
        }
    };
    
    const getStatusComponent = (status: MatchStatus) => {
        const baseClasses = "text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full";
        switch (status) {
            case MatchStatus.AWAITING_DONOR_APPROVAL:
                return <span className={`${baseClasses} bg-yellow-100 text-yellow-800`}>Action Required</span>;
            case MatchStatus.AWAITING_RECIPIENT_APPROVAL:
                 return <span className={`${baseClasses} bg-blue-100 text-blue-800`}>Awaiting Recipient Response</span>;
            case MatchStatus.AWAITING_CONFIRMATION:
                return <span className={`${baseClasses} bg-purple-100 text-purple-800`}>Awaiting Donation Confirmation</span>;
            case MatchStatus.DONATION_COMPLETED:
                return <span className={`${baseClasses} bg-green-100 text-green-800`}>Completed</span>;
            case MatchStatus.DONOR_DECLINED:
                return <span className={`${baseClasses} bg-red-100 text-red-800`}>You Declined</span>;
            case MatchStatus.RECIPIENT_DECLINED:
            case MatchStatus.DONATION_CANCELLED:
                return <span className={`${baseClasses} bg-slate-100 text-slate-800`}>Recipient Cancelled</span>;
            default:
                return <span className={`${baseClasses} bg-slate-100 text-slate-800`}>{status}</span>;
        }
    };

    if (!donor) return <div>Loading donor data...</div>;

    return (
        <div className="space-y-8">
             <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Recipient Contact Information">
                {selectedRecipient && (
                    <div className="space-y-4">
                        <p className="text-sm text-slate-500">Contact details have been unlocked. Please coordinate with the recipient.</p>
                        <div>
                            <h4 className="font-semibold text-slate-800">Patient Name</h4>
                            <p>{selectedRecipient.name}</p>
                        </div>
                         <div>
                            <h4 className="font-semibold text-slate-800">Hospital Name</h4>
                            <p>{selectedRecipient.hospitalName}</p>
                        </div>
                         <div>
                            <h4 className="font-semibold text-slate-800">Hospital Address</h4>
                            <p>{selectedRecipient.hospitalAddress}</p>
                        </div>
                         <div className="flex items-center space-x-2 text-brand-red-600">
                           <PhoneIcon className="h-5 w-5"/>
                           <span className="font-bold text-lg">{selectedRecipient.phone}</span>
                        </div>
                    </div>
                )}
            </Modal>

            <h1 className="text-3xl font-bold text-slate-800">Welcome, {donor.name}!</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className={`p-6 rounded-lg shadow-md ${isEligible ? 'bg-green-50' : 'bg-red-50'}`}>
                    <h3 className="text-lg font-semibold mb-2">Eligibility Status</h3>
                    {isEligible ? (
                        <div className="text-green-700">
                            <p className="text-2xl font-bold">Eligible to Donate</p>
                            {daysSinceDonation !== null && <p className="text-sm mt-1">You have completed {daysSinceDonation} days.</p>}
                        </div>
                    ) : (
                         <div className="text-red-700">
                            <p className="text-2xl font-bold">Not Eligible</p>
                            <p className="text-sm mt-1">Donate again in <span className="font-bold">{daysUntilEligible} days</span>.</p>
                         </div>
                    )}
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md">
                     <h3 className="text-lg font-semibold text-slate-800 mb-2">Last Donation Date</h3>
                     <p className="text-2xl font-bold text-brand-red-600">{donor.lastDonationDate ? new Date(donor.lastDonationDate).toLocaleDateString() : 'N/A'}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold text-slate-800 mb-2">Availability</h3>
                    <div className="flex items-center space-x-4">
                        <div className="relative inline-block w-10 mr-2 align-middle select-none transition duration-200 ease-in">
                            <input type="checkbox" name="toggle" id="toggle" checked={donor.isAvailable && isEligible} onChange={handleAvailabilityChange} disabled={!isEligible} className={`toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none ${isEligible ? 'cursor-pointer' : 'cursor-not-allowed'}`} />
                            <label htmlFor="toggle" className={`toggle-label block overflow-hidden h-6 rounded-full ${isEligible ? 'bg-slate-200' : 'bg-slate-100'} ${isEligible ? 'cursor-pointer' : 'cursor-not-allowed'}`}></label>
                        </div>
                         <span className={`font-medium ${donor.isAvailable && isEligible ? 'text-green-600' : 'text-slate-500'}`}>
                            {donor.isAvailable && isEligible ? 'Available' : 'Not available'}
                        </span>
                    </div>
                    {!isEligible && <p className="text-xs text-slate-500 mt-2">Must be eligible to be available.</p>}
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Pending & In-Progress Requests</h3>
                <div className="overflow-x-auto">
                    {pendingAndInProgressMatches.length > 0 ? (
                        <table className="w-full text-sm text-left text-slate-500">
                             <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Patient Name</th>
                                    <th scope="col" className="px-6 py-3">Status</th>
                                    <th scope="col" className="px-6 py-3 text-center">Action</th>
                                </tr>
                             </thead>
                             <tbody>
                                {pendingAndInProgressMatches.map((match) => {
                                    const recipient = match.recipientId as User;
                                    return recipient && (
                                    <tr key={match._id} className="bg-white border-b">
                                        <td className="px-6 py-4 font-medium text-slate-900">{recipient.name}</td>
                                        <td className="px-6 py-4">{getStatusComponent(match.status)}</td>
                                        <td className="px-6 py-4 text-center">
                                            { match.status === MatchStatus.AWAITING_DONOR_APPROVAL ? (
                                                <div className="flex justify-center space-x-2">
                                                    <button onClick={() => handleAccept(match)} disabled={!isEligible} className="px-3 py-1 text-xs font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:bg-slate-300">Accept</button>
                                                    <button onClick={() => handleDecline(match._id)} disabled={!isEligible} className="px-3 py-1 text-xs font-medium text-white bg-red-600 rounded-md hover:bg-red-700 disabled:bg-slate-300">Decline</button>
                                                </div>
                                            ) : match.status === MatchStatus.AWAITING_CONFIRMATION ? (
                                                <button onClick={() => handleViewContact(recipient)} className="px-3 py-1 text-xs font-medium text-white bg-brand-red-600 rounded-md hover:bg-brand-red-700">View Contact</button>
                                            ) : (
                                                <span className="text-slate-400">—</span>
                                            )}
                                        </td>
                                    </tr>
                                )})}
                             </tbody>
                        </table>
                    ) : (
                        <p className="text-center text-slate-500 py-4">No pending requests at the moment.</p>
                    )}
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Completed Donation History</h3>
                <div className="overflow-x-auto">
                    {donationHistory.length > 0 ? (
                        <table className="w-full text-sm text-left text-slate-500">
                             <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Date</th>
                                    <th scope="col" className="px-6 py-3">Recipient Name</th>
                                    <th scope="col" className="px-6 py-3">Hospital</th>
                                    <th scope="col" className="px-6 py-3 text-center">Certificate</th>
                                </tr>
                             </thead>
                             <tbody>
                                {donationHistory.map(({_id, completedDate, recipientId}) => {
                                    const recipient = recipientId as User;
                                    return recipient && (
                                    <tr key={_id} className="bg-white border-b">
                                        <td className="px-6 py-4 font-medium text-slate-900">{completedDate ? new Date(completedDate).toLocaleDateString() : 'N/A'}</td>
                                        <td className="px-6 py-4">{recipient.name}</td>
                                        <td className="px-6 py-4">{recipient.hospitalName}</td>
                                        <td className="px-6 py-4 text-center">
                                            <button 
                                                onClick={() => handleDownloadCertificate(_id)}
                                                disabled={downloading === _id}
                                                className="flex items-center justify-center mx-auto px-3 py-1 text-xs font-medium text-brand-red-700 bg-brand-red-100 rounded-md hover:bg-brand-red-200 disabled:bg-slate-200 disabled:text-slate-500"
                                            >
                                                <DocumentDownloadIcon className="h-4 w-4 mr-1.5" />
                                                {downloading === _id ? 'Downloading...' : 'Download'}
                                            </button>
                                        </td>
                                    </tr>
                                )})}
                             </tbody>
                        </table>
                    ) : (
                        <p className="text-center text-slate-500 py-4">No completed donations yet.</p>
                    )}
                </div>
            </div>
            
            <style>{`.toggle-checkbox:checked{right:0;border-color:#48bb78}.toggle-checkbox:checked+.toggle-label{background-color:#48bb78}`}</style>
        </div>
    );
};

export default DonorDashboard;
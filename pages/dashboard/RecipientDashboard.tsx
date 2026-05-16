import React, { useState, useContext, useEffect, useCallback } from 'react';
import { Match, MatchStatus, User } from '../../types';
import { ClipboardListIcon, PhoneIcon } from '../../assets/icons';
import Modal from '../../components/Modal';
import { AppContext } from '../../context/AppContext';

const API_URL = 'http://localhost:5000/api';

const RecipientDashboard: React.FC = () => {
    const context = useContext(AppContext);
    const recipient = context?.loggedInUser;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDonor, setSelectedDonor] = useState<User | null>(null);
    const [matches, setMatches] = useState<Match[]>([]);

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
    
    const handleToggleRequestStatus = async () => {
        if (!recipient || !context?.token) return;

        try {
            const res = await fetch(`${API_URL}/users/request-status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'x-auth-token': context.token },
                body: JSON.stringify({ isRequestActive: !recipient.isRequestActive })
            });
            if (res.ok) {
                const updatedUser = await res.json();
                context.setUser(updatedUser);
            }
        } catch (err) {
            console.error("Failed to update request status", err);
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
                await fetchMatches();
                await context.fetchNotifications();
            }
        } catch(err) {
            console.error("Failed to update match status", err);
        }
    }

    const handleAccept = (match: Match) => {
        if (match.status === MatchStatus.AWAITING_RECIPIENT_APPROVAL) {
            updateMatchStatus(match._id, MatchStatus.AWAITING_CONFIRMATION);
        }
    };
    
    const handleDecline = (matchId: string) => {
        updateMatchStatus(matchId, MatchStatus.RECIPIENT_DECLINED);
    };

    const handleConfirmDonation = (matchId: string) => {
        updateMatchStatus(matchId, MatchStatus.DONATION_COMPLETED);
    };

    const handleCancelDonation = (matchId: string) => {
        updateMatchStatus(matchId, MatchStatus.DONATION_CANCELLED);
    };
    
    const handleViewContact = (donor: User) => {
        setSelectedDonor(donor);
        setIsModalOpen(true);
    };

    const getStatusComponent = (status: MatchStatus) => {
        const baseClasses = "text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full";
        switch (status) {
            case MatchStatus.AWAITING_RECIPIENT_APPROVAL:
                 return <span className={`${baseClasses} bg-yellow-100 text-yellow-800`}>Donor Accepted, Action Required</span>;
            case MatchStatus.AWAITING_DONOR_APPROVAL:
                 return <span className={`${baseClasses} bg-blue-100 text-blue-800`}>Awaiting Donor Action</span>;
            case MatchStatus.AWAITING_CONFIRMATION:
                return <span className={`${baseClasses} bg-purple-100 text-purple-800`}>Mutually Accepted - Confirm Donation</span>;
            case MatchStatus.DONATION_COMPLETED:
                return <span className={`${baseClasses} bg-green-100 text-green-800`}>Donation Completed</span>;
            case MatchStatus.RECIPIENT_DECLINED:
                return <span className={`${baseClasses} bg-red-100 text-red-800`}>You Declined</span>;
            case MatchStatus.DONOR_DECLINED:
                return <span className={`${baseClasses} bg-red-100 text-red-800`}>Donor Declined</span>;
            case MatchStatus.DONATION_CANCELLED:
                return <span className={`${baseClasses} bg-slate-100 text-slate-800`}>Cancelled</span>;
            default:
                return <span className={`${baseClasses} bg-slate-100 text-slate-800`}>{status}</span>;
        }
    };
    
    if (!recipient) return <div>Loading recipient data...</div>;

    return (
        <div className="space-y-8">
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Donor Contact Information">
                {selectedDonor && (
                    <div className="space-y-4">
                        <p className="text-sm text-slate-500">Contact details have been unlocked. Please coordinate with the donor.</p>
                        <div>
                            <h4 className="font-semibold text-slate-800">Donor Name</h4>
                            <p>{selectedDonor.name}</p>
                        </div>
                         <div>
                            <h4 className="font-semibold text-slate-800">City</h4>
                            <p>{selectedDonor.city}</p>
                        </div>
                         <div className="flex items-center space-x-2 text-brand-red-600">
                           <PhoneIcon className="h-5 w-5"/>
                           <span className="font-bold text-lg">{selectedDonor.phone}</span>
                        </div>
                    </div>
                )}
            </Modal>

            <h1 className="text-3xl font-bold text-slate-800">Welcome, {recipient.name}!</h1>

            <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex items-start">
                    <div className="flex-shrink-0 mr-4">
                        <div className="flex items-center justify-center h-12 w-12 rounded-full bg-brand-red-100 text-brand-red-600">
                           <ClipboardListIcon className="h-6 w-6" />
                        </div>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-slate-800">Current Blood Request</h3>
                        <p className={`text-2xl font-bold mt-1 ${recipient.isRequestActive ? 'text-green-600' : 'text-slate-500'}`}>
                            {recipient.isRequestActive ? 'Active - Searching for Donors' : 'Request Inactive'}
                        </p>
                        <p className="text-sm text-slate-500 mt-1">
                            Needed: <span className="font-medium">{recipient.bloodGroup}</span> blood at <span className="font-medium">{recipient.hospitalName}</span>
                        </p>
                        <button
                            onClick={handleToggleRequestStatus}
                            className={`mt-4 px-4 py-2 text-sm font-medium text-white rounded-md shadow-sm transition-colors duration-200 ${recipient.isRequestActive ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
                        >
                            {recipient.isRequestActive ? 'Deactivate Blood Request' : 'Reactivate Request'}
                        </button>
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Matched Donors</h3>
                <div className="overflow-x-auto">
                    {matches.length > 0 ? (
                        <table className="w-full text-sm text-left text-slate-500">
                            <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Donor Name</th>
                                    <th scope="col" className="px-6 py-3">Status</th>
                                    <th scope="col" className="px-6 py-3 text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {matches.map((match) => {
                                    const donor = match.donorId as User;
                                    return donor && (
                                    <tr key={match._id} className="bg-white border-b">
                                        <td className="px-6 py-4 font-medium text-slate-900">{donor.name}</td>
                                        <td className="px-6 py-4">
                                            {getStatusComponent(match.status)}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            { match.status === MatchStatus.AWAITING_RECIPIENT_APPROVAL ? (
                                                <div className="flex justify-center space-x-2">
                                                    <button onClick={() => handleAccept(match)} className="px-3 py-1 text-xs font-medium text-white bg-green-600 rounded-md hover:bg-green-700">Accept</button>
                                                    <button onClick={() => handleDecline(match._id)} className="px-3 py-1 text-xs font-medium text-white bg-red-600 rounded-md hover:bg-red-700">Decline</button>
                                                </div>
                                            ) : match.status === MatchStatus.AWAITING_CONFIRMATION ? (
                                                <div className="flex justify-center space-x-2">
                                                    <button onClick={() => handleViewContact(donor)} className="px-3 py-1 text-xs font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">View Contact</button>
                                                    <button onClick={() => handleConfirmDonation(match._id)} className="px-3 py-1 text-xs font-medium text-white bg-green-600 rounded-md hover:bg-green-700">Confirm Donation</button>
                                                    <button onClick={() => handleCancelDonation(match._id)} className="px-3 py-1 text-xs font-medium text-slate-700 bg-slate-200 rounded-md hover:bg-slate-300">Cancel</button>
                                                </div>
                                            ) : match.status === MatchStatus.DONATION_COMPLETED ? (
                                                 <button onClick={() => handleViewContact(donor)} className="px-3 py-1 text-xs font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">View Contact</button>
                                            ) : (
                                                <span className="text-slate-400">—</span>
                                            )}
                                        </td>
                                    </tr>
                                )})}
                            </tbody>
                        </table>
                    ) : (
                        <p className="text-center text-slate-500 py-4">No donors have been matched yet. The system is actively searching.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RecipientDashboard;
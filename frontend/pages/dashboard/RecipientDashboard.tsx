import React, { useState, useContext, useMemo, useEffect } from 'react';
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

    const fetchMatches = async () => {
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
    };

    useEffect(() => {
        fetchMatches();
    }, [context?.token]);

    const updateMatchStatus = async (matchId: string, status: MatchStatus) => {
        if(!context?.token) return;
        try {
            const res = await fetch(`${API_URL}/matches/${matchId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'x-auth-token': context.token },
                body: JSON.stringify({ status })
            });
            if(res.ok) {
                const updatedMatch = await res.json();
                setMatches(prev => prev.map(m => m._id === matchId ? updatedMatch : m));
            }
        } catch(err) {
            console.error("Failed to update match status", err);
        }
    }

    const handleAccept = (matchId: string) => {
        updateMatchStatus(matchId, MatchStatus.MUTUALLY_ACCEPTED);
    };

    const handleDecline = (matchId: string) => {
        updateMatchStatus(matchId, MatchStatus.RECIPIENT_DECLINED);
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
            case MatchStatus.MUTUALLY_ACCEPTED:
                return <span className={`${baseClasses} bg-green-100 text-green-800`}>Mutually Accepted</span>;
            case MatchStatus.RECIPIENT_DECLINED:
                return <span className={`${baseClasses} bg-red-100 text-red-800`}>You Declined</span>;
            case MatchStatus.DONOR_DECLINED:
                return <span className={`${baseClasses} bg-red-100 text-red-800`}>Donor Declined</span>;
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
                        <p className="text-sm text-slate-500">Contact details have been unlocked upon mutual acceptance.</p>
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
                        <p className="text-2xl font-bold text-brand-red-600 mt-1">Active - Searching</p>
                        <p className="text-sm text-slate-500 mt-1">
                            Request for <span className="font-medium">{recipient.bloodGroup}</span> blood at <span className="font-medium">{recipient.hospitalName}</span>
                        </p>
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
                                {matches.map(({_id, status, donorId}) => {
                                    const donor = donorId as User;
                                    return donor && (
                                    <tr key={_id} className="bg-white border-b">
                                        <td className="px-6 py-4 font-medium text-slate-900">{donor.name}</td>
                                        <td className="px-6 py-4">
                                            {getStatusComponent(status)}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            { status === MatchStatus.AWAITING_RECIPIENT_APPROVAL ? (
                                                <div className="flex justify-center space-x-2">
                                                    <button onClick={() => handleAccept(_id)} className="px-3 py-1 text-xs font-medium text-white bg-green-600 rounded-md hover:bg-green-700">Accept</button>
                                                    <button onClick={() => handleDecline(_id)} className="px-3 py-1 text-xs font-medium text-white bg-red-600 rounded-md hover:bg-red-700">Decline</button>
                                                </div>
                                            ) : status === MatchStatus.MUTUALLY_ACCEPTED ? (
                                                <button onClick={() => handleViewContact(donor)} className="px-3 py-1 text-xs font-medium text-white bg-brand-red-600 rounded-md hover:bg-brand-red-700">View Contact</button>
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

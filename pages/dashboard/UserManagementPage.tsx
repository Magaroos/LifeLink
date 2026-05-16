import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../../context/AppContext';
import { Role, User } from '../../types';
import { DocumentDownloadIcon } from '../../assets/icons';

const API_URL = 'http://localhost:5000/api';

const UserManagementPage: React.FC = () => {
    const context = useContext(AppContext);
    const [users, setUsers] = useState<User[]>([]);

    const fetchUsers = async () => {
      if (context?.token) {
        try {
          const res = await fetch(`${API_URL}/users`, { headers: { 'x-auth-token': context.token } });
          if (res.ok) {
            const allUsers = await res.json();
            setUsers(allUsers.filter((u: User) => u.role !== Role.ADMIN).sort((a:User, b:User) => a.name.localeCompare(b.name)));
          }
        } catch (error) {
          console.error("Failed to fetch users", error);
        }
      }
    };

    useEffect(() => {
        fetchUsers();
    }, [context?.token]);

    const handleToggleBlock = async (userId: string) => {
        if (!context?.token) return;
        try {
            const res = await fetch(`${API_URL}/users/${userId}/toggle-block`, { 
                method: 'PUT',
                headers: { 'x-auth-token': context.token } 
            });
            if (res.ok) {
                // Refresh user list after action
                fetchUsers();
            }
        } catch(err) {
            console.error('Failed to toggle block status', err);
        }
    };
    
    const handleExport = () => {
        const headers = ["ID", "Name", "Email", "Role", "City", "Phone", "Age", "Sex", "Blood Group", "Last Login", "Status", "Last Donation Date"];
        
        const csvContent = [
            headers.join(','),
            ...users.map(user => [
                user._id,
                `"${user.name}"`,
                user.email,
                user.role,
                `"${user.city}"`,
                user.phone,
                user.age,
                user.sex,
                user.bloodGroup,
                new Date(user.lastLogin).toISOString(),
                user.isBlocked ? 'Blocked' : 'Active',
                user.lastDonationDate ? new Date(user.lastDonationDate).toISOString().split('T')[0] : 'N/A'
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'lifelink_users.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-4">
                 <h3 className="text-lg font-semibold text-slate-800">User Management</h3>
                 <button 
                    onClick={handleExport}
                    className="flex items-center px-4 py-2 text-sm font-medium text-white bg-brand-red-600 border border-transparent rounded-md hover:bg-brand-red-700 transition-colors duration-200"
                 >
                    <DocumentDownloadIcon className="h-5 w-5 mr-2" />
                    Export All Users
                 </button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-slate-500">
                    <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                        <tr>
                            <th scope="col" className="px-6 py-3">Name</th>
                            <th scope="col" className="px-6 py-3">Role</th>
                            <th scope="col" className="px-6 py-3">City</th>
                            <th scope="col" className="px-6 py-3">Last Login</th>
                            <th scope="col" className="px-6 py-3">Status</th>
                            <th scope="col" className="px-6 py-3 text-center">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user._id} className="bg-white border-b">
                                <th scope="row" className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">{user.name}</th>
                                <td className="px-6 py-4">{user.role}</td>
                                <td className="px-6 py-4">{user.city}</td>
                                <td className="px-6 py-4">{new Date(user.lastLogin).toLocaleDateString()}</td>
                                <td className="px-6 py-4">
                                    {user.isBlocked ? (
                                        <span className="bg-red-100 text-red-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full">Blocked</span>
                                    ) : (
                                        <span className="bg-green-100 text-green-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full">Active</span>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <button onClick={() => handleToggleBlock(user._id)} className={`px-3 py-1 text-xs font-medium text-white rounded-md ${user.isBlocked ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}>
                                        {user.isBlocked ? 'Unblock' : 'Block'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default UserManagementPage;
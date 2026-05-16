import React, { useContext } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BloodDropIcon, DashboardIcon, UsersIcon, LogoutIcon, HeartIcon, ClipboardListIcon } from '../../assets/icons';
import { AppContext } from '../../context/AppContext';
import { Role } from '../../types';

const Sidebar: React.FC = () => {
    const location = useLocation();
    const context = useContext(AppContext);
    const navigate = useNavigate();

    const currentRole = context?.loggedInUser?.role;

    const getLinkClass = (path: string) => {
        // Special case for admin index route
        if (location.pathname === '/dashboard' && path === '/dashboard/admin') {
             return 'bg-brand-red-100 text-brand-red-700';
        }
        return location.pathname === path
            ? 'bg-brand-red-100 text-brand-red-700'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900';
    };

    const handleLogout = (e: React.MouseEvent) => {
        e.preventDefault();
        context?.logout();
        navigate('/');
    };
    
    const adminLinks = [
        { to: '/dashboard/admin', text: 'Overview', icon: DashboardIcon },
        { to: '/dashboard/user-management', text: 'User Management', icon: UsersIcon }
    ];
    const donorLinks = [{ to: '/dashboard/donor', text: 'My Dashboard', icon: HeartIcon }];
    const recipientLinks = [{ to: '/dashboard/recipient', text: 'My Dashboard', icon: ClipboardListIcon }];

    const getLinksForRole = () => {
        switch (currentRole) {
            case Role.ADMIN: return adminLinks;
            case Role.DONOR: return donorLinks;
            case Role.RECIPIENT: return recipientLinks;
            default: return [];
        }
    };
    
    return (
        <div className="flex flex-col h-full bg-white shadow-lg w-64">
            <div className="flex items-center h-16 px-6 border-b">
                <BloodDropIcon className="h-8 w-8 text-brand-red-600" />
                <span className="ml-3 text-xl font-bold text-slate-800">LIFELINK</span>
            </div>
            <nav className="flex-1 px-4 py-6 space-y-2">
                <p className="px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Menu</p>
                {getLinksForRole().map(link => (
                    <NavLink
                        key={link.to}
                        to={link.to}
                        className={`flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors duration-200 ${getLinkClass(link.to)}`}
                    >
                        <link.icon className="h-5 w-5 mr-3" />
                        <span>{link.text}</span>
                    </NavLink>
                ))}
            </nav>
            <div className="px-4 py-4 border-t">
                <a
                    href="#"
                    onClick={handleLogout}
                    className="flex items-center px-4 py-2.5 text-sm font-medium rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                >
                    <LogoutIcon className="h-5 w-5 mr-3" />
                    <span>Logout</span>
                </a>
            </div>
        </div>
    );
};

export default Sidebar;
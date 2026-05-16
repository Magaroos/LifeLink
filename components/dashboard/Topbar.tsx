import React, { useState, useContext, useMemo } from 'react';
import { UserCircleIcon, BellIcon } from '../../assets/icons';
import { AppContext } from '../../context/AppContext';

const Topbar: React.FC<{ title: string }> = ({ title }) => {
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const context = useContext(AppContext);

    const userInfo = context?.loggedInUser;
    
    const unreadCount = useMemo(() => {
        return context?.notifications.filter(n => !n.isRead).length || 0;
    }, [context?.notifications]);

    const handleBellClick = () => {
        setIsNotificationsOpen(!isNotificationsOpen);
        if (!isNotificationsOpen && unreadCount > 0) {
            context?.markNotificationsAsRead();
        }
    }

    return (
        <div className="flex items-center justify-between h-16 px-8 bg-white border-b">
            <h1 className="text-2xl font-semibold text-slate-800 capitalize">{title} Dashboard</h1>
            <div className="flex items-center space-x-6">
                {/* Notifications */}
                <div className="relative">
                    <button onClick={handleBellClick} className="relative text-slate-500 hover:text-slate-700">
                        <BellIcon className="h-6 w-6" />
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 flex h-4 w-4">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-white text-xs items-center justify-center">{unreadCount}</span>
                            </span>
                        )}
                    </button>
                    {isNotificationsOpen && (
                        <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg z-50 border max-h-96 overflow-y-auto">
                            <div className="p-4 border-b">
                                <h4 className="text-sm font-semibold text-slate-800">Notifications</h4>
                            </div>
                            {context?.notifications && context.notifications.length > 0 ? (
                                <ul>
                                    {context.notifications.map(notification => (
                                        <li key={notification._id} className="border-b last:border-b-0">
                                            <div className="px-4 py-3 hover:bg-slate-50">
                                                <p className="text-sm text-slate-600">{notification.message}</p>
                                                <p className="text-xs text-slate-400 mt-1">{new Date(notification.createdAt).toLocaleString()}</p>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-slate-500 text-center py-8">No notifications yet.</p>
                            )}
                        </div>
                    )}
                </div>

                {/* Profile Display */}
                <div className="flex items-center space-x-2">
                    <UserCircleIcon className="h-9 w-9 text-slate-500" />
                    <div className="text-left hidden md:block">
                        <p className="text-sm font-medium text-slate-700">{userInfo?.name}</p>
                        <p className="text-xs text-slate-500">{userInfo?.email}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Topbar;
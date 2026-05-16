import React, { useContext } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { AppContext } from '../../context/AppContext';

const DashboardLayout: React.FC = () => {
    const context = useContext(AppContext);
    const title = context?.loggedInUser?.role.toString() || 'Dashboard';

    return (
        <div className="flex h-screen bg-slate-100">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
                <Topbar title={title} />
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-100 p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
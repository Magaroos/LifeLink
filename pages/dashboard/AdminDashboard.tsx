import React, { useContext, useEffect, useState, useMemo } from 'react';
import StatCard from '../../components/dashboard/StatCard';
import { UsersIcon, BloodDropIcon, CheckCircleIcon } from '../../assets/icons';
import { Role, User, Match, BloodGroupData, DonorsByCityData, MatchStatus } from '../../types';
import BloodGroupPieChart from '../../components/dashboard/BloodGroupPieChart';
import DonorsByCityBarChart from '../../components/dashboard/DonorsByCityBarChart';
import { AppContext } from '../../context/AppContext';

const API_URL = 'http://localhost:5000/api';

const AdminDashboard: React.FC = () => {
  const context = useContext(AppContext);
  const [users, setUsers] = useState<User[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      if (context?.token) {
        try {
          const usersRes = await fetch(`${API_URL}/users`, { headers: { 'x-auth-token': context.token } });
          const matchesRes = await fetch(`${API_URL}/matches`, { headers: { 'x-auth-token': context.token } });
          if (usersRes.ok) setUsers(await usersRes.json());
          if (matchesRes.ok) setMatches(await matchesRes.json());
        } catch (error) {
          console.error("Failed to fetch admin data", error);
        }
      }
    };
    fetchData();
  }, [context?.token]);

  const { stats, bloodGroupData, donorsByCityData } = useMemo(() => {
    const totalUsers = users.filter(u => u.role !== Role.ADMIN).length;
    const totalDonors = users.filter(u => u.role === Role.DONOR).length;
    const completedDonations = matches.filter(m => m.status === MatchStatus.DONATION_COMPLETED).length;

    const bgData = users.reduce((acc, user) => {
        if (user.role === Role.DONOR) {
            const group = user.bloodGroup;
            acc[group] = (acc[group] || 0) + 1;
        }
        return acc;
    }, {} as {[key: string]: number});
    
    const pieChartData: BloodGroupData[] = Object.keys(bgData).map(key => ({ name: key, value: bgData[key] }));

    const cityData = users.reduce((acc, user) => {
        if (user.role === Role.DONOR) {
            const city = user.city;
            acc[city] = (acc[city] || 0) + 1;
        }
        return acc;
    }, {} as {[key: string]: number});

    const barChartData: DonorsByCityData[] = Object.keys(cityData).map(key => ({ city: key, donors: cityData[key] }));

    return {
      stats: { totalUsers, totalDonors, completedDonations },
      bloodGroupData: pieChartData,
      donorsByCityData: barChartData,
    };
  }, [users, matches]);

  return (
    <div className="space-y-8">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard 
          icon={<UsersIcon />}
          title="Total Users"
          value={stats.totalUsers?.toString() || '0'}
          changeType="increase"
        />
        <StatCard 
          icon={<BloodDropIcon />}
          title="Total Donors"
          value={stats.totalDonors?.toString() || '0'}
          changeType="increase"
        />
        <StatCard 
          icon={<CheckCircleIcon />}
          title="Completed Donations"
          value={stats.completedDonations?.toString() || '0'}
          changeType="increase"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <BloodGroupPieChart data={bloodGroupData} />
        <DonorsByCityBarChart data={donorsByCityData} />
      </div>

    </div>
  );
};

export default AdminDashboard;
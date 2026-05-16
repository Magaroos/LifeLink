import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DonorsByCityData } from '../../types';

interface DonorsByCityBarChartProps {
  data: DonorsByCityData[];
}

const DonorsByCityBarChart: React.FC<DonorsByCityBarChartProps> = ({ data }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-md h-96">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Donors per City</h3>
        <ResponsiveContainer width="100%" height="100%">
            <BarChart
                data={data}
                margin={{
                    top: 5, right: 30, left: 20, bottom: 5,
                }}
            >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="city" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="donors" fill="#c81818" />
            </BarChart>
        </ResponsiveContainer>
    </div>
  );
};

export default DonorsByCityBarChart;
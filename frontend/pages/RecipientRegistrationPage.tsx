import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { BloodGroup, Role } from '../types';
import { EyeIcon, EyeSlashIcon } from '../assets/icons';
import { AppContext } from '../context/AppContext';

const API_URL = 'http://localhost:5000/api';

const RecipientRegistrationPage: React.FC = () => {
    const [formData, setFormData] = useState({
        name: '',
        age: '',
        sex: 'Male',
        bloodGroup: BloodGroup.A_POSITIVE,
        city: '',
        phone: '',
        hospitalName: '',
        hospitalAddress: '',
        email: '',
        password: '',
    });
    const [errors, setErrors] = useState<{[key: string]: string}>({});
    const [showPassword, setShowPassword] = useState(false);

    const context = useContext(AppContext);
    const navigate = useNavigate();

    const validate = () => {
        const newErrors: {[key: string]: string} = {};
        if (!formData.name.trim() || !/^[a-zA-Z\s]+$/.test(formData.name)) newErrors.name = 'Patient name must contain only letters and spaces.';
        if (!formData.age || +formData.age < 0) newErrors.age = 'Age must be a positive number.';
        if (!formData.city.trim()) newErrors.city = 'City is required.';
        if (!/^\d{10}$/.test(formData.phone)) newErrors.phone = 'Phone number must be exactly 10 digits.';
        if (!formData.hospitalName.trim()) newErrors.hospitalName = 'Hospital name is required.';
        if (!formData.hospitalAddress.trim()) newErrors.hospitalAddress = 'Hospital address is required.';
        if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email address is invalid.';
        if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters.';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };
    
    const handlePhoneInput = (e: React.FormEvent<HTMLInputElement>) => {
        const target = e.target as HTMLInputElement;
        target.value = target.value.replace(/[^0-9]/g, '');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (validate()) {
             const newUserPayload = {
                ...formData,
                role: Role.RECIPIENT,
                age: +formData.age,
            };

            try {
                const response = await fetch(`${API_URL}/auth/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newUserPayload),
                });

                const data = await response.json();

                if (!response.ok) {
                    setErrors({ email: data.msg || 'Registration failed.' });
                    return;
                }

                context?.login(data.user, data.token);
                navigate('/dashboard/recipient', { replace: true });

            } catch (err) {
                setErrors({ form: 'Server error. Please try again later.' });
            }
        }
    };

    return (
        <AuthLayout title="Create a Recipient Account">
            <form className="space-y-4" onSubmit={handleSubmit}>
                 <div>
                    <label htmlFor="name" className="block text-sm font-medium text-slate-700">Patient Full Name</label>
                    <input id="name" type="text" value={formData.name} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red-500 focus:border-brand-red-500 sm:text-sm" />
                    {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
                </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="age" className="block text-sm font-medium text-slate-700">Age</label>
                        <input id="age" type="number" value={formData.age} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red-500 focus:border-brand-red-500 sm:text-sm" />
                        {errors.age && <p className="text-xs text-red-600 mt-1">{errors.age}</p>}
                    </div>
                    <div>
                        <label htmlFor="sex" className="block text-sm font-medium text-slate-700">Sex</label>
                        <select id="sex" value={formData.sex} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red-500 focus:border-brand-red-500 sm:text-sm">
                            <option>Male</option>
                            <option>Female</option>
                            <option>Other</option>
                        </select>
                    </div>
                </div>
                <div>
                    <label htmlFor="bloodGroup" className="block text-sm font-medium text-slate-700">Needed Blood Group</label>
                    <select id="bloodGroup" value={formData.bloodGroup} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red-500 focus:border-brand-red-500 sm:text-sm">
                        {Object.values(BloodGroup).map(group => <option key={group} value={group}>{group}</option>)}
                    </select>
                </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="city" className="block text-sm font-medium text-slate-700">City / Place</label>
                        <input id="city" type="text" value={formData.city} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red-500 focus:border-brand-red-500 sm:text-sm" />
                        {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city}</p>}
                    </div>
                    <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-slate-700">Phone Number</label>
                        <input id="phone" type="tel" maxLength={10} onInput={handlePhoneInput} value={formData.phone} onChange={handleChange} required title="Phone number should be 10 digits" className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red-500 focus:border-brand-red-500 sm:text-sm" />
                        {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
                    </div>
                </div>
                 <div>
                    <label htmlFor="hospitalName" className="block text-sm font-medium text-slate-700">Hospital Name</label>
                    <input id="hospitalName" type="text" value={formData.hospitalName} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red-500 focus:border-brand-red-500 sm:text-sm" />
                    {errors.hospitalName && <p className="text-xs text-red-600 mt-1">{errors.hospitalName}</p>}
                </div>
                <div>
                    <label htmlFor="hospitalAddress" className="block text-sm font-medium text-slate-700">Hospital Address</label>
                    <input id="hospitalAddress" type="text" value={formData.hospitalAddress} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red-500 focus:border-brand-red-500 sm:text-sm" />
                    {errors.hospitalAddress && <p className="text-xs text-red-600 mt-1">{errors.hospitalAddress}</p>}
                </div>
                 <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-700">Email address</label>
                    <input id="email" type="email" value={formData.email} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red-500 focus:border-brand-red-500 sm:text-sm" />
                    {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
                </div>
                <div>
                    <label htmlFor="password" className="block text-sm font-medium text-slate-700">Password</label>
                    <div className="mt-1 relative">
                        <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            value={formData.password}
                            onChange={handleChange}
                            required
                            className="block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red-500 focus:border-brand-red-500 sm:text-sm"
                        />
                         <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5"
                            aria-label="Toggle password visibility"
                        >
                            {showPassword ? <EyeSlashIcon className="h-5 w-5 text-gray-500" /> : <EyeIcon className="h-5 w-5 text-gray-500" />}
                        </button>
                    </div>
                     {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password}</p>}
                </div>
                 {errors.form && <p className="text-sm text-red-600">{errors.form}</p>}
                <div>
                    <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-red-600 hover:bg-brand-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-red-500">
                        Register
                    </button>
                </div>
            </form>
             <div className="text-sm text-center mt-4">
                <Link to="/login" className="font-medium text-brand-red-600 hover:text-brand-red-500">
                    Already have an account? Sign in
                </Link>
            </div>
        </AuthLayout>
    );
};

export default RecipientRegistrationPage;

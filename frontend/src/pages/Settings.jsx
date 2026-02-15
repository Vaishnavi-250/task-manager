import { useState, useEffect } from 'react';
import axios from 'axios';
import { User, Mail, FileText, Save, CheckCircle, Palette } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function Settings() {
    const { primaryColor, setPrimaryColor, colorPresets } = useTheme();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        bio: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('/api/auth/me', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setFormData({
                name: res.data.name,
                email: res.data.email,
                bio: res.data.bio || ''
            });
        } catch (error) {
            console.error("Error fetching profile", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage({ type: '', text: '' });

        try {
            const token = localStorage.getItem('token');
            await axios.put('/api/auth/profile', {
                name: formData.name,
                bio: formData.bio
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMessage({ type: 'success', text: 'Profile updated successfully!' });

            // Update local user data if needed
            const user = JSON.parse(localStorage.getItem('user'));
            localStorage.setItem('user', JSON.stringify({ ...user, name: formData.name, bio: formData.bio }));

        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to update profile. Please try again.' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8">Loading profile...</div>;

    return (
        <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Settings</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-2">Manage your profile and account preferences.</p>
            </div>

            <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden transition-colors">
                <div className="p-8 space-y-6">
                    {message.text && (
                        <div className={`p-4 rounded-xl flex items-center gap-3 animate-in zoom-in duration-300 ${message.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border border-green-100 dark:border-green-900/50' : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-100 dark:border-red-900/50'
                            }`}>
                            {message.type === 'success' && <CheckCircle size={20} />}
                            <span className="text-sm font-medium">{message.text}</span>
                        </div>
                    )}

                    <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-6">
                            {/* Name Input */}
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <User size={14} /> Full Name
                                </label>
                                <input
                                    type="text"
                                    className="w-full bg-gray-50 dark:bg-gray-800/50 border border-transparent focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-indigo-500 transition-all rounded-xl px-4 py-3 text-gray-900 dark:text-white outline-none"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>

                            {/* Email Input (Read only) */}
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <Mail size={14} /> Email Address
                                </label>
                                <input
                                    type="email"
                                    className="w-full bg-gray-100 dark:bg-gray-800 border border-transparent text-gray-500 dark:text-gray-400 cursor-not-allowed rounded-xl px-4 py-3 outline-none"
                                    value={formData.email}
                                    disabled
                                />
                                <p className="text-[10px] text-gray-400 dark:text-gray-500 italic">Email cannot be changed at this time.</p>
                            </div>

                            {/* Bio Input */}
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <FileText size={14} /> Bio
                                </label>
                                <textarea
                                    className="w-full bg-gray-50 dark:bg-gray-800/50 border border-transparent focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-indigo-500 transition-all min-h-[120px] resize-none py-4 px-4 rounded-xl text-gray-900 dark:text-white outline-none"
                                    placeholder="Tell us a bit about yourself..."
                                    value={formData.bio}
                                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800 flex justify-end px-8 transition-colors">
                    <button
                        type="submit"
                        disabled={saving}
                        className="btn btn-primary flex items-center gap-2 px-8 py-3 rounded-xl shadow-lg active:scale-95 transition-all disabled:opacity-50"
                    >
                        {saving ? "Saving..." : <><Save size={18} /> Save Profile</>}
                    </button>
                </div>
            </form>

            {/* Theme Customization */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-8 space-y-6 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                    <Palette size={20} className="text-primary" />
                    <h3 className="font-bold text-gray-900 dark:text-white">Theme Customization</h3>
                </div>

                <div className="space-y-4">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Choose your workspace's primary accent color.</p>
                    <div className="flex flex-wrap gap-4">
                        {Object.entries(colorPresets).map(([name, colors]) => (
                            <button
                                key={name}
                                onClick={() => setPrimaryColor(colors.primary)}
                                className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all active:scale-90 ${primaryColor === colors.primary
                                    ? 'ring-4 ring-offset-4 ring-offset-white dark:ring-offset-gray-950 ring-primary shadow-lg scale-110'
                                    : 'hover:scale-105'
                                    }`}
                                style={{ backgroundColor: colors.primary }}
                                title={name.charAt(0).toUpperCase() + name.slice(1)}
                            >
                                {primaryColor === colors.primary && <CheckCircle className="text-white" size={24} />}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="bg-red-50/50 dark:bg-red-950/10 rounded-2xl border border-red-100 dark:border-red-900/30 p-8 flex justify-between items-center transition-colors">
                <div>
                    <h4 className="text-sm font-bold text-red-900 dark:text-red-400">Danger Zone</h4>
                    <p className="text-xs text-red-700/70 dark:text-red-500/50 mt-1">Once you delete your account, there is no going back.</p>
                </div>
                <button className="px-4 py-2 bg-white dark:bg-gray-900 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900 text-xs font-bold rounded-xl hover:bg-red-600 hover:text-white transition-all active:scale-95">
                    Delete Account
                </button>
            </div>
        </div>
    );
}

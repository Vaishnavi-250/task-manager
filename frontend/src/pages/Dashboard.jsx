import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Plus, Folder, Clock, CheckCircle, MoreVertical } from 'lucide-react';
import StatCard from '../components/StatCard';

export default function Dashboard() {
    const [projects, setProjects] = useState([]);
    const [stats, setStats] = useState({ totalProjects: 0, pendingTasks: 0, completedTasks: 0 });
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [newProjectName, setNewProjectName] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            const [projectsRes, statsRes] = await Promise.all([
                axios.get('/api/projects', { headers }),
                axios.get('/api/projects/stats', { headers })
            ]);

            setProjects(projectsRes.data);
            setStats(statsRes.data);
        } catch (error) {
            console.error("Error fetching data", error);
        } finally {
            setLoading(false);
        }
    };

    const createProject = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post('/api/projects', { name: newProjectName }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setShowModal(false);
            setNewProjectName('');
            fetchData();
        } catch (error) {
            console.error("Error creating project", error);
        }
    };

    return (
        <div className="space-y-8">
            {/* Stats Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="Total Projects"
                    value={stats.totalProjects}
                    icon={Folder}
                    color="bg-blue-500"
                    trend=""
                />
                <StatCard
                    title="Pending Tasks"
                    value={stats.pendingTasks}
                    icon={Clock}
                    color="bg-orange-500"
                    trend=""
                />
                <StatCard
                    title="Completed"
                    value={stats.completedTasks}
                    icon={CheckCircle}
                    color="bg-green-500"
                    trend=""
                />
            </div>

            {/* Projects Section */}
            <div>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Your Projects</h2>
                    <button
                        onClick={() => setShowModal(true)}
                        className="btn btn-primary flex items-center gap-2 shadow-lg shadow-blue-500/20"
                    >
                        <Plus size={18} /> New Project
                    </button>
                </div>

                {loading ? (
                    <div>Loading...</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {projects.map((project) => (
                            <Link to={`/project/${project._id}`} key={project._id} className="group bg-white dark:bg-gray-900 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 hover:shadow-md transition-all hover:-translate-y-1">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-primary dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                        <Folder size={24} />
                                    </div>
                                    <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                                        <MoreVertical size={20} />
                                    </button>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{project.name}</h3>
                                <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 line-clamp-2">
                                    {project.description || "Manage your project tasks and collaborate with your team."}
                                </p>

                                <div className="flex items-center -space-x-2 mb-4">
                                    {/* Fake avatars for members */}
                                    {[...Array(3)].map((_, i) => (
                                        <div key={i} className={`w-8 h-8 rounded-full border-2 border-white dark:border-gray-900 flex items-center justify-center text-xs font-bold text-white ${['bg-red-400', 'bg-blue-400', 'bg-green-400'][i]}`}>
                                            {['A', 'C', 'J'][i]}
                                        </div>
                                    ))}
                                    <div className="w-8 h-8 rounded-full border-2 border-white dark:border-gray-900 bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-xs text-gray-500 dark:text-gray-400">
                                        +2
                                    </div>
                                </div>

                                <div className="flex justify-between text-xs text-gray-400 dark:text-gray-500 border-t dark:border-gray-800 pt-4">
                                    <span>Updated 2h ago</span>
                                    <span>{project.members?.length} Members</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            {/* Create Project Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-gray-900 rounded-xl p-8 w-full max-w-md shadow-2xl border border-gray-100 dark:border-gray-800 scale-in-center">
                        <h3 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Create New Project</h3>
                        <form onSubmit={createProject}>
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Project Name</label>
                                <input
                                    type="text"
                                    className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                    placeholder="e.g. Website Redesign"
                                    value={newProjectName}
                                    onChange={(e) => setNewProjectName(e.target.value)}
                                    required
                                    autoFocus
                                />
                            </div>
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-6 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold text-sm hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2.5 rounded-xl bg-primary text-white font-bold text-sm hover:bg-blue-600 transition-all shadow-lg shadow-blue-500/20 active:scale-95"
                                >
                                    Create Project
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

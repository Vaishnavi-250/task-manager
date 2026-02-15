import { useState, useEffect } from 'react';
import axios from 'axios';
import { CheckCircle, Clock, AlertCircle } from 'lucide-react';

export default function MyTasks() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMyTasks();
    }, []);

    const fetchMyTasks = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('/api/tasks/my-tasks', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTasks(res.data);
        } catch (error) {
            console.error("Error fetching tasks", error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Done': return 'bg-green-100 text-green-700';
            case 'In Progress': return 'bg-blue-100 text-blue-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    const getPriorityIcon = (priority) => {
        switch (priority) {
            case 'High': return <AlertCircle size={16} className="text-red-500" />;
            case 'Medium': return <Clock size={16} className="text-orange-500" />;
            default: return <CheckCircle size={16} className="text-blue-500" />;
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">My Tasks</h2>

            {loading ? (
                <div>Loading...</div>
            ) : tasks.length === 0 ? (
                <div className="text-center py-10 text-gray-500">
                    You have no tasks assigned.
                </div>
            ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
                            <tr>
                                <th className="p-4">Task</th>
                                <th className="p-4">Project</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Priority</th>
                                <th className="p-4">Due Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {tasks.map((task) => (
                                <tr key={task._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="p-4 font-medium text-gray-900">{task.title}</td>
                                    <td className="p-4 text-gray-500">{task.project?.name || 'Unknown'}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                                            {task.status}
                                        </span>
                                    </td>
                                    <td className="p-4 flex items-center gap-2">
                                        {getPriorityIcon(task.priority)}
                                        <span className="text-sm text-gray-600">{task.priority}</span>
                                    </td>
                                    <td className="p-4 text-gray-500 text-sm">
                                        {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '-'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

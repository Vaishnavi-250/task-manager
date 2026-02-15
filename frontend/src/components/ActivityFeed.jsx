import { useState, useEffect } from 'react';
import axios from 'axios';
import { formatDistanceToNow } from 'date-fns';
import {
    PlusCircle,
    ArrowRightCircle,
    MessageCircle,
    UserPlus,
    Trash2,
    Settings,
    Clock
} from 'lucide-react';

const icons = {
    'TASK_CREATED': <PlusCircle className="text-green-500" size={16} />,
    'TASK_MOVED': <ArrowRightCircle className="text-blue-500" size={16} />,
    'TASK_UPDATED': <Settings className="text-gray-500" size={16} />,
    'TASK_DELETED': <Trash2 className="text-red-500" size={16} />,
    'COMMENT_ADDED': <MessageCircle className="text-primary" size={16} />,
    'MEMBER_ADDED': <UserPlus className="text-purple-500" size={16} />,
    'PROJECT_CREATED': <PlusCircle className="text-blue-700" size={16} />,
};

export default function ActivityFeed({ projectId }) {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (projectId) fetchActivity();
    }, [projectId]);

    const fetchActivity = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`/api/projects/${projectId}/activity`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setActivities(res.data);
        } catch (error) {
            console.error("Error fetching activity", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-4 text-xs text-gray-400">Loading history...</div>;

    if (activities.length === 0) return (
        <div className="p-8 text-center">
            <Clock size={32} className="mx-auto text-gray-200 mb-2" />
            <p className="text-sm text-gray-400">No activity recorded yet.</p>
        </div>
    );

    return (
        <div className="space-y-6">
            {activities.map((item) => (
                <div key={item._id} className="flex gap-3 relative">
                    {/* Line connection */}
                    <div className="absolute left-4 top-8 bottom-[-24px] w-px bg-gray-100 dark:bg-gray-800 last:hidden" />

                    <div className="relative z-10 w-8 h-8 rounded-full bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm flex items-center justify-center flex-shrink-0">
                        {icons[item.action] || <Clock size={16} />}
                    </div>

                    <div className="flex-1 pt-0.5">
                        <div className="flex justify-between items-start mb-0.5">
                            <span className="text-xs font-bold text-gray-900 dark:text-white">{item.user?.name}</span>
                            <span className="text-[10px] text-gray-400 dark:text-gray-500">{formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}</span>
                        </div>
                        <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
                            {item.details}
                        </p>
                        {item.task && (
                            <div className="mt-1 flex items-center gap-1 text-[10px] font-medium text-primary bg-primary/10 dark:bg-primary/20 w-fit px-1.5 py-0.5 rounded transition-colors">
                                <span>Task:</span>
                                <span className="truncate max-w-[150px]">{item.task.title}</span>
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}

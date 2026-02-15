import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import io from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import { DndContext, DragOverlay, useDraggable, useDroppable, pointerWithin } from '@dnd-kit/core';
import clsx from 'clsx';
import TaskDetailsModal from '../components/TaskDetailsModal';
import ActivityFeed from '../components/ActivityFeed';
import CalendarView from '../components/CalendarView';
import { History, LayoutGrid, Calendar, Plus, MoreHorizontal, Clock as ClockIcon, X } from 'lucide-react';

function TaskCard({ task, isDragging }) {
    const { attributes, listeners, setNodeRef, transform } = useDraggable({
        id: task._id,
        data: { status: task.status }
    });

    const isDraggingCard = transform !== null;

    const style = transform ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    } : undefined;

    const priorityColor = {
        'High': 'bg-red-100 text-red-700',
        'Medium': 'bg-yellow-100 text-yellow-700',
        'Low': 'bg-green-100 text-green-700'
    }[task.priority] || 'bg-gray-100 text-gray-700';

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...listeners}
            {...attributes}
            onClick={(e) => {
                // Previne deschiderea modalului dacă tragem cardul sau facem click pe butonul de meniu
                if (!transform) {
                    window.dispatchEvent(new CustomEvent('openTaskDetails', { detail: task }));
                }
            }}
            className={clsx(
                "bg-white dark:bg-gray-900 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 group cursor-grab active:cursor-grabbing hover:border-primary/50 transition-all",
                isDragging && "opacity-50"
            )}
        >
            <div className="flex justify-between items-start mb-2">
                <span className={clsx("text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide", priorityColor)}>
                    {task.priority || 'Medium'}
                </span>
                <button
                    onClick={(e) => { e.stopPropagation(); }}
                    className="text-gray-400 opacity-0 group-hover:opacity-100 hover:text-gray-600"
                >
                    <MoreHorizontal size={14} />
                </button>
            </div>
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">{task.title}</h4>

            <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400 mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-1">
                    <div className="w-5 h-5 bg-primary/10 dark:bg-primary/20 text-primary rounded-full flex items-center justify-center font-bold text-[10px]">
                        {task.assignee?.name?.[0] || '?'}
                    </div>
                    <span>{task.assignee?.name || 'Unassigned'}</span>
                </div>
                <div className="flex items-center gap-1 text-[10px]">
                    <ClockIcon size={12} />
                    <span>{task.dueDate ? format(new Date(task.dueDate), 'MMM d') : ''}</span>
                </div>
            </div>
        </div>
    );
}

function DroppableColumn({ status, tasks }) {
    const { setNodeRef } = useDroppable({ id: status });

    return (
        <div ref={setNodeRef} className="flex-1 bg-gray-100/50 dark:bg-gray-900/30 rounded-xl p-4 flex flex-col min-h-[500px]">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-700 dark:text-gray-300 text-sm uppercase tracking-wider">{status}</h3>
                <span className="bg-white dark:bg-gray-800 px-2 py-0.5 rounded text-xs font-bold text-gray-600 dark:text-gray-400 shadow-sm border border-gray-100 dark:border-gray-700">
                    {tasks.length}
                </span>
            </div>

            <div className="space-y-3 flex-1">
                {tasks.map(task => (
                    <TaskCard key={task._id} task={task} />
                ))}
            </div>
        </div>
    );
}

export default function ProjectView() {
    const { id } = useParams();
    const { user } = useAuth();
    const [project, setProject] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [activeTask, setActiveTask] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [showHistory, setShowHistory] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [viewMode, setViewMode] = useState('board');

    const socketRef = useRef();

    useEffect(() => {
        fetchProjectData();
    }, [id]);

    useEffect(() => {
        socketRef.current = io('/', { path: '/socket.io' });
        socketRef.current.emit('joinProject', id);
        socketRef.current.on('task:created', (task) => setTasks(prev => [...prev, task]));
        socketRef.current.on('task:updated', (updatedTask) => {
            setTasks(prev => prev.map(t => t._id === updatedTask._id ? updatedTask : t));
            if (activeTask?._id === updatedTask._id) setActiveTask(updatedTask);
        });
        socketRef.current.on('task:deleted', (taskId) => {
            setTasks(prev => prev.filter(t => t._id !== taskId));
            if (activeTask?._id === taskId) setActiveTask(null);
        });

        const handleOpenDetails = (e) => setSelectedTask(e.detail);
        window.addEventListener('openTaskDetails', handleOpenDetails);

        return () => {
            socketRef.current.disconnect();
            window.removeEventListener('openTaskDetails', handleOpenDetails);
        };
    }, [id]);

    const fetchProjectData = async () => {
        try {
            const token = localStorage.getItem('token');
            const [projRes, tasksRes] = await Promise.all([
                axios.get(`/api/projects/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
                axios.get(`/api/tasks?projectId=${id}`, { headers: { Authorization: `Bearer ${token}` } })
            ]);
            setProject(projRes.data);
            setTasks(tasksRes.data);
        } catch (error) { console.error(error); }
        finally { setLoading(false); }
    };

    const createTask = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post('/api/tasks', {
                title: newTaskTitle,
                projectId: id,
                reporterId: user._id
            }, { headers: { Authorization: `Bearer ${token}` } });
            setShowTaskModal(false);
            setNewTaskTitle('');
        } catch (error) { console.error(error); }
    };

    const updateTaskStatus = async (taskId, newStatus) => {
        try {
            // Optimistic update
            setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status: newStatus } : t));

            const token = localStorage.getItem('token');
            await axios.put(`/api/tasks/${taskId}`, { status: newStatus }, {
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch (error) { fetchProjectData(); } // Revert on error
    };

    const deleteTask = async (taskId) => {
        if (!window.confirm("Are you sure you want to delete this task?")) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`/api/tasks/${taskId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSelectedTask(null);
            setTasks(prev => prev.filter(t => t._id !== taskId));
        } catch (error) {
            console.error("Error deleting task", error);
        }
    };

    const handleDragStart = (event) => {
        setActiveTask(tasks.find(t => t._id === event.active.id));
    };

    const handleDragEnd = (event) => {
        const { active, over } = event;
        setActiveTask(null);

        if (over && active.id && over.id) {
            // over.id should be the status column ID
            const task = tasks.find(t => t._id === active.id);
            if (task && task.status !== over.id) {
                updateTaskStatus(task._id, over.id);
            }
        }
    };

    if (loading) return <div className="p-8">Loading...</div>;
    if (!project) return <div className="p-8">Project not found</div>;

    const columns = ["To Do", "In Progress", "In Review", "Done"];

    return (
        <div className="flex flex-col h-[calc(100vh-8rem)]">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{project.name}</h1>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{project.description || "Manage your project tasks."}</p>
                </div>
                <div className="flex gap-3">
                    <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl mr-2">
                        <button
                            onClick={() => setViewMode('board')}
                            className={clsx("p-2 rounded-lg transition-all", viewMode === 'board' ? "bg-white dark:bg-gray-700 text-primary shadow-sm" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200")}
                            title="Board View"
                        >
                            <LayoutGrid size={18} />
                        </button>
                        <button
                            onClick={() => setViewMode('calendar')}
                            className={clsx("p-2 rounded-lg transition-all", viewMode === 'calendar' ? "bg-white dark:bg-gray-700 text-primary shadow-sm" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200")}
                            title="Calendar View"
                        >
                            <Calendar size={18} />
                        </button>
                    </div>
                    <button
                        onClick={() => setShowHistory(!showHistory)}
                        className={clsx("btn flex items-center gap-2", showHistory ? "bg-primary text-white" : "bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-800")}
                    >
                        <History size={18} /> {showHistory ? "Hide History" : "View History"}
                    </button>
                    <button onClick={() => setShowTaskModal(true)} className="btn btn-primary flex items-center gap-2">
                        <Plus size={18} /> Add Task
                    </button>
                </div>
            </div>

            <div className="flex gap-6 h-full min-h-0 overflow-hidden">
                <div className={clsx("flex-1 transition-all duration-300", showHistory ? "w-2/3" : "w-full")}>
                    {viewMode === 'board' ? (
                        <DndContext
                            onDragStart={handleDragStart}
                            onDragEnd={handleDragEnd}
                            collisionDetection={pointerWithin}
                        >
                            <div className="flex gap-6 h-full overflow-x-auto pb-4">
                                {columns.map(status => (
                                    <DroppableColumn key={status} status={status} tasks={tasks.filter(t => t.status === status)} />
                                ))}
                            </div>

                            <DragOverlay>
                                {activeTask ? <TaskCard task={activeTask} isDragging /> : null}
                            </DragOverlay>
                        </DndContext>
                    ) : (
                        <CalendarView tasks={tasks} onTaskClick={setSelectedTask} />
                    )}
                </div>

                {showHistory && (
                    <div className="w-80 bg-white dark:bg-gray-900 border-l border-gray-100 dark:border-gray-800 p-6 overflow-y-auto animate-in slide-in-from-right duration-300 shadow-[-10px_0_30px_-15px_rgba(0,0,0,0.05)] flex flex-col">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                <History size={18} className="text-gray-400" />
                                Project History
                            </h3>
                            <button onClick={() => setShowHistory(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors">
                                <Plus className="rotate-45" size={18} />
                            </button>
                        </div>
                        <ActivityFeed projectId={id} />
                    </div>
                )}
            </div>

            {selectedTask && (
                <TaskDetailsModal
                    task={selectedTask}
                    onClose={() => setSelectedTask(null)}
                    onTaskDelete={deleteTask}
                />
            )}

            {showTaskModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-gray-900 rounded-xl p-8 w-full max-w-md shadow-2xl border border-gray-100 dark:border-gray-800 scale-in-center">
                        <h3 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Create New Task</h3>
                        <form onSubmit={createTask}>
                            <input
                                type="text"
                                className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary mb-6 transition-all"
                                placeholder="Task Title"
                                value={newTaskTitle}
                                onChange={(e) => setNewTaskTitle(e.target.value)}
                                required
                                autoFocus
                            />
                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowTaskModal(false)}
                                    className="px-6 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold text-sm hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2.5 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary-hover transition-all shadow-lg active:scale-95"
                                >
                                    Create Task
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

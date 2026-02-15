import { useState } from 'react';
import axios from 'axios';
import { Plus, Trash2, CheckCircle, Circle, ListTodo } from 'lucide-react';
import clsx from 'clsx';

export default function Checklist({ task, onTaskUpdate }) {
    const [newSubtask, setNewSubtask] = useState('');
    const [isAdding, setIsAdding] = useState(false);

    const subtasks = task.subtasks || [];
    const completedCount = subtasks.filter(s => s.completed).length;
    const progress = subtasks.length > 0 ? (completedCount / subtasks.length) * 100 : 0;

    const handleAddSubtask = async (e) => {
        e.preventDefault();
        if (!newSubtask.trim()) return;

        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(`/api/tasks/${task._id}/subtasks`, { title: newSubtask }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            onTaskUpdate(res.data);
            setNewSubtask('');
            setIsAdding(false);
        } catch (error) {
            console.error("Error adding subtask", error);
        }
    };

    const toggleSubtask = async (subtaskId) => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.patch(`/api/tasks/${task._id}/subtasks/${subtaskId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            onTaskUpdate(res.data);
        } catch (error) {
            console.error("Error toggling subtask", error);
        }
    };

    const removeSubtask = async (subtaskId) => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.delete(`/api/tasks/${task._id}/subtasks/${subtaskId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            onTaskUpdate(res.data);
        } catch (error) {
            console.error("Error removing subtask", error);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-800 pt-6">
                <div className="flex items-center gap-2">
                    <ListTodo size={18} className="text-primary" />
                    <h3 className="font-bold text-gray-900 dark:text-white">Checklist</h3>
                    <span className="bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded text-xs text-gray-500 dark:text-gray-400">
                        {completedCount}/{subtasks.length}
                    </span>
                </div>
                {!isAdding && (
                    <button
                        onClick={() => setIsAdding(true)}
                        className="text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors uppercase tracking-wider"
                    >
                        Add Item
                    </button>
                )}
            </div>

            {subtasks.length > 0 && (
                <div className="space-y-2">
                    <div className="flex items-center gap-3">
                        <div className="flex-1 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-indigo-500 transition-all duration-500 ease-out"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                        <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 w-8">{Math.round(progress)}%</span>
                    </div>

                    <div className="space-y-1">
                        {subtasks.map((subtask) => (
                            <div
                                key={subtask._id}
                                className="group flex items-center gap-3 p-2 hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-xl transition-colors"
                            >
                                <button
                                    onClick={() => toggleSubtask(subtask._id)}
                                    className={clsx(
                                        "transition-colors",
                                        subtask.completed ? "text-green-500" : "text-gray-300 dark:text-gray-600 hover:text-primary"
                                    )}
                                >
                                    {subtask.completed ? <CheckCircle size={18} /> : <Circle size={18} />}
                                </button>
                                <span className={clsx(
                                    "text-sm flex-1 transition-all",
                                    subtask.completed ? "text-gray-400 dark:text-gray-500 line-through" : "text-gray-700 dark:text-gray-300"
                                )}>
                                    {subtask.title}
                                </span>
                                <button
                                    onClick={() => removeSubtask(subtask._id)}
                                    className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {isAdding && (
                <form onSubmit={handleAddSubtask} className="flex gap-2 animate-in slide-in-from-top-2 duration-200">
                    <input
                        className="flex-1 text-sm bg-white dark:bg-gray-800 border border-primary/20 dark:border-primary/30 rounded-xl px-4 py-2 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary/20"
                        placeholder="What needs to be done?"
                        value={newSubtask}
                        onChange={(e) => setNewSubtask(e.target.value)}
                        autoFocus
                    />
                    <div className="flex gap-1">
                        <button
                            type="submit"
                            className="bg-primary text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-primary-hover shadow-md active:scale-95 transition-all"
                        >
                            Add
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsAdding(false)}
                            className="bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 px-4 py-2 rounded-xl text-xs font-bold hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {subtasks.length === 0 && !isAdding && (
                <div className="text-center py-6 bg-gray-50/50 dark:bg-gray-800/30 rounded-xl border border-dashed border-gray-200 dark:border-gray-700 transition-colors">
                    <p className="text-xs text-gray-400 dark:text-gray-500 font-medium">No subtasks yet. Break it down!</p>
                </div>
            )}
        </div>
    );
}

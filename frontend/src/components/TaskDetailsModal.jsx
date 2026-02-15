import { useState, useEffect } from 'react';
import axios from 'axios';
import { X, MessageSquare, Send, Clock, User, AlertCircle, CheckCircle, Trash2, Paperclip, File, Download, Plus } from 'lucide-react';
import { format } from 'date-fns';

export default function TaskDetailsModal({ task, onClose, onTaskUpdate, onTaskDelete }) {
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loadingComments, setLoadingComments] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [isDragging, setIsDragging] = useState(false);

    // Editing states
    const [isEditing, setIsEditing] = useState(false);
    const [editedTitle, setEditedTitle] = useState(task?.title || '');
    const [editedDesc, setEditedDesc] = useState(task?.description || '');

    useEffect(() => {
        if (task) {
            fetchComments();
            setEditedTitle(task.title);
            setEditedDesc(task.description || '');
        }
    }, [task]);

    const fetchComments = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`/api/comments?taskId=${task._id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setComments(res.data);
        } catch (error) {
            console.error("Error fetching comments", error);
        } finally {
            setLoadingComments(false);
        }
    };

    const handleUpdateTask = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.put(`/api/tasks/${task._id}`, {
                title: editedTitle,
                description: editedDesc
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setIsEditing(false);
            if (onTaskUpdate) onTaskUpdate(res.data);
        } catch (error) {
            console.error("Error updating task", error);
        }
    };

    // ... rest of component logic

    const handleFileUpload = async (file) => {
        if (!file) return;
        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(`/api/tasks/${task._id}/attachments`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });
            if (onTaskUpdate) onTaskUpdate(res.data);
        } catch (error) {
            console.error("Error uploading file", error);
        } finally {
            setIsUploading(false);
        }
    };

    const handleRemoveAttachment = async (attachmentId) => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.delete(`/api/tasks/${task._id}/attachments/${attachmentId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (onTaskUpdate) onTaskUpdate(res.data);
        } catch (error) {
            console.error("Error removing attachment", error);
        }
    };

    const onDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        handleFileUpload(file);
    };

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        setIsSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post('/api/comments', {
                content: newComment,
                taskId: task._id
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setComments([res.data, ...comments]);
            setNewComment('');
        } catch (error) {
            console.error("Error adding comment", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const priorityColor = {
        'High': 'text-red-600 bg-red-50',
        'Medium': 'text-orange-600 bg-orange-50',
        'Low': 'text-green-600 bg-green-50'
    }[task.priority] || 'text-gray-600 bg-gray-50';

    if (!task) return null;

    return (
        <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100] animate-in fade-in duration-200"
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
        >
            <div className={`bg-white dark:bg-gray-900 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden scale-in-center transition-all ${isDragging ? 'ring-4 ring-primary ring-inset' : ''} border border-gray-100 dark:border-gray-800`}>
                {/* Header */}
                <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-start bg-gray-50/50 dark:bg-gray-800/50 transition-colors">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider shadow-sm ${priorityColor}`}>
                                {task.priority}
                            </span>
                            <span className="text-gray-300">|</span>
                            <span className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">{task.status}</span>
                        </div>
                        {isEditing ? (
                            <input
                                className="w-full text-2xl font-bold text-gray-900 dark:text-white leading-tight bg-white dark:bg-gray-800 border border-primary/20 dark:border-primary/30 rounded-lg px-3 py-1 outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                                value={editedTitle}
                                onChange={(e) => setEditedTitle(e.target.value)}
                                autoFocus
                            />
                        ) : (
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white leading-tight group flex items-baseline gap-2">
                                {task.title}
                            </h2>
                        )}
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                        {!isEditing && (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="text-xs font-bold text-primary hover:text-primary-hover bg-primary/10 px-3 py-1.5 rounded-lg transition-colors uppercase tracking-wider"
                            >
                                Edit
                            </button>
                        )}
                        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400">
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-8">
                    {/* Details Grid */}
                    <div className="grid grid-cols-2 gap-8 py-2">
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] block">Assignee</label>
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center font-bold text-sm shadow-lg shadow-primary/20">
                                    {task.assignee?.name?.[0] || '?'}
                                </div>
                                <div>
                                    <div className="text-sm font-bold text-gray-900 dark:text-white">{task.assignee?.name || 'Unassigned'}</div>
                                    <div className="text-[10px] text-gray-400 dark:text-gray-500 font-medium">{task.assignee?.email || 'No email'}</div>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] block">Due Date</label>
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 flex items-center justify-center shadow-sm">
                                    <Clock size={20} />
                                </div>
                                <div>
                                    <div className="text-sm font-bold text-gray-900 dark:text-white">
                                        {task.dueDate ? format(new Date(task.dueDate), 'PPP') : 'No due date'}
                                    </div>
                                    <div className="text-[10px] text-gray-400 dark:text-gray-500 font-medium">Target completion date</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-3">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] block">Description</label>
                        {isEditing ? (
                            <div className="space-y-3">
                                <textarea
                                    className="w-full text-sm text-gray-700 dark:text-gray-200 leading-relaxed bg-white dark:bg-gray-800 border border-primary/20 dark:border-primary/30 rounded-xl p-4 min-h-[120px] outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                                    value={editedDesc}
                                    onChange={(e) => setEditedDesc(e.target.value)}
                                    placeholder="Add a more detailed description..."
                                />
                                <div className="flex justify-end gap-2">
                                    <button
                                        onClick={() => {
                                            setIsEditing(false);
                                            setEditedTitle(task.title);
                                            setEditedDesc(task.description || '');
                                        }}
                                        className="px-4 py-2 text-xs font-bold text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors uppercase"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleUpdateTask}
                                        className="px-6 py-2 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary-hover transition-all shadow-md active:scale-95 uppercase tracking-wider"
                                    >
                                        Save Changes
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="group relative">
                                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed bg-gray-50/50 dark:bg-gray-800/40 p-4 rounded-xl border border-gray-100 dark:border-gray-800 whitespace-pre-wrap transition-colors">
                                    {task.description || "No description provided."}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Checklist Section */}
                    <Checklist task={task} onTaskUpdate={onTaskUpdate} />

                    {/* Attachments Section */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between border-t border-gray-100 pt-6">
                            <div className="flex items-center gap-2">
                                <Paperclip size={18} className="text-primary" />
                                <h3 className="font-bold text-gray-900 dark:text-white">Attachments</h3>
                                <span className="bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded text-xs text-gray-500 dark:text-gray-400">
                                    {task.attachments?.length || 0}
                                </span>
                            </div>
                            <label className="cursor-pointer bg-primary/10 text-primary px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-primary/20 transition-colors uppercase tracking-wider flex items-center gap-2">
                                <Plus size={14} /> Add File
                                <input
                                    type="file"
                                    className="hidden"
                                    onChange={(e) => handleFileUpload(e.target.files[0])}
                                    disabled={isUploading}
                                />
                            </label>
                        </div>

                        {isUploading && (
                            <div className="flex items-center gap-3 text-primary text-xs font-medium animate-pulse bg-primary/5 p-3 rounded-xl border border-primary/10">
                                <Clock size={14} className="animate-spin" />
                                Uploading attachment...
                            </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {task.attachments?.map((attachment) => (
                                <div key={attachment._id} className="group flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-800 hover:bg-white dark:hover:bg-gray-800 hover:shadow-md transition-all">
                                    <div className="w-10 h-10 rounded-lg bg-white dark:bg-gray-700 flex items-center justify-center text-gray-400 dark:text-gray-300 shadow-sm border border-gray-100 dark:border-gray-600">
                                        <File size={20} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-sm font-bold text-gray-900 dark:text-white truncate">{attachment.name}</div>
                                        <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase font-bold tracking-wider">{attachment.type?.split('/')[1] || 'FILE'}</div>
                                    </div>
                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <a
                                            href={attachment.url}
                                            download
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="p-1.5 hover:bg-primary/10 text-primary rounded-lg transition-colors"
                                        >
                                            <Download size={14} />
                                        </a>
                                        <button
                                            onClick={() => handleRemoveAttachment(attachment._id)}
                                            className="p-1.5 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {(!task.attachments || task.attachments.length === 0) && !isUploading && (
                            <div className={`text-center py-8 rounded-2xl border-2 border-dashed transition-all ${isDragging ? 'bg-primary/5 dark:bg-primary/10 border-primary/20' : 'bg-gray-50/50 dark:bg-gray-800/30 border-gray-200 dark:border-gray-700'}`}>
                                <Paperclip size={24} className="mx-auto text-gray-300 dark:text-gray-600 mb-2" />
                                <p className="text-xs text-gray-400 dark:text-gray-500 font-medium">
                                    {isDragging ? 'Drop file to upload' : 'Drag & drop files here to attach'}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Comments Section */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 border-t border-gray-100 dark:border-gray-800 pt-6">
                            <MessageSquare size={18} className="text-primary" />
                            <h3 className="font-bold text-gray-900 dark:text-white">Comments</h3>
                            <span className="bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded text-xs text-gray-500 dark:text-gray-400">{comments.length}</span>
                        </div>

                        {/* Add Comment Input */}
                        <form onSubmit={handleAddComment} className="relative group">
                            <textarea
                                className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 pr-12 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent transition-all min-h-[100px] resize-none outline-none shadow-sm group-focus-within:shadow-md"
                                placeholder="Write a comment..."
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                            />
                            <button
                                type="submit"
                                disabled={isSubmitting || !newComment.trim()}
                                className="absolute bottom-4 right-4 p-2 bg-primary text-white rounded-lg hover:bg-primary-hover disabled:opacity-50 transition-all shadow-md active:scale-95"
                            >
                                <Send size={16} />
                            </button>
                        </form>

                        {/* Comments List */}
                        <div className="space-y-6 pt-2">
                            {loadingComments ? (
                                <div className="text-center py-4 text-gray-400 text-sm italic">Loading comments...</div>
                            ) : comments.length === 0 ? (
                                <div className="text-center py-6 text-gray-400 text-sm italic bg-gray-50 rounded-xl border border-dashed border-gray-200">No comments yet. Be the first to chime in!</div>
                            ) : (
                                comments.map((comment) => (
                                    <div key={comment._id} className="flex gap-4 group">
                                        <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-sm border border-white dark:border-gray-700">
                                            {comment.user?.name?.[0]}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-xs font-bold text-gray-900 dark:text-white">{comment.user?.name}</span>
                                                <span className="text-[10px] text-gray-400 dark:text-gray-500">{format(new Date(comment.createdAt), 'MMM d, h:mm a')}</span>
                                            </div>
                                            <div className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/40 p-3 rounded-2xl rounded-tl-none border border-gray-100 dark:border-gray-800 group-hover:bg-white dark:group-hover:bg-gray-800 group-hover:shadow-sm transition-all whitespace-pre-wrap">
                                                {comment.content}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="p-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-3 transition-colors">
                    <button
                        onClick={() => onTaskDelete(task._id)}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"
                    >
                        <Trash2 size={16} /> Delete Task
                    </button>
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm font-bold rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all shadow-sm active:scale-95"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}

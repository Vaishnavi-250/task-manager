import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { format, isSameDay } from 'date-fns';
import { AlertCircle, CheckCircle, Clock } from 'lucide-react';
import clsx from 'clsx';

export default function CalendarView({ tasks, onTaskClick }) {
    const renderTileContent = ({ date, view }) => {
        if (view !== 'month') return null;

        const dayTasks = tasks.filter(task =>
            task.dueDate && isSameDay(new Date(task.dueDate), date)
        );

        if (dayTasks.length === 0) return null;

        return (
            <div className="mt-1 flex flex-col gap-1 overflow-hidden">
                {dayTasks.map(task => (
                    <div
                        key={task._id}
                        onClick={(e) => {
                            e.stopPropagation();
                            onTaskClick(task);
                        }}
                        className={clsx(
                            "text-[8px] px-1 py-0.5 rounded truncate font-bold uppercase transition-transform hover:scale-105 cursor-pointer shadow-sm",
                            task.priority === 'High' ? "bg-red-100 text-red-600 border border-red-200" :
                                task.priority === 'Medium' ? "bg-orange-100 text-orange-600 border border-orange-200" :
                                    "bg-green-100 text-green-600 border border-green-200"
                        )}
                        title={task.title}
                    >
                        {task.title}
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className="calendar-container animate-in fade-in zoom-in-95 duration-300 h-full bg-white rounded-2xl border border-gray-100 shadow-sm p-4 overflow-y-auto">
            <Calendar
                tileContent={renderTileContent}
                className="w-full border-none font-sans"
                next2Label={null}
                prev2Label={null}
                calendarType="gregory"
            />
        </div>
    );
}

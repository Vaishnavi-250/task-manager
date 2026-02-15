import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    const [darkMode, setDarkMode] = useState(() => {
        const savedTheme = localStorage.getItem('theme');
        return savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches);
    });

    const [primaryColor, setPrimaryColor] = useState(() => {
        return localStorage.getItem('primaryColor') || '#3b82f6';
    });

    const colorPresets = {
        blue: { primary: '#3b82f6', hover: '#2563eb' },
        indigo: { primary: '#6366f1', hover: '#4f46e5' },
        emerald: { primary: '#10b981', hover: '#059669' },
        rose: { primary: '#f43f5e', hover: '#e11d48' },
        amber: { primary: '#f59e0b', hover: '#d97706' }
    };

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [darkMode]);

    useEffect(() => {
        const colors = Object.values(colorPresets).find(p => p.primary === primaryColor) || colorPresets.blue;
        document.documentElement.style.setProperty('--color-primary', colors.primary);
        document.documentElement.style.setProperty('--color-primary-hover', colors.hover);
        localStorage.setItem('primaryColor', primaryColor);
    }, [primaryColor]);

    const toggleDarkMode = () => setDarkMode(!darkMode);

    return (
        <ThemeContext.Provider value={{ darkMode, toggleDarkMode, primaryColor, setPrimaryColor, colorPresets }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};

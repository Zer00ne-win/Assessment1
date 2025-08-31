'use client'

import {useState, useEffect } from 'react';
import styles from './Theme.module.css';

const Theme = () => {
    // Holds the current theme.
    const [theme, setTheme] = useState('light');

    useEffect(() => {
        // Check if user has a saved preference first.
        const savedTheme = localStorage.getItem('theme');
        
        if (savedTheme) {
            // Use saved preference
            setTheme(savedTheme);
        } else {
            // First visit - use system preference as default.
            const systemPrefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
            const defaultTheme = systemPrefersDark ? 'dark' : 'light';
            setTheme(defaultTheme);
        }
    }, []);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
    };

    return (
        <button
        className={styles.toggleButton}
        onClick={toggleTheme}
        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
            <div className={styles.slider}></div>
        </button>
    );
};

export default Theme;

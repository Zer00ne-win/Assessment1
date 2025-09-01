import React from 'react';
import styles from './Footer.module.css';

const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className={styles.footer}>
            <p>&copy; {currentYear} Todd Hawkins - 22454997 - {new Date().toLocaleDateString()}</p>
        </footer>
    );
};

export default Footer;
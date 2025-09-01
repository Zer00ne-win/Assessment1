import React from 'react';
import Link from 'next/link';
import Navbar from './Navbar';
import HamburgerMenu from './HamburgerMenu';
import styles from './Header.module.css';
import Theme from './Theme';

const navLinks = [
    { href: '/', label: 'Tabs' },
    { href: '/escape-room', label: 'Escape Room' },
    { href: '/court-room', label: 'Court Room' },
    { href: '/coding-races', label: 'Coding Races' },
    { href: '/about', label: 'About' },
];

const Header = () => {
    return (
        <header className={styles.header}>
            <div className={styles.brand}>
                <Link href='/' className={styles.title}>
                    React + NextJS Moodle Application 
                </Link>
                <span className={styles.studentNumber}>22454997</span>
            </div>
            <div className={styles.navCenter}>
                <Navbar navLinks={navLinks} />
            </div>
            <div className={styles.navRight}>
                <HamburgerMenu navLinks={navLinks} />
                <Theme />
            </div>
        </header>
    );
};

export default Header;

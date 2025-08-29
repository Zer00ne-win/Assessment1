'use client'

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import styles from './Navbar.module.css';

interface Navlink {
    href: string;
    label: string;
}

const navLinks: Navlink[] = [
    { href: '/', label: 'Tabs' },
    { href: '/escape-room', label: 'Escape Room' },
    { href: '/coding-races', label: 'Coding Races' },
    { href: '/court-room', label: 'Court Room' },
];

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [activePath, setActivePath] = useState('');

    useEffect(() => {
        setActivePath(window.location.pathname);
    }, []);

    const toggleMenu = () => {
        setIsOpen(!isOpen);
    };


    return (
    <nav className={styles.navbar}>
      <div className={styles.navLinks}>
        {navLinks.map((link) => {
          // Conditionally apply the 'active' class
          const linkClassName = activePath === link.href 
            ? `${styles.link} ${styles.active}` 
            : styles.link;

          return (
            <Link key={link.label} href={link.href} className={linkClassName}>
              {link.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default Navbar;
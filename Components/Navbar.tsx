'use client'

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import styles from './Navbar.module.css';

interface NavLink {
  href: string;
  label: string;
}

interface NavbarProps {
  navLinks: NavLink[];
}

const Navbar: React.FC<NavbarProps> = ({ navLinks }) => {
  const [activePath, setActivePath] = useState('');

  useEffect(() => {
    setActivePath(window.location.pathname);
  }, []);

  return (
    <nav className={styles.navbar}>
      {navLinks.map((link) => {
        const linkClassName = activePath === link.href
        ? `${styles.link} ${styles.active}`
        : styles.link;
        return (
          <Link key={link.label} href={link.href} className={linkClassName}>
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
};

export default Navbar;

'use client'

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Navbar.module.css';

interface NavLink {
  href: string;
  label: string;
}

interface NavbarProps {
  navLinks: NavLink[];
}

const Navbar: React.FC<NavbarProps> = ({ navLinks }) => {
  const pathname = usePathname();

  return (
    <nav className={styles.navbar}>
      {navLinks.map((link) => {
        const isActive = pathname === link.href;
        const linkClassName = isActive ? `${styles.link} ${styles.active}` : styles.link;
        return (
          <Link key={link.label} href={link.href} className={linkClassName} aria-current={isActive ? 'page' : undefined}>
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
};

export default Navbar;

'use client'

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Navbar.module.css';

// Function to set last visited route cookie.
const setLastVisitedRoute = (route: string) => {
  document.cookie = `lastVisitedRoute=${route}; path=/; max-age=${60 * 60 * 24 * 30}`; // 30 days
};

// Function to clear the last visited route cookie.
const clearLastVisitedRoute = () => {
  document.cookie = `lastVisitedRoute=; path=/; max-age=0`;
};

interface NavLink {
  href: string;
  label: string;
}

interface NavbarProps {
  navLinks: NavLink[];
}

const Navbar: React.FC<NavbarProps> = ({ navLinks }) => {
  const pathname = usePathname(); // Retrieve path segment of the current URL.

  const handleLinkClick = (href: string) => {
    if (href === '/') {
      // Clear the cookie when explicitly visiting home page.
      clearLastVisitedRoute();
    } else {
      // Set cookie for non-root routes.
      setLastVisitedRoute(href);
    }
  };

  return (
    <nav className={styles.navbar}>
      {navLinks.map((link) => {
        const isActive = pathname === link.href;
        const linkClassName = isActive ? `${styles.link} ${styles.active}` : styles.link;
        return (
          <Link 
            key={link.label} 
            href={link.href} 
            className={linkClassName} 
            aria-current={isActive ? 'page' : undefined}
            onClick={() => handleLinkClick(link.href)}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
};

export default Navbar;

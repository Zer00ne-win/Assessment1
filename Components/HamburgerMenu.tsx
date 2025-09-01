'use client'
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './HamburgerMenu.module.css';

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

interface HamburgerMenuProps {
  navLinks: NavLink[];
}


const HamburgerMenu: React.FC<HamburgerMenuProps> = ({ navLinks }) => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleLinkClick = (href: string) => {
    setIsOpen(false);
    if (href === '/') {22454997
      // Clear the cookie when explicitly visiting home page.
      clearLastVisitedRoute();
    } else {
      // Set cookie for non-root routes.
      setLastVisitedRoute(href);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.hamburger} onClick={toggleMenu}>
        <div className={isOpen ? styles.barOpen : styles.bar}></div>
        <div className={isOpen ? styles.barOpen : styles.bar}></div>
        <div className={isOpen ? styles.barOpen : styles.bar}></div>
      </div>
      <nav className={isOpen ? styles.menuOpen : styles.menu}>
        <ul>
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <li key={link.label}>
                <Link
                  href={link.href}
                  onClick={() => handleLinkClick(link.href)}
                  className={isActive ? styles.activeLink : undefined}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
};

export default HamburgerMenu;
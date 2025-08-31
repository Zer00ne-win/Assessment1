'use client'

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './HamburgerMenu.module.css';

interface NavLink {
  href: string;
  label: string;
}

interface HamburgerMenuProps {
  navLinks: NavLink[];
}

const HamburgerMenu: React.FC<HamburgerMenuProps> = ({ navLinks }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); // State tracking if mobile menu is open/closed.
  const pathname = usePathname(); // Get the current URL path. 

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  }; // Toggle mobile menu open/closed state.

  return (
    <>
      {/* Hamburger Menu Button */}
      <button 
        className={styles.mobileMenuButton}
        onClick={toggleMobileMenu}
        aria-label="Toggle mobile menu"
        aria-expanded={isMobileMenuOpen}
      >
        <div className={`${styles.hamburgerLine} ${isMobileMenuOpen ? styles.hamburgerLineOpen : ''}`}></div>
        <div className={`${styles.hamburgerLine} ${isMobileMenuOpen ? styles.hamburgerLineOpen : ''}`}></div>
        <div className={`${styles.hamburgerLine} ${isMobileMenuOpen ? styles.hamburgerLineOpen : ''}`}></div>
      </button>

      {/* Hamburger Menu - Mobile */}
      <nav className={`${styles.mobileMenu} ${isMobileMenuOpen ? styles.mobileMenuOpen : ''}`}>
        {navLinks.map((link) => {
          const isActive = pathname === link.href;
          const linkClassName = isActive ? `${styles.mobileLink} ${styles.mobileLinkActive}` : styles.mobileLink;
          return (
            <Link 
              key={link.label} 
              href={link.href} 
              className={linkClassName} 
              aria-current={isActive ? 'page' : undefined}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className={styles.mobileMenuOverlay} 
          onClick={() => setIsMobileMenuOpen(false)} // Closes menu when link is clicked.
        ></div>
      )}
    </>
  );
};

export default HamburgerMenu;

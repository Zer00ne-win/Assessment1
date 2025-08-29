'use client'

import Link from 'next/link';
import {useState} from 'react';

import HamburgerMenu from './HamburgerMenu';
import Theme from './Theme';

const Header = () => {
    return(
        <header className="header-container">
            <div className="student-number">
                <span>22454997</span>
            </div>

            <nav className="main-nav">
                <Link href="/">Home</Link>
                <Link href="/about">About</Link>
                <Link href="/contact">Contact</Link>
            </nav>

            <div className="Header-controls">
                <Theme />
                <HamburgerMenu />
                
            </div>
        </header>
    );
};

export default Header;
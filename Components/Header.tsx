import React from 'react';
import Link from 'next/link';
import Navbar from './Navbar';
import styles from './Header.module.css';

import HamburgerMenu from './HamburgerMenu';
import Theme from './Theme';

const Header = () => {
    return (
        <header className={styles.header}>
            <div className={styles.brand}>
                <Link href="/" className={styles.title}>LMS Test</Link>
                <span className={styles.studentNumber}>2245497</span>
            </div>
            <div className={styles.navWrapper}>
                <Navbar />
            </div>
        </header>
    );
};

export default Header;
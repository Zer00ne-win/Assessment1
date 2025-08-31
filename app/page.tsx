import React from 'react';
import styles from './page.module.css';
import TabGenerator from '../Components/TabGenerator';

export default function Home() {
  return (
    <div className={styles.main}>
      <h1>LMS Code Generator</h1>
      <TabGenerator />
    </div>
  );
}

import React from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import styles from './page.module.css';
import TabGenerator from '../Components/TabGenerator';

export default async function Home() {
  // Check for last visited route cookie.
  const cookieStore = await cookies();
  const lastVisitedRoute = cookieStore.get('lastVisitedRoute')?.value;
  
  // If user has a last visited route and it's not the home page, redirect them.
  if (lastVisitedRoute && lastVisitedRoute !== '/') {
    redirect(lastVisitedRoute);
  }

  return (
    <div className={styles.main}>
      <h1>LMS Code Generator</h1>
      <TabGenerator />
    </div>
  );
}

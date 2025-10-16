/* AI Generated Icons */

import React from 'react';
import styles from './Timer.module.css';

interface TimerProps {
  timeLeft: number;
}

const Timer: React.FC<TimerProps> = ({ timeLeft }) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={styles.timerBox}>
      <h3>⏱️ Time Remaining</h3>
      <div className={`${styles.timer} ${timeLeft < 60 ? styles.timerWarning : ''}`}>
        {formatTime(timeLeft)}
      </div>
      {timeLeft === 0 && <p className={styles.timeUp}>Time&apos;s up!</p>}
    </div>
  );
};

export default Timer;

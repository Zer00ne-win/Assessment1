'use client';

import React, { useState, useEffect } from 'react';
import styles from './EscapeRoom.module.css';
import RoomImage from './RoomImage';
import Timer from './Timer';
import Terminal from './Terminal';
import { challenges } from './Stages';
import type { Challenge } from './Stages';

interface Clue {
  id: string;
  name: string;
  description: string;
  found: boolean;
  challenged: boolean;
  solved: boolean;
}

export interface ChallengeArea {
  id: string;
  name: string;
  icon: string;
  x: number;
  y: number;
  radius: number;
  color: string;
}

interface EscapeRoomProps {
  initialTime?: number;
  customAreas?: ChallengeArea[];
  customChallenges?: Challenge[];
  customImageUrl?: string;
}

const EscapeRoom: React.FC<EscapeRoomProps> = ({ 
  initialTime = 600, 
  customAreas,
  customChallenges,
  customImageUrl 
}) => {

  // Use custom challenges if provided, otherwise use default
  const activeChallenges = customChallenges || challenges;

  const [clues, setClues] = useState<Clue[]>([
    { id: 'terminal', name: 'Terminal', description: 'Solve the coding challenge', found: false, challenged: false, solved: false },
    { id: 'bug', name: 'Bug Finder', description: 'Solve the coding challenge', found: false, challenged: false, solved: false },
    { id: 'lock', name: 'Lock', description: 'Solve the coding challenge', found: false, challenged: false, solved: false },
    { id: 'envelope', name: 'Envelope', description: 'Solve the coding challenge', found: false, challenged: false, solved: false },
  ]);

  const [escaped, setEscaped] = useState(false);
  const [timeLeft, setTimeLeft] = useState(initialTime);
  const [currentChallenge, setCurrentChallenge] = useState<Challenge | null>(null);
  const [iconClickMessage, setIconClickMessage] = useState<string[] | null>(null);

  // Countdown timer
  useEffect(() => {
    if (escaped || timeLeft <= 0) return;
    
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [escaped, timeLeft]);

  const handleIconClick = (clueId: string) => {
    const clue = clues.find(c => c.id === clueId);
    if (clue && !clue.found) {
      setClues(prevClues =>
        prevClues.map(c =>
          c.id === clueId ? { ...c, found: true } : c
        )
      );
      setIconClickMessage([
        `> Found: ${clue.name}`,
        `> ${clue.description}`,
        `> Type: challenge ${clue.id}`
      ]);
    } else if (clue && clue.found && !clue.solved) {
      setIconClickMessage([`> ${clue.name}: Use 'challenge ${clue.id}' to solve it`]);
    } else if (clue && clue.solved) {
      setIconClickMessage([`> ${clue.name}: Already solved! ✓`]);
    }
  };

  const startChallenge = (challengeId: string) => {
    const challenge = activeChallenges.find(c => c.id === challengeId);
    const clue = clues.find(c => c.id === challengeId);
    
    if (challenge && clue?.found && !clue.solved) {
      setCurrentChallenge(challenge);
      setClues(prevClues =>
        prevClues.map(c =>
          c.id === challengeId ? { ...c, challenged: true } : c
        )
      );
      return challenge;
    }
    return null;
  };

  const submitChallenge = (input: string): boolean => {
    if (!currentChallenge) return false;

    const isCorrect = currentChallenge.validator(input);

    if (isCorrect) {
      setClues(prevClues =>
        prevClues.map(c =>
          c.id === currentChallenge.id ? { ...c, solved: true } : c
        )
      );
      setCurrentChallenge(null);
      
      // Check if all solved
      const allSolved = clues.every(c => c.id === currentChallenge.id ? true : c.solved);
      return isCorrect;
    }
    return false;
  };

  const cancelChallenge = () => {
    setCurrentChallenge(null);
  };

  const attemptEscape = (): boolean => {
    const allSolved = clues.every(c => c.solved);
    if (allSolved) {
      setEscaped(true);
      return true;
    }
    return false;
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Escape Room Challenge</h1>
      
      <div className={`${styles.gameArea} ${currentChallenge ? styles.splitMode : ''}`}>
        <div className={styles.roomSection}>
          <RoomImage 
            onIconClick={handleIconClick} 
            customAreas={customAreas} 
            customImageUrl={customImageUrl}
          />
        </div>
        
        <div className={styles.sidebar}>
          <Timer timeLeft={timeLeft} />
          
          <Terminal
            challenges={activeChallenges}
            clues={clues}
            currentChallenge={currentChallenge}
            timeLeft={timeLeft}
            escaped={escaped}
            iconClickMessage={iconClickMessage}
            onStartChallenge={startChallenge}
            onSubmitChallenge={submitChallenge}
            onCancelChallenge={cancelChallenge}
            onEscape={attemptEscape}
            onClearIconMessage={() => setIconClickMessage(null)}
          />
        </div>
      </div>
    </div>
  );
};

export default EscapeRoom;

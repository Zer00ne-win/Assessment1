/* AI Generated Icons */

'use client';

import React, { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import styles from './Terminal.module.css';
import { executeCode } from './challengeConverter';

interface Clue {
  id: string;
  name: string;
  description: string;
  found: boolean;
  challenged: boolean;
  solved: boolean;
}

interface Challenge {
  id: string;
  title: string;
  description: string;
  hint: string;
  solution: string;
  validator: (input: string) => boolean;
}

interface TerminalProps {
  challenges: Challenge[];
  clues: Clue[];
  currentChallenge: Challenge | null;
  timeLeft: number;
  escaped: boolean;
  iconClickMessage: string[] | null;
  onStartChallenge: (id: string) => Challenge | null;
  onSubmitChallenge: (input: string) => boolean;
  onCancelChallenge: () => void;
  onEscape: () => boolean;
  onClearIconMessage: () => void;
}

const Terminal: React.FC<TerminalProps> = ({
  challenges,
  clues,
  currentChallenge,
  timeLeft,
  escaped,
  iconClickMessage,
  onStartChallenge,
  onSubmitChallenge,
  onCancelChallenge,
  onEscape,
  onClearIconMessage,
}) => {
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalHistory, setTerminalHistory] = useState<string[]>([
    '> Welcome to the Escape Room Terminal',
    '> Find all 4 icons and solve coding challenges!',
    '> Try: help, status, challenge <name>',
  ]);
  const [challengeInput, setChallengeInput] = useState('');
  const outputRef = useRef<HTMLDivElement>(null);

  // Handle icon click messages
  useEffect(() => {
    if (iconClickMessage) {
      setTerminalHistory(prev => [...prev, ...iconClickMessage]);
      onClearIconMessage();
    }
  }, [iconClickMessage, onClearIconMessage]);

  // Auto-scroll terminal to bottom
  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [terminalHistory]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleTerminalCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const command = terminalInput.trim();
    const commandLower = command.toLowerCase();
    
    if (!command) return;

    setTerminalHistory(prev => [...prev, `> ${terminalInput}`]);
    
    if (commandLower === 'help') {
      setTerminalHistory(prev => [
        ...prev,
        '> Available commands:',
        '> - help: Show this message',
        '> - status: Check your progress',
        '> - challenge <id>: Start a challenge',
        '> - hint: Get a hint for current challenge',
        '> - escape: Escape the room (solve all challenges)',
        '> - clear: Clear terminal',
      ]);
    } else if (commandLower === 'status') {
      const foundCount = clues.filter(c => c.found).length;
      const solvedCount = clues.filter(c => c.solved).length;
      setTerminalHistory(prev => [
        ...prev,
        `> Clues found: ${foundCount}/4`,
        `> Challenges solved: ${solvedCount}/4`,
        `> Time remaining: ${formatTime(timeLeft)}`,
      ]);
    } else if (commandLower.startsWith('challenge ')) {
      const challengeId = commandLower.split(' ')[1];
      const challenge = challenges.find(c => c.id === challengeId);
      const clue = clues.find(c => c.id === challengeId);
      
      if (!challenge || !clue) {
        setTerminalHistory(prev => [...prev, `> ERROR: Unknown challenge "${challengeId}"`]);
      } else if (!clue.found) {
        setTerminalHistory(prev => [...prev, `> ERROR: Find the ${clue.name} icon first!`]);
      } else if (clue.solved) {
        setTerminalHistory(prev => [...prev, `> ${challenge.title} already solved! ✓`]);
      } else {
        const startedChallenge = onStartChallenge(challengeId);
        if (startedChallenge) {
          setTerminalHistory(prev => [
            ...prev,
            `> === ${startedChallenge.title} ===`,
            `> ${startedChallenge.description}`,
            '> Type your solution below, or type "hint" for help',
          ]);
        }
      }
    } else if (commandLower === 'hint') {
      if (currentChallenge) {
        setTerminalHistory(prev => [...prev, `> HINT: ${currentChallenge.hint}`]);
      } else {
        setTerminalHistory(prev => [...prev, '> No active challenge. Use "challenge <id>" first.']);
      }
    } else if (commandLower === 'escape') {
      const success = onEscape();
      if (success) {
        setTerminalHistory(prev => [
          ...prev,
          '> SUCCESS! You escaped!',
          `> Time taken: ${formatTime(600 - timeLeft)}`,
        ]);
      } else {
        const solvedCount = clues.filter(c => c.solved).length;
        setTerminalHistory(prev => [...prev, `> ERROR: Solve all challenges first! (${solvedCount}/4 solved)`]);
      }
    } else if (commandLower === 'clear') {
      setTerminalHistory([]);
    } else {
      setTerminalHistory(prev => [...prev, `> Unknown command: ${command}. Type "help" for commands.`]);
    }
    
    setTerminalInput('');
  };

  const handleChallengeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentChallenge || !challengeInput.trim()) return;

    // Try to execute the code and show the output
    const execution = executeCode(challengeInput);
    
    // Build feedback message
    const feedbackLines: string[] = [];
    
    if (execution.success && execution.output) {
      feedbackLines.push('> Code executed successfully!');
      feedbackLines.push(`> Output: ${execution.output}`);
    } else if (execution.error) {
      feedbackLines.push('> ⚠️ Code execution error:');
      feedbackLines.push(`> ${execution.error}`);
      feedbackLines.push('> Trying direct string comparison...');
    }

    // Check if solution is correct
    const isCorrect = onSubmitChallenge(challengeInput);

    if (isCorrect) {
      setTerminalHistory(prev => [
        ...prev,
        ...feedbackLines,
        '> ✓ CORRECT! Challenge solved!',
        '> ════════════════════════════════',
      ]);
      setChallengeInput('');

      // Check if all solved
      const allSolved = clues.every(c => c.id === currentChallenge.id ? true : c.solved);
      if (allSolved) {
        setTimeout(() => {
          setTerminalHistory(prev => [
            ...prev,
            '> All challenges solved! Type "escape" to exit!',
          ]);
        }, 500);
      }
    } else {
      setTerminalHistory(prev => [
        ...prev,
        ...feedbackLines,
        '> ✗ INCORRECT. Try again or type "hint"',
      ]);
      setChallengeInput('');
    }
  };

  const handleShowHint = () => {
    if (currentChallenge) {
      setTerminalHistory(prev => [...prev, `> HINT: ${currentChallenge.hint}`]);
    }
  };

  return (
    <>
      <div className={styles.terminalBox}>
        <div className={styles.terminalHeader}>
          <span className={styles.terminalTitle}>Terminal</span>
          <span className={styles.terminalIndicator}>●</span>
        </div>
        <div className={styles.terminalOutput} ref={outputRef}>
          {terminalHistory.map((line, index) => (
            <div key={index} className={styles.terminalLine}>
              {line}
            </div>
          ))}
        </div>
        <form onSubmit={handleTerminalCommand} className={styles.terminalInputForm}>
          <span className={styles.terminalPrompt}>&gt;</span>
          <input
            type="text"
            value={terminalInput}
            onChange={(e) => setTerminalInput(e.target.value)}
            className={styles.terminalInput}
            placeholder="Type a command... (try 'help')"
            disabled={escaped || timeLeft === 0}
          />
        </form>
      </div>

      {currentChallenge && (
        <div className={styles.challengePanel}>
          <div className={styles.challengeHeader}>
            <h3 className={styles.challengeTitle}>{currentChallenge.title}</h3>
            <button 
              className={styles.closeButton}
              onClick={() => {
                onCancelChallenge();
                setChallengeInput('');
                setTerminalHistory(prev => [...prev, '> Challenge cancelled.']);
              }}
              aria-label="Close challenge"
            >
              ✕
            </button>
          </div>

          <div className={styles.challengeDescription}>
            <p>{currentChallenge.description}</p>
          </div>

          <div className={styles.editorSection}>
            <div className={styles.editorLabel}>
              <span>Solution Code:</span>
              <button 
                className={styles.hintButton}
                onClick={handleShowHint}
                type="button"
              >
                💡 Hint
              </button>
            </div>
            <div className={styles.editorWrapper}>
              <Editor
                height="400px"
                defaultLanguage="javascript"
                value={challengeInput}
                onChange={(value) => setChallengeInput(value || '')}
                theme="vs-dark"
                options={{
                  minimap: { enabled: false },
                  fontSize: 16,
                  lineNumbers: 'on',
                  scrollBeyondLastLine: true,
                  automaticLayout: true,
                  tabSize: 2,
                  wordWrap: 'on',
                  readOnly: escaped || timeLeft === 0,
                  padding: { top: 16, bottom: 16 },
                  scrollbar: {
                    vertical: 'visible',
                    horizontal: 'visible',
                    verticalScrollbarSize: 10,
                    horizontalScrollbarSize: 10,
                    alwaysConsumeMouseWheel: false,
                  },
                  overviewRulerLanes: 0,
                }}
              />
            </div>
          </div>

          <div className={styles.challengeFooter}>
            <button 
              className={styles.submitButton}
              onClick={() => handleChallengeSubmit({ preventDefault: () => {} } as React.FormEvent)}
              disabled={escaped || timeLeft === 0 || !challengeInput.trim()}
              type="button"
            >
              Submit Solution
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Terminal;

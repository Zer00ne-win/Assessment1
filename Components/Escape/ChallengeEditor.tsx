/* Challenge Editor allows students to create and customise coding challenges before setting up the escape room. */

'use client';

import React, { useState } from 'react';
import styles from './ChallengeEditor.module.css';

export interface CustomChallenge {
  id: string;
  title: string;
  description: string;
  hint: string;
  solution: string;
  validationType: 'exact' | 'contains' | 'custom';
  icon: string;
  name: string;
  color: string;
}

interface ChallengeEditorProps {
  onComplete: (challenges: CustomChallenge[]) => void;
  onBack: () => void;
  onSkip: () => void;
}

const ChallengeEditor: React.FC<ChallengeEditorProps> = ({ onComplete, onBack, onSkip }) => {
  // Blank template for user to fill in
  const blankChallenges: CustomChallenge[] = [
    {
      id: 'terminal',
      name: 'Challenge 1',
      icon: '🖥️',
      color: '#00ff88',
      title: '',
      description: '',
      hint: '',
      solution: '',
      validationType: 'exact',
    },
    {
      id: 'bug',
      name: 'Challenge 2',
      icon: '🐛',
      color: '#ff4444',
      title: '',
      description: '',
      hint: '',
      solution: '',
      validationType: 'exact',
    },
    {
      id: 'lock',
      name: 'Challenge 3',
      icon: '🔒',
      color: '#ffd700',
      title: '',
      description: '',
      hint: '',
      solution: '',
      validationType: 'exact',
    },
    {
      id: 'envelope',
      name: 'Challenge 4',
      icon: '✉️',
      color: '#e8e8e8',
      title: '',
      description: '',
      hint: '',
      solution: '',
      validationType: 'exact',
    },
  ];

  const [challenges, setChallenges] = useState<CustomChallenge[]>(blankChallenges);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [editingChallenge, setEditingChallenge] = useState<CustomChallenge>(blankChallenges[0]);

  const handleInputChange = (field: keyof CustomChallenge, value: string) => {
    setEditingChallenge({
      ...editingChallenge,
      [field]: value,
    });
  };

  const handleSaveChallenge = () => {
    if (!editingChallenge.title.trim()) {
      alert('Please enter a challenge title');
      return;
    }
    if (!editingChallenge.description.trim()) {
      alert('Please enter a challenge description');
      return;
    }
    if (!editingChallenge.solution.trim()) {
      alert('Please enter an expected solution');
      return;
    }

    const updatedChallenges = [...challenges];
    updatedChallenges[currentIndex] = editingChallenge;
    setChallenges(updatedChallenges);

    if (currentIndex < challenges.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      setEditingChallenge(updatedChallenges[nextIndex]);
    } else {
      // Validate ALL challenges are complete before allowing completion
      const incompleteChallenge = updatedChallenges.find(
        (c) => !c.title.trim() || !c.description.trim() || !c.solution.trim()
      );

      if (incompleteChallenge) {
        const challengeIndex = updatedChallenges.indexOf(incompleteChallenge);
        alert(
          `Please complete all challenges before proceeding.\n\n` +
          `${incompleteChallenge.name} (Challenge ${challengeIndex + 1}) is incomplete.`
        );
        // Navigate to the first incomplete challenge
        setCurrentIndex(challengeIndex);
        setEditingChallenge(updatedChallenges[challengeIndex]);
        return;
      }

      onComplete(updatedChallenges);
    }
  };

  const handleNavigate = (index: number) => {
    setCurrentIndex(index);
    setEditingChallenge(challenges[index]);
  };

  const progress = ((currentIndex + 1) / challenges.length) * 100;

  return (
    <div className={styles.editorContainer}>
      <div className={styles.editorCard}>
        <div className={styles.header}>
          <h1 className={styles.title}>Challenge Builder</h1>
          <p className={styles.subtitle}>
            Create custom coding challenges for your escape room
          </p>
        </div>

        <div className={styles.progressSection}>
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: `${progress}%` }} />
          </div>
          <div className={styles.progressText}>
            Challenge {currentIndex + 1} of {challenges.length}
          </div>
        </div>

        <div className={styles.navigationTabs}>
          {challenges.map((challenge, index) => (
            <button
              key={challenge.id}
              className={`${styles.tab} ${index === currentIndex ? styles.activeTab : ''} ${
                index < currentIndex ? styles.completedTab : ''
              }`}
              onClick={() => handleNavigate(index)}
            >
              <span className={styles.tabIcon}>{challenge.icon}</span>
              <span className={styles.tabName}>{challenge.name}</span>
            </button>
          ))}
        </div>

        <div className={styles.editorForm}>
          <div className={styles.challengeHeader}>
            <span className={styles.challengeIcon}>{editingChallenge.icon}</span>
            <div>
              <h2 className={styles.challengeName}>{editingChallenge.name}</h2>
              <p className={styles.challengeId}>ID: {editingChallenge.id}</p>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="title">Challenge Title *</label>
            <input
              id="title"
              type="text"
              value={editingChallenge.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              placeholder="e.g., Number Generator"
              className={styles.input}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              value={editingChallenge.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Explain what the student needs to do..."
              className={styles.textarea}
              rows={3}
              required
            />
            <small className={styles.helpText}>
              This is shown to students when they start the challenge
            </small>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="hint">Hint</label>
            <textarea
              id="hint"
              value={editingChallenge.hint}
              onChange={(e) => handleInputChange('hint', e.target.value)}
              placeholder="Provide a helpful hint..."
              className={styles.textarea}
              rows={2}
            />
            <small className={styles.helpText}>
              Students can access this by typing "hint" in the terminal
            </small>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="solution">Expected Solution *</label>
            <input
              id="solution"
              type="text"
              value={editingChallenge.solution}
              onChange={(e) => handleInputChange('solution', e.target.value)}
              placeholder="The correct answer"
              className={styles.input}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="validationType">Validation Type *</label>
            <select
              id="validationType"
              value={editingChallenge.validationType}
              onChange={(e) => handleInputChange('validationType', e.target.value as any)}
              className={styles.select}
            >
              <option value="exact">Exact Match (case-insensitive)</option>
              <option value="contains">Contains (partial match)</option>
            </select>
            <small className={styles.helpText}>
              • <strong>Exact Match</strong>: Student answer must match exactly (ignoring case/whitespace)
              <br />
              • <strong>Contains</strong>: Student answer must contain the solution text
            </small>
          </div>

          <div className={styles.exampleBox}>
            <h4>Preview</h4>
            <div className={styles.previewContent}>
              <p><strong>Title:</strong> {editingChallenge.title || '(not set)'}</p>
              <p><strong>Description:</strong> {editingChallenge.description || '(not set)'}</p>
              <p><strong>Expected:</strong> {editingChallenge.solution || '(not set)'}</p>
            </div>
          </div>
        </div>

        <div className={styles.buttonGroup}>
          <button onClick={onBack} className={styles.backButton}>
            ← Back to Menu
          </button>

          {currentIndex < challenges.length - 1 ? (
            <button onClick={handleSaveChallenge} className={styles.saveButton}>
              Save & Next →
            </button>
          ) : (
            <button onClick={handleSaveChallenge} className={styles.completeButton}>
              ✅ Save & Complete
            </button>
          )}
        </div>

        <div className={styles.infoBox}>
          <p>
            💡 <strong>Tip:</strong> Fill in all required fields (*) to create your custom challenges. All fields must be completed.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ChallengeEditor;

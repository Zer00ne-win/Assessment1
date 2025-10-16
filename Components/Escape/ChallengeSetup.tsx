'use client';

import React, { useState, useRef } from 'react';
import styles from './ChallengeSetup.module.css';
import { CustomChallenge } from '../Escape/ChallengeEditor';
import ImageUpload from './ImageUpload';

interface ChallengeArea {
  id: string;
  name: string;
  icon: string;
  x: number;
  y: number;
  radius: number;
  color: string;
}

interface ChallengeSetupProps {
  onComplete: (areas: ChallengeArea[], customImageUrl?: string) => void;
  onBack: () => void;
  customChallenges: CustomChallenge[];
}

const ChallengeSetup: React.FC<ChallengeSetupProps> = ({ onComplete, onBack, customChallenges }) => {
  const imageRef = useRef<HTMLImageElement>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [placedAreas, setPlacedAreas] = useState<ChallengeArea[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [customImageUrl, setCustomImageUrl] = useState<string>('');

  // Map custom challenges to the format needed for placement
  const challenges = customChallenges.map(challenge => ({ 
    id: challenge.id, 
    name: challenge.name, 
    icon: challenge.icon, 
    color: challenge.color 
  }));

  const defaultRadius = 50;

  const handleImageClick = (event: React.MouseEvent<HTMLImageElement>) => {
    if (!imageRef.current || currentStep >= challenges.length) return;

    const rect = imageRef.current.getBoundingClientRect();
    const scaleX = imageRef.current.naturalWidth / rect.width;
    const scaleY = imageRef.current.naturalHeight / rect.height;
    
    // Get natural coordinates
    const x = Math.round((event.clientX - rect.left) * scaleX);
    const y = Math.round((event.clientY - rect.top) * scaleY);

    const newArea: ChallengeArea = {
      ...challenges[currentStep],
      x,
      y,
      radius: defaultRadius,
    };

    setPlacedAreas([...placedAreas, newArea]);
    setCurrentStep(currentStep + 1);
  };

  const handleRemoveArea = (index: number) => {
    const newAreas = placedAreas.filter((_, i) => i !== index);
    setPlacedAreas(newAreas);
    if (currentStep > newAreas.length) {
      setCurrentStep(newAreas.length);
    }
  };

  const handleRadiusChange = (index: number, newRadius: number) => {
    const newAreas = [...placedAreas];
    newAreas[index].radius = newRadius;
    setPlacedAreas(newAreas);
  };

  const handleComplete = () => {
    if (placedAreas.length === challenges.length) {
      onComplete(placedAreas, customImageUrl || undefined);
    }
  };

  const handleReset = () => {
    setPlacedAreas([]);
    setCurrentStep(0);
  };

  // Calculate displayed coordinates for preview
  const getDisplayedCoords = (area: ChallengeArea) => {
    if (!imageRef.current) return { x: 0, y: 0, radius: 0 };
    
    const rect = imageRef.current.getBoundingClientRect();
    const scaleX = rect.width / imageRef.current.naturalWidth;
    const scaleY = rect.height / imageRef.current.naturalHeight;
    
    return {
      x: area.x * scaleX,
      y: area.y * scaleY,
      radius: area.radius * Math.min(scaleX, scaleY),
    };
  };

  return (
    <div className={styles.setupContainer}>
      <div className={styles.setupCard}>
        <h1 className={styles.title}>🎯 Challenge Setup</h1>
        <p className={styles.subtitle}>
          Click on the image to place each challenge location
        </p>

        {/* Image Upload Section */}
        <div style={{ marginBottom: '2rem' }}>
          <ImageUpload
            onImageUpload={setCustomImageUrl}
            currentImage={customImageUrl}
            onReset={() => setCustomImageUrl('')}
          />
        </div>

        <div className={styles.progressBar}>
          {challenges.map((challenge, index) => (
            <div
              key={challenge.id}
              className={`${styles.progressStep} ${
                index < currentStep ? styles.completed : ''
              } ${index === currentStep ? styles.active : ''}`}
            >
              <span className={styles.progressIcon}>{challenge.icon}</span>
              <span className={styles.progressName}>{challenge.name}</span>
            </div>
          ))}
        </div>

        {currentStep < challenges.length && (
          <div className={styles.currentChallenge}>
            <div className={styles.challengeInfo}>
              <span className={styles.challengeIcon} style={{ fontSize: '3rem' }}>
                {challenges[currentStep].icon}
              </span>
              <div>
                <h3>{challenges[currentStep].name}</h3>
                <p>Click on the image where you want this challenge to appear</p>
              </div>
            </div>
          </div>
        )}

        {currentStep >= challenges.length && (
          <div className={styles.completedMessage}>
            <span style={{ fontSize: '3rem' }}>✅</span>
            <h3>All challenges placed!</h3>
            <p>Review the locations below, then click "Start Game"</p>
          </div>
        )}

        <div className={styles.imageContainer}>
          <div className={styles.imageWrapper}>
            <img
              ref={imageRef}
              src={customImageUrl || "/escape_room.png"}
              alt="Escape Room"
              className={styles.setupImage}
              onClick={handleImageClick}
              onLoad={() => setImageLoaded(true)}
              style={{ cursor: currentStep < challenges.length ? 'crosshair' : 'default' }}
            />
            {imageLoaded && placedAreas.map((area, index) => {
              const coords = getDisplayedCoords(area);
              return (
                <div
                  key={`${area.id}-${index}`}
                  className={styles.areaMarker}
                  style={{
                    left: `${coords.x}px`,
                    top: `${coords.y}px`,
                    width: `${coords.radius * 2}px`,
                    height: `${coords.radius * 2}px`,
                    borderColor: area.color,
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  <span className={styles.markerIcon}>{area.icon}</span>
                  <span className={styles.markerLabel}>{area.name}</span>
                </div>
              );
            })}
          </div>

          {currentStep < challenges.length && (
            <div className={styles.hint}>
              💡 Tip: Click on an object or interesting area on the image
            </div>
          )}
        </div>

        {placedAreas.length > 0 && (
          <div className={styles.placedList}>
            <h3>📍 Placed Challenges</h3>
            {placedAreas.map((area, index) => (
              <div key={`${area.id}-${index}`} className={styles.placedItem}>
                <div className={styles.placedInfo}>
                  <span className={styles.placedIcon}>{area.icon}</span>
                  <div className={styles.placedDetails}>
                    <strong>{area.name}</strong>
                    <small>Position: ({area.x}, {area.y})</small>
                  </div>
                </div>
                <div className={styles.placedControls}>
                  <label>
                    Size:
                    <input
                      type="range"
                      min="30"
                      max="100"
                      value={area.radius}
                      onChange={(e) => handleRadiusChange(index, parseInt(e.target.value))}
                      className={styles.radiusSlider}
                    />
                    <span>{area.radius}px</span>
                  </label>
                  <button
                    onClick={() => handleRemoveArea(index)}
                    className={styles.removeButton}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className={styles.buttonGroup}>
          <button onClick={onBack} className={styles.backButton}>
            ← Back to Menu
          </button>
          
          {placedAreas.length > 0 && (
            <button onClick={handleReset} className={styles.resetButton}>
              🔄 Reset All
            </button>
          )}
          
          {currentStep >= challenges.length && (
            <button onClick={handleComplete} className={styles.startButton}>
              🚀 Start Game
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChallengeSetup;

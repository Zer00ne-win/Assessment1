import React from 'react';
import styles from './RoomImage.module.css';

interface ChallengeArea {
  id: string;
  name: string;
  icon: string;
  x: number;
  y: number;
  radius: number;
  color: string;
}

interface RoomImageProps {
  onIconClick: (clueId: string) => any;
  customAreas?: ChallengeArea[];
  customImageUrl?: string;
}

const RoomImage: React.FC<RoomImageProps> = ({ onIconClick, customAreas, customImageUrl }) => {
  const imageRef = React.useRef<HTMLImageElement>(null);
  const mapRef = React.useRef<HTMLMapElement>(null);
  const [imageLoaded, setImageLoaded] = React.useState(false);

  const areas = customAreas || [];
  const imageUrl = customImageUrl || '/escape_room.png';

  const handleAreaClick = (event: React.MouseEvent<HTMLAreaElement>, clueId: string) => {
    event.preventDefault();
    console.log('✅ Clicked area:', clueId); // Debug log
    onIconClick(clueId);
  };

  // Recalculate image map coordinates when image size changes
  React.useEffect(() => {
    const resizeObserver = new ResizeObserver(() => {
      if (imageRef.current && mapRef.current && imageLoaded) {
        scaleImageMap();
      }
    });

    if (imageRef.current) {
      resizeObserver.observe(imageRef.current);
    }

    return () => resizeObserver.disconnect();
  }, [imageLoaded]);

  const scaleImageMap = () => {
    if (!imageRef.current || !mapRef.current) return;

    const img = imageRef.current;
    const map = mapRef.current;
    const areas = map.querySelectorAll('area');

    const widthScale = img.clientWidth / img.naturalWidth;
    const heightScale = img.clientHeight / img.naturalHeight;

    areas.forEach((area) => {
      const originalCoords = area.getAttribute('data-original-coords');
      if (originalCoords) {
        const coords = originalCoords.split(',').map(Number);
        const shape = area.getAttribute('shape');

        if (shape === 'circle') {
          // coords: x, y, radius
          const scaledCoords = [
            Math.round(coords[0] * widthScale),
            Math.round(coords[1] * heightScale),
            Math.round(coords[2] * Math.min(widthScale, heightScale))
          ].join(',');
          area.setAttribute('coords', scaledCoords);
        } else if (shape === 'rect') {
          // coords: x1, y1, x2, y2
          const scaledCoords = [
            Math.round(coords[0] * widthScale),
            Math.round(coords[1] * heightScale),
            Math.round(coords[2] * widthScale),
            Math.round(coords[3] * heightScale)
          ].join(',');
          area.setAttribute('coords', scaledCoords);
        }
      }
    });
  };

  const handleImageLoad = () => {
    setImageLoaded(true);
    scaleImageMap();
  };

  return (
    <div className={styles.roomContainer}>
      <img 
        ref={imageRef}
        src={imageUrl} 
        alt="Escape Room" 
        className={styles.backgroundImage}
        useMap="#room-map"
        onLoad={handleImageLoad}
      />
      <map name="room-map" ref={mapRef}>
        {areas.map((area) => (
          <area
            key={area.id}
            shape="circle"
            coords={`${area.x},${area.y},${area.radius}`}
            data-original-coords={`${area.x},${area.y},${area.radius}`}
            alt={`${area.name} Challenge`}
            onClick={(e) => handleAreaClick(e, area.id)}
            className={styles.mapArea}
            data-tooltip={area.name}
          />
        ))}
      </map>
    </div>
  );
};

export default RoomImage;

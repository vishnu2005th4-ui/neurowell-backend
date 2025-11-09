import { useEffect, useState } from 'react';
import { useNavigation } from 'react-router-dom';

export default function LoadingOverlay() {
  const navigation = useNavigation();
  const [showDelayed, setShowDelayed] = useState(false);

  useEffect(() => {
    if (navigation.state === 'loading') {
      const timer = setTimeout(() => setShowDelayed(true), 400);
      return () => clearTimeout(timer);
    } else {
      setShowDelayed(false);
    }
  }, [navigation.state]);

  if (navigation.state !== 'loading' || !showDelayed) {
    return null;
  }

  return (
    <div className="loading-overlay">
      <div className="loading-content">
        <div className="spinner" />
        <p className="loading-text">Loading...</p>
      </div>
    </div>
  );
}
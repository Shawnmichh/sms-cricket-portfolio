import { useState, useEffect } from 'react';

export function useIsTouchDevice() {
  // Start assuming touch device on mobile, wait for mouse movement to prove otherwise
  const [isTouchDevice, setIsTouchDevice] = useState(true);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        setIsTouchDevice(false);
      }
    };

    const handleTouchStart = () => {
      setIsTouchDevice(true);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('touchstart', handleTouchStart);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchstart', handleTouchStart);
    };
  }, []);

  return isTouchDevice;
}

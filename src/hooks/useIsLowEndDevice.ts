import { useState, useEffect } from 'react';

export function useIsLowEndDevice() {
  const [isLowEnd, setIsLowEnd] = useState(false);

  useEffect(() => {
    // Check logical processor count (<= 4 usually means a low-end or older mobile device, as modern flagships have 6-8+)
    const lowCores = (navigator.hardwareConcurrency || 4) <= 4;
    
    // Check device memory (<= 4GB RAM is another strong indicator, if the API is supported)
    // @ts-ignore - deviceMemory is non-standard but heavily supported in Chromium
    const lowRAM = navigator.deviceMemory && navigator.deviceMemory <= 4;

    // We consider it low end if either heuristic flags it
    if (lowCores || lowRAM) {
      setIsLowEnd(true);
    }
  }, []);

  return isLowEnd;
}

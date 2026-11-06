import { useLayoutEffect, useRef, useState } from 'react';

export default function MapItemPopup({ children }) {
  const popupRef = useRef(null);
  const [position, setPosition] = useState(null);

  useLayoutEffect(() => {
    const popup = popupRef.current;
    const marker = popup.parentElement;
    const canvas = marker.closest('.school-map-canvas');
    const place = () => {
      const bounds = canvas.getBoundingClientRect();
      const origin = marker.getBoundingClientRect();
      const x = origin.left - bounds.left;
      const y = origin.top - bounds.top;
      const padding = 10;
      const gap = 24;
      const width = Math.min(280, bounds.width - padding * 2);
      const desiredHeight = Math.min(310, popup.scrollHeight + 2);
      const below = Math.max(0, bounds.height - y - gap - padding);
      const above = Math.max(0, y - gap - padding);
      const opensUp = below < desiredHeight && above > below;
      const maxHeight = Math.min(310, opensUp ? above : below);
      const left = Math.max(padding, Math.min(x - width / 2, bounds.width - width - padding));
      setPosition({
        left: left - x,
        top: opensUp ? 'auto' : gap,
        bottom: opensUp ? gap : 'auto',
        width,
        maxHeight,
      });
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={popupRef} className="building-items" style={position}>
      {children}
    </div>
  );
}

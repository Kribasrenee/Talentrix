
import { useEffect, useRef, useState } from 'react';
import './MaskedHeading.css';

function MaskedHeading({
  text = 'Discover Talent.\nBuild Your Future.',
  src = '/reel.mp4',
  poster = '/reel-poster.jpg',
  fillScale = 1.3,
  parallax = 34,
  trigger = 'view',
  spotlight = true,
  spotlightRadius = 180,
  outline = true
}) {
  const containerRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [pointer, setPointer] = useState({ x: 50, y: 50 });

  const lines = text.split('\n');

  // White text on a transparent background creates the video mask.
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg"
         width="1200" height="280"
         viewBox="0 0 1200 280">
      <g fill="white"
         font-family="Arial, sans-serif"
         font-size="125"
         font-weight="bold">
        ${lines.map((line, index) => `
          <text x="5" y="${95 + index * 115}">
            ${line.replace(/&/g, '&amp;').replace(/</g, '&lt;')}
          </text>
        `).join('')}
      </g>
    </svg>
  `;

  const maskUrl = `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`;

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    if (trigger !== 'view') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.1 });

    observer.observe(element);

    return () => observer.disconnect();
  }, [trigger]);

  const handlePointerMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();

    setPointer({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100
    });
  };

  return (
    <div
      ref={containerRef}
      className={`masked-heading ${visible ? 'is-visible' : ''}`}
      onPointerMove={handlePointerMove}
      style={{
        '--video-mask': maskUrl,
        '--spot-x': `${pointer.x}%`,
        '--spot-y': `${pointer.y}%`,
        '--spot-size': `${spotlightRadius}px`
      }}
    >
      <div className="masked-heading-video">
        <video
          src={src}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onError={() => console.error('Could not load video:', src)}
          style={{
            transform: `scale(${fillScale}) translate(
              ${(50 - pointer.x) * parallax / 100}px,
              ${(50 - pointer.y) * parallax / 100}px
            )`
          }}
        />
      </div>

      

      {spotlight && (
        <div className="masked-heading-spotlight" />
      )}
    </div>
  );
}

export default MaskedHeading;

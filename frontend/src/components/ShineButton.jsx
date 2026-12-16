
import { useRef } from 'react';
import './ShineButton.css';

export default function ShineButton({
  children,
  size = 'md',
  radius = 16,
  tint = '#ffffff',
  tintOpacity = 0.12,
  textColor = '#ffffff',
  lineColor = '#D9B875',
  baseColor = '#32292F',
  intensity = 1,
  idleIntensity = 0.25,
  glow = 1,
  followMouse = true,
  proximity = 180,
  onClick,
  type = 'button',
  disabled = false,
  className = ''
}) {
  const buttonRef = useRef(null);

  const handlePointerMove = (event) => {
    if (!followMouse || !buttonRef.current) return;

    const rect = buttonRef.current.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    buttonRef.current.style.setProperty('--mouse-x', `${x}px`);
    buttonRef.current.style.setProperty('--mouse-y', `${y}px`);
    buttonRef.current.style.setProperty('--shine-opacity', intensity);
  };

  const handlePointerLeave = () => {
    if (!buttonRef.current) return;

    buttonRef.current.style.setProperty(
      '--shine-opacity',
      idleIntensity
    );
  };

  return (
    <button
      ref={buttonRef}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`shine-button shine-button-${size} ${className}`}
      style={{
        '--radius': `${radius}px`,
        '--tint': tint,
        '--tint-opacity': tintOpacity,
        '--text-color': textColor,
        '--line-color': lineColor,
        '--base-color': baseColor,
        '--glow': glow,
        '--proximity': `${proximity}px`,
        '--mouse-x': '50%',
        '--mouse-y': '50%',
        '--shine-opacity': idleIntensity
      }}
    >
      <span className="shine-button-light" />
      <span className="shine-button-border" />
      <span className="shine-button-content">
        {children}
      </span>
    </button>
  );
}

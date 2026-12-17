
import { useEffect, useRef } from 'react';

export default function GhostFibers({
  glowColor = '#A66B86',
  layers = 4,
  twist = 1.5,
  threads = 120,
  fiberStyle = 'lines',
  depthOfField = 1,
  hoverEffect = 'focus',
  intro = true,
  mouseInteraction = true
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const ctx = canvas.getContext('2d');
    const colorVariable = /^var\((--[\w-]+)\)$/.exec(glowColor);
    const resolvedGlowColor = colorVariable
      ? getComputedStyle(container).getPropertyValue(colorVariable[1]).trim()
      : glowColor;

    if (!resolvedGlowColor) {
      throw new Error(`Unable to resolve GhostFibers glow color: ${glowColor}`);
    }

    let width = 0;
    let height = 0;
    let frame = null;
    let isVisible = false;
    let time = 0;

    const mouse = { x: -1000, y: -1000 };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      width = rect.width;
      height = rect.height;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();

    const onMouseMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = event.clientX - rect.left;
      mouse.y = event.clientY - rect.top;
    };

    const onMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    if (mouseInteraction) {
      container.addEventListener('mousemove', onMouseMove);
      container.addEventListener('mouseleave', onMouseLeave);
    }

    const draw = () => {
      time += 0.070;

      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;

      for (let layer = 0; layer < layers; layer++) {
        for (let i = 0; i < threads; i++) {
          const progress = i / threads;

          const x = progress * width;

          const wave =
            Math.sin(progress * 8 + time + layer * 0.7) * 45;

          const curve =
            Math.sin(progress * Math.PI * twist + time * 0.6) * 65;

          const y =
            centerY +
            wave +
            curve +
            (layer - layers / 2) * 22;

          const distance = Math.hypot(
            mouse.x - x,
            mouse.y - y
          );

          const mouseBoost =
            hoverEffect === 'focus' && distance < 180 ? 1.8 : 1;

          const opacity =
            (0.24 + layer * 0.07) *
            depthOfField *
            mouseBoost;

          ctx.beginPath();

          ctx.moveTo(x - 100, y - 35);

          ctx.bezierCurveTo(
            x - 35,
            y - 85 + Math.sin(time + progress * 5) * 20,
            x + 35,
            y + 85 + Math.cos(time + progress * 4) * 20,
            x + 100,
            y + 35
          );

          ctx.strokeStyle = resolvedGlowColor;
          ctx.globalAlpha = Math.min(opacity, 0.9);
          ctx.lineWidth = fiberStyle === 'lines' ? 1.8 : 1;

          ctx.shadowBlur = 12;
          ctx.shadowColor = resolvedGlowColor;

          ctx.stroke();

          ctx.shadowBlur = 0;
          ctx.globalAlpha = 1;
        }
      }

      if (intro) {
        const glow = ctx.createRadialGradient(
          centerX,
          centerY,
          10,
          centerX,
          centerY,
          Math.max(width, height) * 0.55
        );

        glow.addColorStop(0, 'rgba(166,107,134,0.12)');
        glow.addColorStop(1, 'rgba(166,107,134,0)');

        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      if (isVisible) {
        frame = requestAnimationFrame(draw);
      } else {
        frame = null;
      }
    };

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;

      if (isVisible && frame === null) {
        frame = requestAnimationFrame(draw);
      } else if (!isVisible && frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
    });

    visibilityObserver.observe(container);

    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      observer.disconnect();
      visibilityObserver.disconnect();

      container.removeEventListener('mousemove', onMouseMove);
      container.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [
    glowColor,
    layers,
    twist,
    threads,
    fiberStyle,
    depthOfField,
    hoverEffect,
    intro,
    mouseInteraction
  ]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        pointerEvents: 'none'
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          width: '100%',
          height: '100%'
        }}
      />
    </div>
  );
}

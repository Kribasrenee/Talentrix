import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useTheme } from '../theme/ThemeContext.jsx';
import SplitFlapText from './SplitFlapText.jsx';

const Topography = lazy(() => import('./Topography.jsx'));
const CursorGrid = lazy(() => import('./CursorGrid.jsx'));

function useVisibleEffect() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: '160px 0px', threshold: 0.01 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, visible];
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
  className = '',
  children,
  plainTitle = false,
}) {
  const { theme } = useTheme();
  const [effectRef, visible] = useVisibleEffect();
  const reduceMotion =
    typeof window !== 'undefined'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const gold = theme === 'dark' ? '#d9b766' : '#8a6d2f';
  const copyClass = children ? 'page-header-copy page-header-copy--custom' : 'page-header-copy';

  return (
    <section ref={effectRef} className={`shared-page-header ${className}`.trim()}>
      {visible && (
        <Suspense fallback={null}>
          <Topography
            className="shared-page-header-effect"
            color={gold}
            lineCount={18}
            lineWidth={0.65}
            majorLines
            elevation={1.15}
            scale={1.45}
            tilt={42}
            speed={reduceMotion ? 0 : 0.12}
            fog={0.58}
            glow={0.35}
            brightness={theme === 'dark' ? 0.72 : 0.48}
            opacity={theme === 'dark' ? 0.2 : 0.12}
            mouseInteraction={!reduceMotion}
            hoverEffect="trace"
            markers="none"
            intro={!reduceMotion}
            lightMode={false}
            aria-hidden="true"
          />
        </Suspense>
      )}

      <div className={copyClass}>
        {eyebrow && <span className="shared-page-eyebrow">{eyebrow}</span>}
        {title && (
          <h1 className="shared-page-title">
            {plainTitle ? title : (
              <SplitFlapText
                text={title}
                padTo={0}
                fontSize="clamp(18px, 5.4vw, 27px)"
                gap={0}
                tileRadius={0}
                tileStyle="minimal"
                textColor="var(--theme-text)"
                className="shared-page-title-effect"
                flipsPerChar={2}
                stagger={0.015}
              />
            )}
          </h1>
        )}
        {description && <p className="shared-page-description">{description}</p>}
        {children}
      </div>
      {action && <div className="shared-page-action">{action}</div>}
    </section>
  );
}

export function InteractiveSection({
  children,
  className = '',
  as: Component = 'div',
  interactive = true,
}) {
  const { theme } = useTheme();
  const [effectRef, visible] = useVisibleEffect();
  const reduceMotion =
    typeof window !== 'undefined'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile =
    typeof window !== 'undefined'
    && window.matchMedia('(max-width: 760px)').matches;
  const enabled = interactive && !mobile && !reduceMotion;
  const gold = theme === 'dark' ? '#d9b766' : '#8a6d2f';

  return (
    <Component ref={effectRef} className={`interactive-section ${className}`.trim()}>
      {enabled && visible && (
        <Suspense fallback={null}>
          <CursorGrid
            className="interactive-section-effect"
            cellSize={52}
            color={gold}
            gridColor={gold}
            radius={150}
            falloff="smooth"
            highlight="area"
            holdTime={420}
            fadeDuration={800}
            lineWidth={0.7}
            maxOpacity={0.24}
            fillOpacity={0.025}
            gridOpacity={0.07}
            gridStyle="lines"
            cellGap={2}
            cellRadius={3}
            edgeFade={0.12}
            intro={!reduceMotion}
            clickPulse
            pulseSpeed={650}
            ambient={0}
          />
        </Suspense>
      )}
      {children}
    </Component>
  );
}

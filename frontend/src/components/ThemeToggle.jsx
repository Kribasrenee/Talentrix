import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../theme/ThemeContext.jsx';

function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`.trim()}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
      title={`Switch to ${isDark ? 'light' : 'dark'} theme`}
      aria-pressed={isDark}
      onClick={toggleTheme}
    >
      <span className="theme-toggle-track" aria-hidden="true">
        <Sun className="theme-toggle-sun" size={14} />
        <Moon className="theme-toggle-moon" size={14} />
        <span className="theme-toggle-thumb" />
      </span>
    </button>
  );
}

export default ThemeToggle;

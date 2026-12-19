import { useDispatch, useSelector } from 'react-redux';
import { setTheme, toggleMode } from '../store/uiSlice';
import { THEMES } from '../constants';

// Three colour themes plus a light/dark switch.
export default function ThemeSwitcher() {
  const dispatch = useDispatch();
  const { theme, mode } = useSelector((s) => s.ui);
  const dark = mode === 'dark';

  return (
    <div className="theme-switch" role="group" aria-label="Colour theme">
      {THEMES.map((t) => (
        <button
          key={t.value}
          type="button"
          className="swatch"
          style={{ background: t.color }}
          title={`${t.label} theme`}
          aria-label={`${t.label} theme`}
          aria-pressed={theme === t.value}
          onClick={() => dispatch(setTheme(t.value))}
        />
      ))}
      <button
        type="button"
        className="mode-btn"
        title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        onClick={() => dispatch(toggleMode())}
      >
        {dark ? '☀' : '☾'}
      </button>
    </div>
  );
}

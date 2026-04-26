import { useLangDetect } from '../hooks/useLangDetect';

/**
 * LangBadge
 * Renders a small pill showing the detected language of `text`.
 * Invisible when text is empty or detected as English.
 * 
 * Props:
 *  text        — the current input string being typed
 *  className   — extra className for positioning
 *  showAlways  — if true, shows even for English
 */
export const LangBadge = ({ text = '', className = '', showAlways = false }) => {
  const lang = useLangDetect(text, 200);

  // Don't show until the user has typed a bit
  const shouldShow = text.trim().length >= 2 && (showAlways || !lang.isEnglish);

  return (
    <span
      className={`lang-badge ${shouldShow ? 'lang-badge--visible' : ''} ${className}`}
      aria-live="polite"
      aria-label={shouldShow ? `Detected language: ${lang.label}` : ''}
    >
      {shouldShow && (
        <>
          <span className="lang-badge__flag">{lang.flag}</span>
          <span className="lang-badge__label">{lang.label}</span>
          {!lang.isEnglish && (
            <span className="lang-badge__hint">· will translate</span>
          )}
        </>
      )}
    </span>
  );
};

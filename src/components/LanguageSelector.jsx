import { Languages } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const LanguageSelector = ({ className = '' }) => {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Languages size={14} className="text-muted" />
      <select
        aria-label={t('language')}
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        className="bg-surface2 border border-border rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-accent"
      >
        <option value="en">{t('english')}</option>
        <option value="hi">{t('hindi')}</option>
        <option value="mr">{t('marathi')}</option>
      </select>
    </div>
  );
};


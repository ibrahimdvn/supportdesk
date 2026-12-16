import { useLanguageStore } from '../../store/useLanguageStore';
import { Globe } from 'lucide-react';

export default function LanguageSelector() {
  const { language, setLanguage } = useLanguageStore();

  return (
    <div className="flex items-center gap-1 bg-card border border-border p-1 rounded-md shrink-0" aria-label="Language">
      <div className="p-1 text-muted-foreground/60 hidden sm:block">
        <Globe className="w-3.5 h-3.5" />
      </div>
      <button
        onClick={() => setLanguage('tr')}
        aria-pressed={language === 'tr'}
        className={`px-2 py-1 text-xs font-semibold rounded transition-colors ${
          language === 'tr'
            ? 'bg-muted text-foreground'
            : 'text-muted-foreground hover:text-foreground hover:bg-muted'
        }`}
      >
        TR
      </button>
      <button
        onClick={() => setLanguage('en')}
        aria-pressed={language === 'en'}
        className={`px-2 py-1 text-xs font-semibold rounded transition-colors ${
          language === 'en'
            ? 'bg-muted text-foreground'
            : 'text-muted-foreground hover:text-foreground hover:bg-muted'
        }`}
      >
        EN
      </button>
    </div>
  );
}

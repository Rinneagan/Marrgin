export type PoemLanguage = "en" | "tw";

const LANGUAGES: { code: PoemLanguage; name: string }[] = [
  { code: "en", name: "English" },
  { code: "tw", name: "Twi" },
];

interface LanguageSwitchProps {
  language: PoemLanguage;
  onChange: (language: PoemLanguage) => void;
}

export default function LanguageSwitch({ language, onChange }: LanguageSwitchProps) {
  return (
    <div role="group" aria-label="Poem language" className="mb-12 flex justify-center font-sans">
      <div className="flex items-center rounded-full border border-gray-200 dark:border-gray-800 p-1">
        {LANGUAGES.map(({ code, name }) => (
          <button
            key={code}
            type="button"
            onClick={() => onChange(code)}
            aria-pressed={language === code}
            className={`min-w-24 px-5 py-2 rounded-full text-base font-medium transition-colors ${
              language === code
                ? "bg-accent text-white dark:bg-neutral-100 dark:text-neutral-900"
                : "text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white"
            }`}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}

import { MoonIcon, SunIcon } from "../icons";
import { onTrusted } from "../events";

interface ThemeToggleProps {
  theme: "light" | "dark";
  toggleTheme: () => void;
}

export const ThemeToggle = ({ theme, toggleTheme }: ThemeToggleProps) => {
  return (
    <button
      onClick={onTrusted(toggleTheme)}
      className={`
        w-6 h-6 flex items-center justify-center 
        relative overflow-hidden
        text-gray-600 hover:text-purple-600 dark:text-gray-400 dark:hover:text-purple-400 
        bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600
        rounded-full shadow-sm hover:shadow-md
        transition-all duration-300
        transform hover:scale-110
      `}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
    >
      <div className="relative z-10 transition-transform duration-500 hover:scale-110">
        {theme === "dark" ? <MoonIcon /> : <SunIcon />}
      </div>
    </button>
  );
};

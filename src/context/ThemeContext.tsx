import React from 'react';
import { useColorScheme } from 'react-native';
import { getAppPalette, getNavigationTheme, getPaperTheme, ThemeMode } from '../theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemePreference = 'system' | ThemeMode;

const THEME_PREFERENCE_KEY = 'theme.preference';

type ThemeContextValue = {
  preference: ThemePreference;
  mode: ThemeMode;
  palette: ReturnType<typeof getAppPalette>;
  paperTheme: ReturnType<typeof getPaperTheme>;
  navigationTheme: ReturnType<typeof getNavigationTheme>;
  setPreference: (preference: ThemePreference) => Promise<void>;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
};

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] = React.useState<ThemePreference>('system');
  const mode: ThemeMode = preference === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : preference;

  React.useEffect(() => {
    let mounted = true;

    const loadPreference = async () => {
      try {
        const savedPreference = await AsyncStorage.getItem(THEME_PREFERENCE_KEY);

        if (!mounted || !savedPreference) {
          return;
        }

        if (savedPreference === 'system' || savedPreference === 'light' || savedPreference === 'dark') {
          setPreferenceState(savedPreference);
        }
      } catch {
        // Keep default system mode if loading preference fails.
      }
    };

    void loadPreference();

    return () => {
      mounted = false;
    };
  }, []);

  const setPreference = React.useCallback(async (nextPreference: ThemePreference) => {
    setPreferenceState(nextPreference);
    try {
      await AsyncStorage.setItem(THEME_PREFERENCE_KEY, nextPreference);
    } catch {
      // Preference remains applied in-memory even if persistence fails.
    }
  }, []);

  const value = React.useMemo<ThemeContextValue>(() => {
    return {
      preference,
      mode,
      palette: getAppPalette(mode),
      paperTheme: getPaperTheme(mode),
      navigationTheme: getNavigationTheme(mode),
      setPreference,
      setMode: (nextMode: ThemeMode) => {
        void setPreference(nextMode);
      },
      toggleMode: () => {
        void setPreference(mode === 'dark' ? 'light' : 'dark');
      },
    };
  }, [mode, preference, setPreference]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const context = React.useContext(ThemeContext);

  if (!context) {
    throw new Error('useAppTheme must be used within a ThemeProvider');
  }

  return context;
}
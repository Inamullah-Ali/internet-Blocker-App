import { DefaultTheme } from 'react-native-paper';

export const darkTheme = {
  ...DefaultTheme,
  dark: true,
  colors: {
    ...DefaultTheme.colors,
    primary: '#7C5CFF',
    accent: '#4DD0E1',
    background: '#07070b',
    surface: 'rgba(255,255,255,0.03)',
    text: '#e6eef7',
  },
};

export default darkTheme;

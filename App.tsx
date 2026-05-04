/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React from 'react';
import { StatusBar } from 'react-native';
import { Provider as PaperProvider } from 'react-native-paper';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import MainNavigator from './src/navigation/MainNavigator';
import { InstalledAppsProvider } from './src/context/InstalledAppsContext';
import { darkTheme } from './src/theme';

const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: darkTheme.colors.primary,
    background: darkTheme.colors.background,
    card: 'rgba(12,14,18,0.95)',
    text: darkTheme.colors.text,
    border: 'rgba(255,255,255,0.06)',
    notification: '#FF6B6B',
  },
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: darkTheme.colors.background }}>
      <SafeAreaProvider>
        <PaperProvider theme={darkTheme}>
          <StatusBar barStyle="light-content" translucent={false} />
          <InstalledAppsProvider>
            <NavigationContainer theme={navigationTheme}>
              <MainNavigator />
            </NavigationContainer>
          </InstalledAppsProvider>
        </PaperProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React from 'react';
import { StatusBar } from 'react-native';
import { Provider as PaperProvider } from 'react-native-paper';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import MainNavigator from './src/navigation/MainNavigator';
import { InstalledAppsProvider } from './src/context/InstalledAppsContext';
import { AppLockProvider } from './src/context/AppLockContext';
import AppLockGate from './src/components/AppLockGate';
import { ThemeProvider, useAppTheme } from './src/context/ThemeContext';

export default function App() {
  return (
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  );
}

function AppShell() {
  const { mode, palette, paperTheme, navigationTheme } = useAppTheme();

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: palette.background }}>
      <SafeAreaProvider>
        <PaperProvider theme={paperTheme}>
          <StatusBar
            barStyle={mode === 'dark' ? 'light-content' : 'dark-content'}
            backgroundColor={palette.background}
            translucent={false}
          />
          <AppLockProvider>
            <AppLockGate>
              <InstalledAppsProvider>
                <NavigationContainer theme={navigationTheme}>
                  <MainNavigator />
                </NavigationContainer>
              </InstalledAppsProvider>
            </AppLockGate>
          </AppLockProvider>
        </PaperProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

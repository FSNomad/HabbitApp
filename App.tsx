import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { RootNavigator } from './src/navigation/RootNavigator';
import { CelebrationOverlay } from './src/modals/CelebrationOverlay';
import { useSoundSetup } from './src/hooks/useSoundSetup';
import { useNotifications } from './src/hooks/useNotifications';
import { COLORS } from './src/constants/theme';

const NavTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: COLORS.bg,
    card: COLORS.cardDark,
    border: COLORS.border,
    primary: COLORS.purple,
    text: COLORS.text,
  },
};

function AppInner() {
  useSoundSetup();
  useNotifications();
  return (
    <NavigationContainer theme={NavTheme}>
      <StatusBar style="light" />
      <RootNavigator />
      <CelebrationOverlay />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <AppInner />
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}

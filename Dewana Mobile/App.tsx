// Dewana Mobile - Main App Entry Point
import React, { useState, useEffect, useCallback } from 'react';
import { StatusBar, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as SplashScreenExpo from 'expo-splash-screen';

// Contexts
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext';

// Screens & Navigation
import { SplashScreen } from './src/screens/SplashScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { DrawerNavigator } from './src/navigation/DrawerNavigator';
import { CreateEventScreen } from './src/screens/CreateEventScreen';
import { EditEventScreen } from './src/screens/EditEventScreen';
import { EventViewScreen } from './src/screens/EventViewScreen';
import { CheckInScreen } from './src/screens/CheckInScreen';

import type { RootStackParamList } from './src/types';

// Keep the splash screen visible while we fetch resources
SplashScreenExpo.preventAutoHideAsync();

const Stack = createNativeStackNavigator<RootStackParamList>();

function AppContent() {
  const { user, loading } = useAuth();
  const { isDark, theme } = useTheme();
  const [showSplash, setShowSplash] = useState(true);
  const [appIsReady, setAppIsReady] = useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        // Pre-load any resources here if needed
      } catch (e) {
        console.warn(e);
      } finally {
        setAppIsReady(true);
      }
    }

    prepare();
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (appIsReady) {
      await SplashScreenExpo.hideAsync();
    }
  }, [appIsReady]);

  const handleSplashFinish = () => {
    setShowSplash(false);
  };

  if (!appIsReady) {
    return null;
  }

  // Show custom splash screen first
  if (showSplash && !loading) {
    return (
      <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
        <StatusBar
          barStyle="light-content"
          backgroundColor="#13141A"
          translucent
        />
        <SplashScreen onFinish={handleSplashFinish} />
      </View>
    );
  }

  // Show loading while checking auth
  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#13141A' }} onLayout={onLayoutRootView}>
        <StatusBar
          barStyle="light-content"
          backgroundColor="#13141A"
          translucent
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.bgPrimary}
        translucent
      />
      <NavigationContainer
        theme={{
          dark: isDark,
          colors: {
            primary: '#FF7A3D',
            background: theme.bgPrimary,
            card: theme.card,
            text: theme.textPrimary,
            border: theme.border,
            notification: '#FF7A3D',
          },
        }}
      >
        {user ? (
          <Stack.Navigator
            screenOptions={{
              headerShown: false,
              animation: 'slide_from_right',
            }}
          >
            <Stack.Screen name="Main" component={DrawerNavigator} />
            <Stack.Screen name="CreateEvent" component={CreateEventScreen} />
            <Stack.Screen name="EditEvent" component={EditEventScreen} />
            <Stack.Screen name="EventView" component={EventViewScreen} />
            <Stack.Screen name="CheckIn" component={CheckInScreen} />
          </Stack.Navigator>
        ) : (
          <LoginScreen />
        )}
      </NavigationContainer>
    </View>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

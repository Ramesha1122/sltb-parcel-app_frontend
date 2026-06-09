// app/_layout.tsx
// Master structural layout wrapper configuration shell loading global typography tokens cleanly

import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { Colors } from '../constants/Colors';

// 1. Import the fonts and the loader engine directly as modules
import { 
  useFonts, 
  ProtestStrike_400Regular 
} from '@expo-google-fonts/protest-strike';
import { 
  Poppins_400Regular, 
  Poppins_500Medium, 
  Poppins_600SemiBold, 
  Poppins_700Bold 
} from '@expo-google-fonts/poppins';

// Prevent the native splash screen from auto-hiding until our custom fonts load
SplashScreen.preventAutoHideAsync();

export default function MasterRootLayout() {
  // 2. Pass the direct modules to the useFonts hook (No messy .ttf file paths needed!)
  const [fontsLoaded, fontError] = useFonts({
    'ProtestStrike-Regular': ProtestStrike_400Regular,
    'Poppins-Regular': Poppins_400Regular,
    'Poppins-Medium': Poppins_500Medium,
    'Poppins-SemiBold': Poppins_600SemiBold,
    'Poppins-Bold': Poppins_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      // Hide the native splash screen once fonts are safely registered in memory
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  // Prevent app rendering until font pipelines are confirmed operational
  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <>
      <StatusBar style="light" backgroundColor={Colors.primary} />
      
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: Colors.background }
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(customer)" />
        <Stack.Screen name="(conductor)" />
        <Stack.Screen name="(counter)" />
      </Stack>
    </>
  );
}
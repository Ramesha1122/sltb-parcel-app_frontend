// app/(auth)/_layout.tsx
// Sub-navigation layout manager for the Authentication screen track

import React from 'react';
import { Stack } from 'expo-router';
import { Colors } from '../../constants/Colors';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false, // Hides default top bars so we can design beautiful screens
        animation: 'slide_from_right', // Smooth sliding effect when pushing screens
        contentStyle: { backgroundColor: Colors.background } // Light grey design canvas base
      }}
    >
      <Stack.Screen name="index" />  
      <Stack.Screen name="welcome" />
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="forgot-password" />
    </Stack>
  );
}
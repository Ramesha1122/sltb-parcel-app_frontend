// app/index.tsx
// Brand Splash Screen Gateway with Interactive Golden Loading Indicator

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Image, Platform, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '../constants/Colors';
import { Sizes } from '../constants/Sizes';

export default function BrandSplashGateway() {
  const router = useRouter();

  useEffect(() => {
    const handleSplashRouteTimer = async () => {
      try {
        // ⏱️ Hold the splash branding visuals on screen for exactly 3 seconds
        await new Promise(resolve => setTimeout(resolve, 3000));

        // Check if an existing session token is already stored on the device
        const token = await AsyncStorage.getItem('user_token');
        const role = await AsyncStorage.getItem('user_role');

        if (token && role) {
          // If logged in, automatically push straight to their respective role dashboard
          switch (role.toLowerCase()) {
            case 'customer':
              router.replace('/(customer)' as any);
              break;
            case 'conductor':
              router.replace('/(conductor)' as any);
              break;
            case 'counter_staff':
            case 'counter staff':
              router.replace('/(counter)' as any);
              break;
            default:
              router.replace('/(auth)/welcome' as any);
          }
        } else {
          // No user data found -> Route directly forward to the Welcome page layout
          router.replace('/(auth)/welcome' as any);
        }
      } catch (error) {
        // Safety channel: if disk reading crashes, safely push to welcome screen
        router.replace('/(auth)/welcome' as any);
      }
    };

    handleSplashRouteTimer();
  }, []);

  return (
    <View style={styles.splashScaffold}>
      
      {/* Centered Corporate Identity Layout Area */}
      <View style={styles.brandContainer}>
        {/* Official Blue Circular SLTB Crest Graphic Asset */}
        <Image
          source={require('../assets/images/sltb-logo.png')}
          style={styles.splashLogoCrest}
          resizeMode="contain"
        />

        {/* Branded Title styled with Protest Strike typography */}
        <Text style={styles.splashTitleText}>SLTB PARCEL</Text>

        {/* 🔄 BRAND LOADING INDICATOR — Styled to match your Golden Yellow accent color */}
        <ActivityIndicator 
          size="large" 
          color="#FFCC00" 
          style={styles.loadingIndicatorStyle} 
        />
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  splashScaffold: {
    flex: 1,
    backgroundColor: '#8B0000', // Hardcoded Maroon Red matching your brand canvas perfectly
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingHorizontal: 24,
  },
  splashLogoCrest: {
    width: 240, // Expanded display layout boundary size for high fidelity resolution
    height: 130,
    marginBottom: 20,
  },
  splashTitleText: {
    fontFamily: 'ProtestStrike-Regular', // Your chosen custom brand heading font
    fontSize: 28,                       // High impact 28px display scale
    color: '#FFCC00',                   // Golden Yellow tint matching your visual specification
    letterSpacing: 0.5,
    textAlign: 'center',
    ...Platform.select({
      android: {
        fontWeight: 'bold', // Extra rendering weight clarity on Android test devices
      },
    }),
  },
  loadingIndicatorStyle: {
    marginTop: 32, // 🛠️ Adds a clean 32px separation gap directly underneath "SLTB PARCEL"
  },
});
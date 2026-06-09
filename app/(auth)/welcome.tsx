// app/(auth)/welcome.tsx
// High-Fidelity Welcome Onboarding - Matched to Welcome page_6.jpg

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts, ProtestStrike_400Regular } from '@expo-google-fonts/protest-strike';
import { Poppins_500Medium, Poppins_600SemiBold } from '@expo-google-fonts/poppins';
import { Colors } from '../../constants/Colors';

const { height } = Dimensions.get('window');

export default function WelcomeScreen() {
  const router = useRouter();

  const [fontsLoaded] = useFonts({
    'ProtestStrike-Regular': ProtestStrike_400Regular,
    'Poppins-Medium': Poppins_500Medium,
    'Poppins-SemiBold': Poppins_600SemiBold,
  });

  if (!fontsLoaded) {
    return <View style={styles.loadingFallback} />;
  }

  return (
    <View style={styles.scaffoldContainer}>
      <StatusBar style="light" translucent backgroundColor="transparent" />

      {/* Hero Bus Image */}
      <View style={styles.imageContainer}>
        <Image
          source={require('../../assets/images/bus-bg.jpg')}
          style={styles.heroBusImage}
          resizeMode="cover"
        />
        <View style={styles.darkGradientOverlay} />
      </View>

      {/* White Content Card */}
      <View style={styles.contentDesignSheet}>
        
        {/* Brand Logo & Title */}
        <View style={styles.brandGroup}>
          <Image
            source={require('../../assets/images/sltb-logo.png')}
            style={styles.brandEmblemLogo}
            resizeMode="contain"
          />
          <Text style={styles.brandTitleText}>SLTB PARCEL</Text>
        </View>

        {/* Description */}
        <Text style={styles.taglineDescriptionText}>
          Manage, deliver, and track parcels with ease.
        </Text>

        {/* Get Started Button */}
        <TouchableOpacity
          style={styles.getStartedButton}
          activeOpacity={0.85}
          onPress={() => router.push('/(auth)/login' as any)}
        >
          <Text style={styles.buttonLabelText}>Get Started</Text>
        </TouchableOpacity>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingFallback: {
    flex: 1,
    backgroundColor: '#8B0000',
  },
  scaffoldContainer: {
    flex: 1,
    backgroundColor: Colors.white,
  },

  /* ==================== IMAGE SECTION ==================== */
  imageContainer: {
    height: height * 0.515,        // Increased slightly for better hero presence
    width: '100%',
  },
  heroBusImage: {
    width: '100%',
    height: '100%',
  },
  darkGradientOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.15)', // Slightly stronger overlay
  },

  /* ==================== CONTENT CARD ==================== */
  contentDesignSheet: {
    flex: 1,
    backgroundColor: Colors.white,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    marginTop: -42,                    // Stronger overlap
    paddingHorizontal: 32,
    paddingTop: 40,
    paddingBottom: 40,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },

  brandGroup: {
    alignItems: 'center',
    marginBottom: 32,
  },
  brandEmblemLogo: {
    width: 170,
    height: 94,
    marginBottom: 10,
  },
  brandTitleText: {
    fontFamily: 'ProtestStrike-Regular',
    fontSize: 35,
    color: '#FFCC00',
    letterSpacing: 1,
    textAlign: 'center',
  },

  taglineDescriptionText: {
    fontFamily: 'Poppins-Medium',
    fontSize: 20.5,
    color: '#111111',
    textAlign: 'center',
    lineHeight: 31,
    maxWidth: 340,
    marginBottom: 52,               // Balanced spacing before button
  },

  getStartedButton: {
    backgroundColor: '#7A0000',
    width: '100%',
    height: 56,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',

    shadowColor: '#7A0000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 6,
  },

  buttonLabelText: {
    fontFamily: 'Poppins-SemiBold',
    color: Colors.white,
    fontSize: 17,
    letterSpacing: 0.4,
  },
});
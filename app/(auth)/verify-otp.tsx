// app/(auth)/verify-otp.tsx

import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  ImageBackground, 
  Image, 
  ActivityIndicator, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView 
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors } from '../../constants/Colors';
import API from '../../services/api';

export default function VerifyOtpScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams(); 

  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorFeedback, setErrorFeedback] = useState<string | null>(null);

  const handleVerifyOtp = async () => {
    setErrorFeedback(null);

    if (!otpCode.trim() || otpCode.trim().length !== 6) {
      setErrorFeedback('Please enter the full 6-digit verification code.');
      return;
    }

    setLoading(true);
    try {
      await API.post('/api/auth/verify-otp', {
        email: email,
        otp: otpCode.trim(),
      });

      setLoading(false);

      // Navigate to reset password screen
      router.push({
        pathname: '/(auth)/reset-password',
        params: { email: email, otp: otpCode.trim() }
      });
    } catch (error: any) {
      setLoading(false);
      const message = error.response?.data?.message || 'Invalid or expired OTP pin token.';
      setErrorFeedback(message);
      console.error("Verify OTP Error:", error.response?.data);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={styles.scaffold}
    >
      <ImageBackground 
        source={require('../../assets/images/bus-bg.jpg')} 
        style={styles.background} 
        blurRadius={4}
      >
        <StatusBar style="light" translucent backgroundColor="transparent" />
        <View style={styles.overlay} />

        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.card}>
            
            <Image 
              source={require('../../assets/images/sltb-logo.png')} 
              style={styles.logo} 
              resizeMode="contain" 
            />

            <Text style={styles.title}>Verify Code</Text>
            
            <Text style={styles.descriptionText}>
              Enter the secure 6-digit code sent to {'\n'}
              <Text style={{ fontWeight: '600' }}>{email}</Text>
            </Text>

            {errorFeedback && (
              <View style={styles.errorAlertPanel}>
                <Text style={styles.errorAlertText}>{errorFeedback}</Text>
              </View>
            )}

            <View style={styles.inputFieldBlock}>
              <Text style={styles.label}>OTP Verification Pin</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter 6-digit code"
                placeholderTextColor="#A1A1A1"
                keyboardType="number-pad"
                maxLength={6}
                value={otpCode}
                onChangeText={setOtpCode}
              />
            </View>

            <TouchableOpacity 
              style={styles.actionButton} 
              onPress={handleVerifyOtp} 
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.actionButtonText}>Verify Token</Text>
              )}
            </TouchableOpacity>

          </View>
        </ScrollView>
      </ImageBackground>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scaffold: { flex: 1 },
  background: { flex: 1, width: '100%', height: '100%' },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0, 0, 0, 0.28)' },
  scrollContainer: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 },
  card: { 
    backgroundColor: 'rgba(255, 255, 255, 0.96)', 
    borderRadius: 36, 
    padding: 24, 
    width: '100%', 
    maxWidth: 365, 
    alignItems: 'center', 
    elevation: 8 
  },
  logo: { width: 130, height: 68, marginBottom: 12 },
  title: { fontSize: 23, fontWeight: '600', color: '#111111', marginBottom: 16, textAlign: 'center' },
  descriptionText: { 
    fontSize: 13, 
    color: '#555555', 
    textAlign: 'center', 
    marginBottom: 24, 
    lineHeight: 18 
  },
  errorAlertPanel: { 
    backgroundColor: '#FEF2F2', 
    borderColor: '#FCA5A5', 
    borderWidth: 1, 
    borderRadius: 10, 
    padding: 12, 
    width: '100%', 
    marginBottom: 16 
  },
  errorAlertText: { color: '#DC2626', fontSize: 13, textAlign: 'center' },
  inputFieldBlock: { width: '100%', marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '500', marginBottom: 6, color: '#222222' },
  input: { 
    height: 52, 
    borderWidth: 1, 
    borderColor: '#E4E4E7', 
    borderRadius: 12, 
    paddingHorizontal: 16, 
    backgroundColor: '#F4F4F5', 
    color: '#111111', 
    width: '100%', 
    textAlign: 'center', 
    letterSpacing: 8, 
    fontSize: 18 
  },
  actionButton: { 
    backgroundColor: '#7A0000', 
    height: 52, 
    borderRadius: 26, 
    justifyContent: 'center', 
    alignItems: 'center', 
    width: '100%', 
    marginTop: 8 
  },
  actionButtonText: { color: '#FFF', fontSize: 16, fontWeight: '600' }
});
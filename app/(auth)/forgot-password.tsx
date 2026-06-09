// app/(auth)/forgot-password.tsx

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
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import API from '../../services/api';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorFeedback, setErrorFeedback] = useState<string | null>(null);
  const [successFeedback, setSuccessFeedback] = useState<string | null>(null);

  const handleRequestOtp = async () => {
    setErrorFeedback(null);
    setSuccessFeedback(null);

    // Validate if the input field is empty
    if (!email.trim()) {
      setErrorFeedback('Please enter your email address.');
      return;
    }

    // Standard Regex validation for email addresses
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorFeedback('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    
    try {
      // GENERATE A RANDOM 6-DIGIT OTP ENTIRELY ON THE FRONT-END
      const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
      const targetEmail = email.trim().toLowerCase();

      // Send both the entered email and generated OTP to the backend API
      const response = await API.post('/api/auth/forgot-password', {
        email: targetEmail,
        otp: generatedOtp,
      });

      setLoading(false);
      setSuccessFeedback(response.data.message || 'OTP has been sent to your email.');
      
      // Navigate to the verify OTP screen while passing target email and generated OTP as params
      router.push({
        pathname: '/(auth)/verify-otp',
        params: { 
          email: targetEmail,
          otp: generatedOtp // Passing the OTP code to the next screen for validation without DB
        }
      });

    } catch (error: any) {
      setLoading(false);
      const msg = error.response?.data?.message || 'Failed to send OTP. Please try again.';
      setErrorFeedback(msg);
      console.error("Forgot Password Error:", error.response?.data);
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
            
            <Text style={styles.title}>Reset Password</Text>
            
            <Text style={styles.descriptionText}>
              Forgot your password? Enter your registered email to receive a verification code.
            </Text>

            {errorFeedback && (
              <View style={styles.errorAlertPanel}>
                <Text style={styles.errorAlertText}>{errorFeedback}</Text>
              </View>
            )}

            {successFeedback && (
              <View style={styles.successAlertPanel}>
                <Text style={styles.successAlertText}>{successFeedback}</Text>
              </View>
            )}

            <View style={styles.inputFieldBlock}>
              <Text style={styles.label}>Email Address</Text>
              <TextInput
                style={styles.input}
                placeholder="username@gmail.com"
                placeholderTextColor="#A1A1A1"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <TouchableOpacity 
              style={styles.actionButton} 
              onPress={handleRequestOtp} 
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.actionButtonText}>Send OTP Code</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.push('/(auth)/login' as any)}>
              <Text style={styles.backToLoginText}>Back to Log In</Text>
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
  successAlertPanel: { 
    backgroundColor: '#F0FDF4', 
    borderColor: '#BBF7D0', 
    borderWidth: 1, 
    borderRadius: 10, 
    padding: 12, 
    width: '100%', 
    marginBottom: 16 
  },
  successAlertText: { color: '#16A34A', fontSize: 13, textAlign: 'center' },
  inputFieldBlock: { width: '100%', marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '500', marginBottom: 6, color: '#222222' },
  input: { 
    height: 52, 
    borderWidth: 1, 
    borderColor: '#E4E4E7', 
    borderRadius: 12, 
    paddingHorizontal: 16, 
    backgroundColor: '#F4F4F5', 
    color: '#111111', 
    width: '100%' 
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
  actionButtonText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  backToLoginText: { 
    fontSize: 13, 
    color: '#7A0000', 
    textDecorationLine: 'underline', 
    fontWeight: '600',
    marginTop: 12
  },
});
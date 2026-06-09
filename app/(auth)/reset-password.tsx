// app/(auth)/reset-password.tsx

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
import { Ionicons } from '@expo/vector-icons';
import API from '../../services/api';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { email, otp } = useLocalSearchParams(); 

  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorFeedback, setErrorFeedback] = useState<string | null>(null);
  const [successFeedback, setSuccessFeedback] = useState<string | null>(null);

  const handleResetPassword = async () => {
    setErrorFeedback(null);

    if (!newPassword || !confirmNewPassword) {
      setErrorFeedback('Please complete both fields.');
      return;
    }
    if (newPassword.length !== 8) {
      setErrorFeedback('Password must be exactly 8 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorFeedback('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await API.post('/api/auth/reset-password', {
        email: email,
        otp: otp,
        password: newPassword,
      });

      setLoading(false);
      setSuccessFeedback('Password updated successfully!');

      setTimeout(() => {
        router.replace('/(auth)/login');
      }, 1800);
    } catch (error: any) {
      setLoading(false);
      setErrorFeedback(error.response?.data?.message || 'Failed to update password.');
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

            <Text style={styles.title}>New Password</Text>
            <Text style={styles.descriptionText}>
              Type your new password below (Exactly 8 characters).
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

            {/* New Password */}
            <View style={styles.inputFieldBlock}>
              <Text style={styles.label}>New Password</Text>
              <View style={styles.passwordRowContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor="#A1A1A1"
                  secureTextEntry={!isPasswordVisible}
                  maxLength={8}
                  value={newPassword}
                  onChangeText={setNewPassword}
                />
                <TouchableOpacity 
                  style={styles.eyeIcon}
                  onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                >
                  <Ionicons 
                    name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'} 
                    size={22} 
                    color="#666666" 
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Confirm Password */}
            <View style={styles.inputFieldBlock}>
              <Text style={styles.label}>Confirm Password</Text>
              <View style={styles.passwordRowContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor="#A1A1A1"
                  secureTextEntry={!isPasswordVisible}
                  maxLength={8}
                  value={confirmNewPassword}
                  onChangeText={setConfirmNewPassword}
                />
              </View>
            </View>

            <TouchableOpacity 
              style={styles.actionButton} 
              onPress={handleResetPassword} 
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.actionButtonText}>Update Password</Text>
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
  successAlertPanel: { 
    backgroundColor: '#F0FDF4', 
    borderColor: '#BBF7D0', 
    borderWidth: 1, 
    borderRadius: 10, 
    padding: 12, 
    width: '100%', 
    marginBottom: 16 
  },
  successAlertText: { color: '#16A34A', fontSize: 13, textAlign: 'center', fontWeight: '500' },
  inputFieldBlock: { width: '100%', marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '500', marginBottom: 6, color: '#222222' },
  passwordRowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E4E4E7',
    borderRadius: 12,
    backgroundColor: '#F4F4F5',
    paddingRight: 12,
  },
  input: { 
    flex: 1,
    height: 52, 
    paddingHorizontal: 16, 
    color: '#111111',
    fontSize: 16,
  },
  eyeIcon: {
    padding: 8,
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
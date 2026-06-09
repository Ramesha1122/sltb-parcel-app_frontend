// app/(auth)/login.tsx
// High-Fidelity Login Interface Connected to Live Backend with Password Toggle Eye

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
  ScrollView,
  Dimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import { Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold } from '@expo-google-fonts/poppins';
import { Colors } from '../../constants/Colors';
import { Sizes } from '../../constants/Sizes';
import API from '../../services/api'; // Handles your base local network connection routes safely

const { height } = Dimensions.get('window');

export default function LoginScreen() {
  const router = useRouter();

  // Controlled component field input states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Interactive utility tracking states
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorFeedback, setErrorFeedback] = useState<string | null>(null);

  // Safely hook our typography sets directly into device memory
  const [fontsLoaded] = useFonts({
    'Poppins-Regular': Poppins_400Regular,
    'Poppins-Medium': Poppins_500Medium,
    'Poppins-SemiBold': Poppins_600SemiBold,
  });

  if (!fontsLoaded) {
    return <View style={styles.loadingFallback} />;
  }

  // Handle active data transaction directly to your live server endpoints
  const handleLogin = async () => {
    setErrorFeedback(null);

    // 1. Basic empty entry sweep checks
    if (!email.trim() || !password.trim()) {
      setErrorFeedback('Please enter both your email and password.');
      return;
    }

    setLoading(true);

    try {
      // 2. Transmit payloads directly over to your Node/Express server routing tree
      const response = await API.post('/api/auth/login', {
        email: email.trim().toLowerCase(),
        password: password,
      });

      // 3. Extract the verification parameters returned from your database logic
      const { success, token, user, message } = response.data;

      if (success && token && user) {
        // 4. Save authentication strings cleanly inside phone chip storage sets
        // 🎯 FIXED: Profile Screen එකට ගැලපෙන්න Underscores ඉවත් කර කී එක Sync කරන ලදී.
        await AsyncStorage.setItem('userToken', token);
        await AsyncStorage.setItem('userDetails', JSON.stringify(user));

        setLoading(false);

        // 5. Smart Switch Routing: direct user profiles cleanly to their targeted workspace directories
        const userRole = user.role ? user.role.toLowerCase() : 'customer';

        switch (userRole) {
          case 'customer':
            router.replace('/(customer)/dashboard' as any);
            break;
          case 'conductor':
            router.replace('/(conductor)/dashboard' as any);
            break;
          case 'counter_staff':
          case 'counter staff':
          case 'counter':
            router.replace('/(counter)/dashboard' as any);
            break;
          default:
            setErrorFeedback('Authorized profile role mismatch path detected.');
        }
      } else {
        setLoading(false);
        setErrorFeedback(message || 'Invalid account credentials supplied.');
      }
    } catch (error: any) {
      setLoading(false);
      // Automatically parses backend trace codes to capture user mismatches or offline connection notes
      const serverErrorMessage = error.response?.data?.message || 'Cannot establish connection to server node.';
      setErrorFeedback(serverErrorMessage);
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
        blurRadius={Platform.OS === 'ios' ? 8 : 4} // Injects premium design depth texture focus blur
      >
        <StatusBar style="light" translucent backgroundColor="transparent" />
        <View style={styles.overlay} />

        <ScrollView 
          contentContainerStyle={styles.scrollContainer} 
          showsVerticalScrollIndicator={false}
        >
          {/* Main Translucent Presentational Card Layer Container */}
          <View style={styles.card} >
            
            {/* Branding Crest Mark */}
            <Image
              source={require('../../assets/images/sltb-logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />

            <Text style={styles.title}>Log In</Text>

            {/* Dynamic Real-Time Network Error Display Alerts Panel */}
            {errorFeedback && (
              <View style={styles.errorAlertPanel} >
                <Ionicons name="alert-circle" size={18} color="#DC2626" style={{ marginRight: 6 }} />
                <Text style={styles.errorAlertText} >{errorFeedback}</Text>
              </View>
            )}

            {/* Input Form Layout Container Block: Email */}
            <View style={styles.inputFieldBlock} >
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: johndoe@gmail.com"
                placeholderTextColor="#A1A1A1"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  setErrorFeedback(null);
                }}
              />
            </View>

            {/* Input Form Layout Container Block: Secure Password */}
            <View style={styles.inputFieldBlock} >
              <Text style={styles.label}>Password</Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Enter your password"
                  placeholderTextColor="#A1A1A1"
                  secureTextEntry={!isPasswordVisible}
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    setErrorFeedback(null);
                  }}
                />
                <TouchableOpacity
                  style={styles.eyeActionAnchor}
                  activeOpacity={0.6}
                  onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                >
                  <Ionicons
                    name={isPasswordVisible ? 'eye-off' : 'eye'}
                    size={22}
                    color="#555555"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Forgot Password Navigation Target Control Link */}
            <TouchableOpacity
              style={styles.forgotPasswordWrapper}
              onPress={() => router.push('/(auth)/forgot-password' as any)}
            >
              <Text style={styles.forgotPassword}>
                Forgot Password?
              </Text>
            </TouchableOpacity>

            {/* Action Interaction Pillar Pill Button - 52px Standard Height Metric Match */}
            <TouchableOpacity
              style={[styles.loginButton, loading && styles.disabledButton]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color={Colors.white} />
              ) : (
                <Text style={styles.loginButtonText}>
                  Log In
                </Text>
              )}
            </TouchableOpacity>

            {/* Account Routing Footer Navigation Frame Row */}
            <View style={styles.registerRow}>
              <Text style={styles.registerText}>
                Don&apos;t have an account?
              </Text>
              <TouchableOpacity
                onPress={() => router.push('/(auth)/register' as any)}
              >
                <Text style={styles.registerLink}>
                  Register Now
                </Text>
              </TouchableOpacity>
            </View>

          </View>
        </ScrollView>
      </ImageBackground>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  loadingFallback: {
    flex: 1,
    backgroundColor: '#8B0000',
  },
  scaffold: {
    flex: 1,
  },
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.28)', 
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)', 
    borderRadius: 36,
    paddingHorizontal: 28,
    paddingTop: 36,
    paddingBottom: 32,
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  logo: {
    width: 140,
    height: 72,
    marginBottom: 16,
  },
  title: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 24,
    color: '#111111',
    marginBottom: 24,
    textAlign: 'center',
  },
  errorAlertPanel: {
    flexDirection: 'row',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 10,
    padding: 10,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  errorAlertText: {
    fontFamily: 'Poppins-Medium',
    fontSize: 13,
    color: '#DC2626',
    textAlign: 'center',
  },
  inputFieldBlock: {
    width: '100%',
    marginBottom: 18,
  },
  label: {
    fontFamily: 'Poppins-Medium',
    fontSize: 14,
    marginBottom: 8,
    color: '#222222',
    alignSelf: 'flex-start',
  },
  input: {
    height: Sizes.inputHeight || 52, 
    borderWidth: 1,
    borderColor: '#E4E4E7',
    borderRadius: 12, 
    paddingHorizontal: 16,
    backgroundColor: '#F4F4F5',
    fontFamily: 'Poppins-Regular',
    fontSize: 14,
    color: '#111111',
    width: '100%',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E4E4E7',
    borderRadius: 12, 
    paddingLeft: 16,
    paddingRight: 6,
    height: Sizes.inputHeight || 52, 
    backgroundColor: '#F4F4F5',
    width: '100%',
  },
  passwordInput: {
    flex: 1,
    fontFamily: 'Poppins-Regular',
    fontSize: 14,
    color: '#111111',
    height: '100%',
  },
  eyeActionAnchor: {
    width: 36,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  forgotPasswordWrapper: {
    alignSelf: 'flex-start',
    marginBottom: 24,
    marginTop: -4,
  },
  forgotPassword: {
    fontFamily: 'Poppins-Medium',
    fontSize: 13,
    color: '#7A0000',
    textDecorationLine: 'underline',
  },
  loginButton: {
    backgroundColor: '#7A0000', 
    height: Sizes.buttonHeight || 52,
    borderRadius: 26, 
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    marginBottom: 20,
    shadowColor: '#7A0000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  disabledButton: {
    opacity: 0.6,
  },
  loginButtonText: {
    fontFamily: 'Poppins-SemiBold',
    color: Colors.white,
    fontSize: 16,
    letterSpacing: 0.3,
  },
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  registerText: {
    fontFamily: 'Poppins-Regular',
    fontSize: 13,
    color: '#555555',
  },
  registerLink: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 13,
    color: '#7A0000',
    marginLeft: 5,
    textDecorationLine: 'underline',
  },
});
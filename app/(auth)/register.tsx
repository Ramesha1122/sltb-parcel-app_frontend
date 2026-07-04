// app/(auth)/register.tsx
// High-Fidelity Registration Form with Strict 8-Character Password Caps and Depot Selection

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
import { useFonts } from 'expo-font';
import { Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold } from '@expo-google-fonts/poppins';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons'; 
import { Colors } from '../../constants/Colors';
import { Sizes } from '../../constants/Sizes';
import API from '../../services/api';

const { height } = Dimensions.get('window');

export default function RegisterScreen() {
  const router = useRouter();

  // Controlled Form Entry States
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [nic, setNic] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedRole, setSelectedRole] = useState<'customer' | 'conductor' | 'admin'>('customer');
  
  // 🎯 NEW STATE: Tracks selected branch workspace for counter staff administrative routing
  const [selectedDepot, setSelectedDepot] = useState<'Matara Depot' | 'Colombo Depot'>('Matara Depot');

  // Interactive UI utilities
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorFeedback, setErrorFeedback] = useState<string | null>(null);

  const [fontsLoaded] = useFonts({
    'Poppins-Regular': Poppins_400Regular,
    'Poppins-Medium': Poppins_500Medium,
    'Poppins-SemiBold': Poppins_600SemiBold,
  });

  if (!fontsLoaded) {
    return <View style={styles.loadingFallback} />;
  }

  const handleRegistration = async () => {
    setErrorFeedback(null);

    // 1. Check for empty fields
    if (!fullName.trim() || !email.trim() || !password.trim() || !confirmPassword.trim() || !nic.trim() || !phone.trim()) {
      setErrorFeedback('Please populate all input fields.');
      return;
    }

    // 2. Email format check
    const emailValidationRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailValidationRegex.test(email.trim())) {
      setErrorFeedback('Please enter a valid email address format.');
      return;
    }

    // 3. Strict Password Length Verification Check
    if (password.length !== 8) {
      setErrorFeedback('Password must be exactly 8 characters long.');
      return;
    }

    // 4. Confirm Password Match Check
    if (password !== confirmPassword) {
      setErrorFeedback('Password confirmation values do not match.');
      return;
    }

    // 5. Sri Lankan NIC check
    const cleanNic = nic.trim();
    const isOldNic = /^[0-9]{9}[vVxX]$/.test(cleanNic);
    const isNewNic = /^[0-9]{12}$/.test(cleanNic);
    if (!isOldNic && !isNewNic) {
      setErrorFeedback('Invalid Sri Lankan NIC number sequence.');
      return;
    }

    // 6. Sri Lankan Phone Check
    const phoneValidationRegex = /^(?:\+94|0)[7][0-9]{8}$/;
    if (!phoneValidationRegex.test(phone.trim())) {
      setErrorFeedback('Please enter a valid Sri Lankan phone number.');
      return;
    }

    setLoading(true);

    try {
      let formattedRole = 'Customer';
      if (selectedRole === 'conductor') formattedRole = 'Conductor';
      if (selectedRole === 'admin') formattedRole = 'Admin';

      const payload = {
        nic: cleanNic.toUpperCase(),            
        fullName: fullName.trim(),            
        email: email.trim().toLowerCase(),      
        contactNumber: phone.trim(),            
        password: password,                    
        role: formattedRole,
        depot: formattedRole === 'Admin' ? selectedDepot : null // 🎯 NEW PAYLOAD PAIRING: Transmits assigned depot straight to backend
      };

      const response = await API.post('/api/auth/register', payload);

      if (response.status === 201 || response.data.success) {
        setLoading(false);
        router.replace('/(auth)/login' as any);
      } else {
        setLoading(false);
        setErrorFeedback(response.data.message || 'Registration processing encountered an issue.');
      }
    } catch (error: any) {
      setLoading(false);
      const serverErrorMessage = error.response?.data?.message || 'Cannot establish communication with database nodes.';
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
        blurRadius={Platform.OS === 'ios' ? 8 : 4}
      >
        <StatusBar style="light" translucent backgroundColor="transparent" />
        <View style={styles.overlay} />

        <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            
            <Image
              source={require('../../assets/images/sltb-logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />

            <Text style={styles.title}>Create An Account</Text>

            {errorFeedback && (
              <View style={styles.errorAlertPanel}>
                <Text style={styles.errorAlertText}>{errorFeedback}</Text>
              </View>
            )}

            {/* Full Name */}
            <View style={styles.inputFieldBlock}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: John Doe"
                placeholderTextColor="#A1A1A1"
                value={fullName}
                onChangeText={(text) => {
                  setFullName(text);
                  setErrorFeedback(null);
                }}
              />
            </View>

            {/* Email */}
            <View style={styles.inputFieldBlock}>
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

            {/* Password */}
            <View style={styles.inputFieldBlock}>
              <Text style={styles.label}>Password (Max 8 characters)</Text>
              <View style={styles.passwordRowContainer}>
                <TextInput
                  style={styles.passwordTextInput}
                  placeholder="••••••••"
                  placeholderTextColor="#A1A1A1"
                  secureTextEntry={!isPasswordVisible}
                  maxLength={8}
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    setErrorFeedback(null);
                  }}
                />
                <TouchableOpacity
                  style={styles.eyeIconAnchor}
                  activeOpacity={0.6}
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
                  style={styles.passwordTextInput}
                  placeholder="••••••••"
                  placeholderTextColor="#A1A1A1"
                  secureTextEntry={!isConfirmPasswordVisible}
                  maxLength={8}
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={confirmPassword}
                  onChangeText={(text) => {
                    setConfirmPassword(text);
                    setErrorFeedback(null);
                  }}
                />
                <TouchableOpacity
                  style={styles.eyeIconAnchor}
                  activeOpacity={0.6}
                  onPress={() => setIsConfirmPasswordVisible(!isConfirmPasswordVisible)}
                >
                  <Ionicons
                    name={isConfirmPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
                    size={22}
                    color="#666666"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* NIC */}
            <View style={styles.inputFieldBlock}>
              <Text style={styles.label}>NIC</Text>
              <TextInput
                style={styles.input}
                placeholder="123456789V or 200012345678"
                placeholderTextColor="#A1A1A1"
                autoCapitalize="characters"
                autoCorrect={false}
                value={nic}
                onChangeText={(text) => {
                  setNic(text);
                  setErrorFeedback(null);
                }}
              />
            </View>

            {/* Contact Number */}
            <View style={styles.inputFieldBlock}>
              <Text style={styles.label}>Contact Number</Text>
              <TextInput
                style={styles.input}
                placeholder="0771234567"
                placeholderTextColor="#A1A1A1"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={(text) => {
                  setPhone(text);
                  setErrorFeedback(null);
                }}
              />
            </View>

            {/* Role Selector Row */}
            <View style={styles.roleSelectionMasterContainer}>
              <Text style={styles.label}>Select Your Role</Text>
              <View style={styles.roleGridSelectorRow}>
                <TouchableOpacity
                  style={[styles.roleMiniCardOption, selectedRole === 'customer' && styles.activeRoleCardSelected]}
                  activeOpacity={0.8}
                  onPress={() => setSelectedRole('customer')}
                >
                  <Text style={styles.roleEmojiDisplayGraphic}>📦</Text>
                  <Text style={[styles.roleLabelTextDisplay, selectedRole === 'customer' && styles.activeRoleTextSelected]}>Customer</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.roleMiniCardOption, selectedRole === 'conductor' && styles.activeRoleCardSelected]}
                  activeOpacity={0.8}
                  onPress={() => setSelectedRole('conductor')}
                >
                  <Text style={styles.roleEmojiDisplayGraphic}>👮‍♂️</Text>
                  <Text style={[styles.roleLabelTextDisplay, selectedRole === 'conductor' && styles.activeRoleTextSelected]}>SLTB Staff</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.roleMiniCardOption, selectedRole === 'admin' && styles.activeRoleCardSelected]}
                  activeOpacity={0.8}
                  onPress={() => setSelectedRole('admin')}
                >
                  <Text style={styles.roleEmojiDisplayGraphic}>⚙️</Text>
                  <Text style={[styles.roleLabelTextDisplay, selectedRole === 'admin' && styles.activeRoleTextSelected]}>Admin</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* 🎯 NEW DROPDOWN INJECTION: Renders dynamic depot sub-selection UI specifically when Admin role card stands active */}
            {selectedRole === 'admin' && (
              <View style={styles.depotContainerBlock}>
                <Text style={styles.label}>Assign Office Branch Location</Text>
                <View style={styles.depotButtonGrid}>
                  <TouchableOpacity
                    style={[styles.depotSubOptionCard, selectedDepot === 'Matara Depot' && styles.activeDepotOptionSelected]}
                    activeOpacity={0.7}
                    onPress={() => setSelectedDepot('Matara Depot')}
                  >
                    <MaterialCommunityIcons 
                      name="office-building" 
                      size={20} 
                      color={selectedDepot === 'Matara Depot' ? '#7A0000' : '#666666'} 
                    />
                    <Text style={[styles.depotOptionLabel, selectedDepot === 'Matara Depot' && styles.activeDepotTextSelected]}>Matara Counter</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.depotSubOptionCard, selectedDepot === 'Colombo Depot' && styles.activeDepotOptionSelected]}
                    activeOpacity={0.7}
                    onPress={() => setSelectedDepot('Colombo Depot')}
                  >
                    <MaterialCommunityIcons 
                      name="office-building" 
                      size={20} 
                      color={selectedDepot === 'Colombo Depot' ? '#7A0000' : '#666666'} 
                    />
                    <Text style={[styles.depotOptionLabel, selectedDepot === 'Colombo Depot' && styles.activeDepotTextSelected]}>Colombo Counter</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Submit */}
            <TouchableOpacity
              style={[styles.registerSubmitButton, loading && styles.disabledButtonState]}
              onPress={handleRegistration}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color={Colors.white} />
              ) : (
                <Text style={styles.registerButtonTextLabel}>Register</Text>
              )}
            </TouchableOpacity>

            {/* Footer Navigation */}
            <View style={styles.loginNavigationFooterRow}>
              <Text style={styles.footerPromptDescriptionText}>Already have an account?</Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/login' as any)}>
                <Text style={styles.footerHyperlinkAnchorText}>Log In</Text>
              </TouchableOpacity>
            </View>

          </View>
        </ScrollView>
      </ImageBackground>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  loadingFallback: { flex: 1, backgroundColor: '#8B0000' },
  scaffold: { flex: 1 },
  background: { flex: 1, width: '100%', height: '100%' },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0, 0, 0, 0.28)' },
  scrollContainer: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 48 },
  card: { backgroundColor: 'rgba(255, 255, 255, 0.96)', borderRadius: 36, paddingHorizontal: 24, paddingTop: 32, paddingBottom: 28, width: '100%', maxWidth: 365, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 8 },
  logo: { width: 130, height: 68, marginBottom: 12 },
  title: { fontFamily: 'Poppins-SemiBold', fontSize: 23, color: '#111111', marginBottom: 24, textAlign: 'center' },
  errorAlertPanel: { backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FCA5A5', borderRadius: 10, padding: 10, width: '100%', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  errorAlertText: { fontFamily: 'Poppins-Medium', fontSize: 13, color: '#DC2626', textAlign: 'center' },
  inputFieldBlock: { width: '100%', marginBottom: 14 },
  label: { fontFamily: 'Poppins-Medium', fontSize: 14, marginBottom: 6, color: '#222222', alignSelf: 'flex-start' },
  input: { height: Sizes.inputHeight || 52, borderWidth: 1, borderColor: '#E4E4E7', borderRadius: 12, paddingHorizontal: 16, backgroundColor: '#F4F4F5', fontFamily: 'Poppins-Regular', fontSize: 14, color: '#111111', width: '100%' },
  passwordRowContainer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E4E4E7', borderRadius: 12, paddingLeft: 16, paddingRight: 12, height: Sizes.inputHeight || 52, backgroundColor: '#F4F4F5', width: '100%' },
  passwordTextInput: { flex: 1, fontFamily: 'Poppins-Regular', fontSize: 14, color: '#111111', height: '100%' },
  eyeIconAnchor: { width: 36, height: '100%', justifyContent: 'center', alignItems: 'center' },
  roleSelectionMasterContainer: { width: '100%', marginTop: 6, marginBottom: 18 },
  roleGridSelectorRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 8 },
  roleMiniCardOption: { flex: 1, backgroundColor: '#F4F4F5', borderWidth: 1, borderColor: '#E4E4E7', borderRadius: 12, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', marginHorizontal: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.02, shadowRadius: 4, elevation: 1 },
  activeRoleCardSelected: { backgroundColor: '#FFF1F2', borderColor: '#FDA4AF', borderWidth: 1.5 },
  roleEmojiDisplayGraphic: { fontSize: 22, marginBottom: 4 },
  roleLabelTextDisplay: { fontFamily: 'Poppins-Regular', fontSize: 12, color: '#555555', textAlign: 'center' },
  activeRoleTextSelected: { fontFamily: 'Poppins-SemiBold', color: '#7A0000' },
  
  // 🎯 NEW DEPOT SELECTION UI STYLES
  depotContainerBlock: { width: '100%', marginBottom: 24 },
  depotButtonGrid: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 6 },
  depotSubOptionCard: { flex: 1, flexDirection: 'row', backgroundColor: '#F4F4F5', borderWidth: 1, borderColor: '#E4E4E7', borderRadius: 12, paddingVertical: 14, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center', gap: 6, marginHorizontal: 4 },
  activeDepotOptionSelected: { backgroundColor: '#FFF1F2', borderColor: '#FDA4AF', borderWidth: 1.5 },
  depotOptionLabel: { fontFamily: 'Poppins-Regular', fontSize: 11, color: '#555555' },
  activeDepotTextSelected: { fontFamily: 'Poppins-SemiBold', color: '#7A0000' },

  registerSubmitButton: { backgroundColor: '#7A0000', height: Sizes.buttonHeight || 52, borderRadius: 26, justifyContent: 'center', alignItems: 'center', width: '100%', marginBottom: 16, shadowColor: '#7A0000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 8, elevation: 4 },
  disabledButtonState: { opacity: 0.6 },
  registerButtonTextLabel: { fontFamily: 'Poppins-SemiBold', color: Colors.white, fontSize: 16, letterSpacing: 0.3 },
  loginNavigationFooterRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 4 },
  footerPromptDescriptionText: { fontFamily: 'Poppins-Regular', fontSize: 13, color: '#555555' },
  footerHyperlinkAnchorText: { fontFamily: 'Poppins-SemiBold', fontSize: 13, color: '#7A0000', marginLeft: 5, textDecorationLine: 'underline' },
});
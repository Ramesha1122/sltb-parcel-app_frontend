import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  Image, 
  ActivityIndicator, 
  Alert 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useNavigation } from 'expo-router'; 
import * as ImagePicker from 'expo-image-picker'; 
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function EditProfileScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null); 
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // 🎯 1. BOTTOM NAV BAR එක මේ පේජ් එකේදී හංගන්න (Hide)
  useEffect(() => {
    const parentNavigator = navigation.getParent();
    if (parentNavigator) {
      parentNavigator.setOptions({
        tabBarStyle: { display: 'none' } 
      });
    }

    return () => {
      if (parentNavigator) {
        parentNavigator.setOptions({
          tabBarStyle: { display: 'flex', backgroundColor: '#FFFFFF', height: 65 } 
        });
      }
    };
  }, [navigation]);

  // 📡 2. වත්මන් ප්‍රොෆයිල් දත්ත සර්වර් එකෙන් කියවා ගැනීම
  useEffect(() => {
    const loadCurrentProfile = async () => {
      try {
        const token = await AsyncStorage.getItem('userToken');
        if (!token) {
          router.replace('/(auth)/login');
          return;
        }

        const response = await fetch('http://178.128.20.115:8081/api/auth/profile', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        const data = await response.json();
        if (response.ok && data.success) {
          setFullName(data.user.fullName || '');
          setPhone(data.user.contactNumber || '');
          setEmail(data.user.email || '');
          if (data.user.profilePicture) {
            setImageUri(data.user.profilePicture); 
          }
        }
      } catch (error) {
        console.log("Server unreachable. Loaded screen inside offline sandbox.");
      } finally {
        setLoading(false); 
      }
    };

    loadCurrentProfile();
  }, []);

  // 📸 3. ගැලරියෙන් ෆොටෝ එකක් තෝරා ගැනීම
  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert("Permission Required", "You need to allow gallery access to upload a photo.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, 
      aspect: [1, 1], 
      quality: 0.6, 
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri); 
    }
  };

  // 💾 4. FormData භාවිතයෙන් දත්ත සර්වර් එකට යැවීම
  const handleSaveChanges = async () => {
    if (!fullName.trim() || !phone.trim() || !email.trim()) {
      Alert.alert("Required Fields", "Please fill in all the fields.");
      return;
    }

    setSaving(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      
      const formData = new FormData();
      formData.append('fullName', fullName.trim());
      formData.append('contactNumber', phone.trim());
      formData.append('email', email.trim());

      if (imageUri && !imageUri.startsWith('http')) {
        const localUri = imageUri;
        const filename = localUri.split('/').pop() || 'profile.jpg';
        
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : 'image/jpeg';

        const fileToUpload = {
          uri: localUri,
          name: filename,
          type: type,
        };

        formData.append('profilePicture', fileToUpload as any);
      }

      console.log("Sending Profile Update Request...");

      const response = await fetch('http://178.128.20.115:8081/api/auth/profile/update', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
          // 🚨 Content-Type එක අතින් දාලා නැහැ (Boundary එක Auto සෙට් වෙන්න ඉඩ දී ඇත)
        },
        body: formData
      });

      // 🚨 FIXED: Unexpected character: < (JSON Parse Error එක වළක්වන ආරක්ෂිත පියවර)
      const responseText = await response.text(); 
      let data;

      try {
        data = JSON.parse(responseText); 
      } catch (e) {
        console.log("Server returned non-JSON response:", responseText);
        Alert.alert("Server Error", "The server encountered an issue. Please review backend logs.");
        setSaving(false);
        return;
      }
      
      if (response.ok && data.success) {
        Alert.alert("Success", "Profile records synchronized successfully!");
        router.back(); 
      } else {
        Alert.alert("Error", data.message || "Failed to update profile.");
      }
    } catch (error) {
      console.error("Upload Error:", error);
      Alert.alert("Connection Error", "Could not synchronize inputs with SLTB servers.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.mainContainer}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Info</Text>
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {/* Profile Picture Upload Section */}
        <View style={styles.imageUploadContainer}>
          <TouchableOpacity style={styles.avatarOutline} onPress={pickImage}>
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.selectedImage} />
            ) : (
              <Ionicons name="camera" size={36} color="#7A0000" />
            )}
          </TouchableOpacity>
          <Text style={styles.uploadText}>Update Profile Picture</Text>
        </View>

        {/* Input Form Fields */}
        <View style={styles.formGroup}>
          <Text style={styles.inputLabel}>Full Name</Text>
          <TextInput 
            style={styles.textInput} 
            placeholder="Ex:John doe" 
            placeholderTextColor="#9CA3AF"
            value={fullName}
            onChangeText={setFullName}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.inputLabel}>Phone Number</Text>
          <TextInput 
            style={styles.textInput} 
            placeholder="Ex:+94 71 123 456 789" 
            placeholderTextColor="#9CA3AF"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.inputLabel}>Email Address</Text>
          <TextInput 
            style={styles.textInput} 
            placeholder="Ex:Johndoegmail.com" 
            placeholderTextColor="#9CA3AF"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        {/* Action Buttons */}
        <TouchableOpacity style={styles.saveButton} onPress={handleSaveChanges} disabled={saving}>
          {saving ? <ActivityIndicator color="white" /> : <Text style={styles.saveButtonText}>Save Changes</Text>}
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { backgroundColor: '#7A0000', height: 100, flexDirection: 'row', alignItems: 'center', paddingTop: 40, paddingHorizontal: 20 },
  backButton: { marginRight: 15 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: 'white' },
  scrollContainer: { flex: 1, paddingHorizontal: 24, paddingTop: 30 },
  imageUploadContainer: { alignItems: 'center', marginBottom: 30 },
  avatarOutline: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 1,
    borderColor: '#FBBF24', 
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden'
  },
  selectedImage: { width: '100%', height: '100%' },
  uploadText: { fontSize: 14, color: '#4B5563', marginTop: 12, fontWeight: '500' },
  formGroup: { marginBottom: 20 },
  inputLabel: { fontSize: 15, fontWeight: 'bold', color: '#1F2937', marginBottom: 8 },
  textInput: {
    width: '100%',
    height: 52,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#9CA3AF', 
    fontSize: 15,
    color: '#111827'
  },
  saveButton: {
    backgroundColor: '#7A0000',
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 12
  },
  saveButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  cancelButton: {
    backgroundColor: '#E5E7EB',
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20
  },
  cancelButtonText: { color: '#374151', fontSize: 16, fontWeight: 'bold' }
});
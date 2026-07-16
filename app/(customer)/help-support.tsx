import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TextInput, 
  TouchableOpacity, 
  Alert, 
  Linking, 
  SafeAreaView,
  ActivityIndicator
} from 'react-native';
import { Ionicons, FontAwesome, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router'; // 🎯 router එක ඉම්පෝර්ට් කළා

export default function ContactUsScreen() {
  const router = useRouter(); // 🎯 router එක සක්‍රීය කළා
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // දුරකථන ඇමතුම් ලබා ගැනීමට
  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone}`).catch(() => 
      Alert.alert("Error", "Cannot make calls from this device")
    );
  };

  // ඊමේල් ඇප් එක කෙලින්ම open කිරීමට
  const handleEmail = () => {
    Linking.openURL('mailto:sltb.parcel.logistics@gmail.com').catch(() => 
      Alert.alert("Error", "No email app found")
    );
  };

  // Backend එකට දත්ත යවන ප්‍රධාන Function එක
  const handleSubmitMessage = async () => {
    if (!name.trim() || !message.trim()) {
      Alert.alert("Required Fields", "Please fill in both your Name and Message.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('http://178.128.20.115:8081/api/support/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim() || null,
          message: message.trim(),
        }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        Alert.alert(
          "Message Sent", 
          "Your message has been securely sent to sltb.parcel.logistics@gmail.com. We will review it shortly!"
        );
        setName('');
        setEmail('');
        setMessage('');
      } else {
        Alert.alert("Submission Failed", result.message || "Something went wrong on the server.");
      }
    } catch (error) {
      Alert.alert("Network Error", "Could not connect to the backend server. Please check your network connection.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top Header Bar */}
      <View style={styles.header}>
        {/* 🎯 FIXED: ඇලර්ට් එක වෙනුවට ආපහු යන්න router.back() එක ලබා දුන්නා */}
        <TouchableOpacity 
          onPress={() => router.back()} 
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Contact Us</Text>
        <View style={{ width: 24 }} /> 
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* Help Intro Box */}
        <View style={styles.welcomeBox}>
          <Text style={styles.welcomeTitle}>How can we help you?</Text>
          <Text style={styles.welcomeDesc}>
            Have questions about your parcel delivery, tracking issues, or general inquiries? Reach out to us instantly.
          </Text>
        </View>

        {/* Quick Contact Cards */}
        <View style={styles.quickContactRow}>
          
          {/* Call Hotline Card */}
          <TouchableOpacity style={styles.contactCard} onPress={() => handleCall('0112345678')}>
            <View style={[styles.iconCircle, { backgroundColor: '#FFF0F1' }]}>
              <Ionicons name="call" size={22} color="#80000D" />
            </View>
            <Text style={styles.cardTitle}>Call Us</Text>
            <Text style={styles.cardValue}>011 234 5678</Text>
            <Text style={styles.cardSub}>Mon-Sat 8am to 5pm</Text>
          </TouchableOpacity>

          {/* Email Support Card */}
          <TouchableOpacity style={styles.contactCard} onPress={handleEmail}>
            <View style={[styles.iconCircle, { backgroundColor: '#EBF3FF' }]}>
              <MaterialIcons name="email" size={22} color="#002072" />
            </View>
            <Text style={styles.cardTitle}>Email Us</Text>
            <Text style={styles.cardValue}>sltb.parcel...</Text>
            <Text style={styles.cardSub}>Direct Email Client</Text>
          </TouchableOpacity>

        </View>

        {/* Head Office Address Box */}
        <View style={styles.addressCard}>
          <View style={[styles.iconCircle, { backgroundColor: '#EEFBF0' }]}>
            <Ionicons name="location" size={22} color="#2EB700" />
          </View>
          <View style={styles.addressTextGroup}>
            <Text style={styles.addressTitle}>Head Office</Text>
            <Text style={styles.addressDesc}>Sri Lanka Transport Board (SLTB),</Text>
            <Text style={styles.addressDesc}>200, Kirula Road, Colombo 05, Sri Lanka.</Text>
          </View>
        </View>

        {/* Contact Input Form Card */}
        <View style={styles.formCard}>
          <Text style={styles.formHeader}>Send us a Message</Text>
          
          <Text style={styles.inputLabel}>Full Name *</Text>
          <TextInput 
            style={styles.input} 
            placeholder="Your Name" 
            placeholderTextColor="#9CA3AF"
            value={name}
            onChangeText={setName}
            editable={!submitting}
          />

          <Text style={styles.inputLabel}>Email Address (Optional)</Text>
          <TextInput 
            style={styles.input} 
            placeholder="your-email@example.com" 
            placeholderTextColor="#9CA3AF"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            editable={!submitting}
          />

          <Text style={styles.inputLabel}>Your Message *</Text>
          <TextInput 
            style={[styles.input, styles.textArea]} 
            placeholder="Type your tracking ID and the problem here..." 
            placeholderTextColor="#9CA3AF"
            multiline={true}
            numberOfLines={4}
            value={message}
            onChangeText={setMessage}
            editable={!submitting}
          />

          {/* Submit Button */}
          <TouchableOpacity 
            style={[styles.submitButton, submitting && { opacity: 0.7 }]} 
            onPress={handleSubmitMessage}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <FontAwesome name="send" size={14} color="white" style={{ marginRight: 8 }} />
                <Text style={styles.submitButtonText}>Submit Message</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#80000D' },
  container: { flex: 1, backgroundColor: '#F9FAFB', padding: 16 },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 16, 
    paddingVertical: 14, 
    backgroundColor: '#80000D' 
  },
  backButton: { padding: 4 },
  headerTitle: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  welcomeBox: { marginVertical: 12, paddingHorizontal: 4 },
  welcomeTitle: { fontSize: 22, fontWeight: 'bold', color: '#111827' },
  welcomeDesc: { fontSize: 14, color: '#6B7280', marginTop: 6, lineHeight: 20 },
  quickContactRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, marginBottom: 16 },
  contactCard: { backgroundColor: '#FFFFFF', width: '48%', borderRadius: 16, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB', elevation: 1 },
  iconCircle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  cardTitle: { fontSize: 14, fontWeight: 'bold', color: '#374151' },
  cardValue: { fontSize: 13, fontWeight: '700', color: '#111827', marginTop: 4 },
  cardSub: { fontSize: 10, color: '#9CA3AF', marginTop: 2, textAlign: 'center' },
  addressCard: { flexDirection: 'row', backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 16, elevation: 1 },
  addressTextGroup: { marginLeft: 14, flex: 1 },
  addressTitle: { fontSize: 15, fontWeight: 'bold', color: '#374151', marginBottom: 2 },
  addressDesc: { fontSize: 13, color: '#6B7280', lineHeight: 18 },
  formCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 30, elevation: 1 },
  formHeader: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginBottom: 16 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: '#4B5563', marginBottom: 6 },
  input: { backgroundColor: '#F3F4F6', borderRadius: 10, padding: 12, fontSize: 15, color: '#111827', borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 14 },
  textArea: { height: 100, textAlignVertical: 'top' },
  submitButton: { backgroundColor: '#80000D', paddingVertical: 14, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  submitButtonText: { color: 'white', fontSize: 15, fontWeight: 'bold' }
});
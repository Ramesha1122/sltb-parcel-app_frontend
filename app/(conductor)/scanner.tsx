// app/(conductor)/scanner.tsx
import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, StatusBar, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function ScannerScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#7A0000" barStyle="light-content" />
      
      <View style={styles.topHeader}>
        <Text style={styles.headerTitle}>Operations Scanner</Text>
      </View>

      <View style={styles.centeredContent}>
        <MaterialCommunityIcons name="qrcode-scan" size={80} color="#7A0000" style={{ marginBottom: 16 }} />
        <Text style={styles.mainText}>QR Scanner Active</Text>
        <Text style={styles.subText}>Camera module and validation handshake ready.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF9F6' },
  topHeader: { backgroundColor: '#7A0000', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 20, paddingBottom: 20, paddingHorizontal: 16 },
  headerTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  centeredContent: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  mainText: { fontSize: 18, fontWeight: '700', color: '#111827' },
  subText: { fontSize: 14, color: '#6B7280', marginTop: 6, textAlign: 'center' }
});
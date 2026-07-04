// app/(counter)/deliver.tsx
// High-Fidelity Deliver Parcels Gate Interface Workspace

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function DeliverScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Deliver Parcels Workspace</Text>
      <Text style={styles.subtitle}>Handover verification and customer OTP handshake interface module standing ready.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#80000D',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 18,
  },
});
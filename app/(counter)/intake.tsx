// app/(counter)/intake.tsx
// High-Fidelity Barcode/QR Scanning Cargo Intake Checkpoint Interface

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Platform,
  Alert
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

export default function ParcelIntakeScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  
  const [scannedCount, setScannedCount] = useState(0); 
  const [totalCount, setTotalCount] = useState(0); 
  
  const [manualId, setManualId] = useState('');
  const [loading, setLoading] = useState(false);
  
  // 🎯 FIXED FOR HIRUNI: Extended interface properties to track database original status and routes dynamically
  const [scannedData, setScannedData] = useState<{ 
    id: string; 
    status: string; 
    location: string;
    originalStatus?: string;
    routeDisplay?: string;
  } | null>(null);
  
  const [currentDepot, setCurrentDepot] = useState('Matara Depot');
  const [scannerActive, setScannerActive] = useState(true);

  // Assesses assigned worker depot workspace context dynamically on mount
  useEffect(() => {
    const fetchWorkerContext = async () => {
      try {
        const userString = await AsyncStorage.getItem('userDetails');
        if (userString) {
          const user = JSON.parse(userString);
          if (user.depot) setCurrentDepot(user.depot);
        }

        const token = await AsyncStorage.getItem('userToken');
        const assignedDepot = userString ? JSON.parse(userString).depot || 'Matara Depot' : 'Matara Depot';
        
        const response = await fetch(`http://178.128.20.115:8081/api/parcels/counter-dashboard?depot=${encodeURIComponent(assignedDepot)}`, {
          method: 'GET',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (response.ok && data.success) {
          setScannedCount(data.metrics.receivedToday || 0);
          setTotalCount((data.metrics.receivedToday || 0) + (data.metrics.readyForPickup || 0));
        }
      } catch (error) {
        console.log("❌ Initial telemetry fetch error:", error);
      }
    };
    fetchWorkerContext();
  }, []);

  if (!permission) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#80000D" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
        <Ionicons name="camera-outline" size={64} color="#80000D" />
        <Text style={{ fontSize: 16, fontWeight: 'bold', marginVertical: 12 }}>Camera Access Required</Text>
        <TouchableOpacity style={styles.orangeBtn} onPress={requestPermission}>
          <Text style={styles.orangeBtnText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Orchestrates automated intake workflow pipeline execution
  const processParcelCheckin = async (targetId: string) => {
    if (!targetId.trim()) return;
    
    setLoading(true);
    setScannerActive(false);

    // Extracts clean parcel reference key string from multi-nested serialization objects explicitly
    let finalParcelId = targetId.trim().toUpperCase();
    try {
      if (targetId.includes('{') || targetId.includes('"')) {
        const parsedJson = JSON.parse(targetId);
        finalParcelId = (parsedJson.id || parsedJson.parcelId || targetId).trim().toUpperCase();
      }
    } catch (e) {
      const match = targetId.match(/(PAR|BKG)\d+/i);
      if (match) finalParcelId = match[0].toUpperCase();
    }
    
    try {
      const token = await AsyncStorage.getItem('userToken');

      const response = await fetch('http://178.128.20.115:8081/api/parcels/scan-receive', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`, 
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          parcelId: finalParcelId,
          depot: currentDepot
        })
      });

      const data = await response.json();
      
      if (response.ok && data.success) {
        // 🎯 FIXED FOR HIRUNI: Captures whether the backend parcel processing indicates a return pipeline context
        const isReturn = data.parcel.status === 'Returning To Sender' || data.parcel.originalStatus === 'Returning To Sender';
        
        setScannedData({
          id: data.parcel.id || finalParcelId,
          status: isReturn ? 'Returned to Counter (Flagged for Sender)' : 'Ready for Pickup', 
          location: data.parcel.location || currentDepot,
          originalStatus: data.parcel.status || '', // Stores backend database flag explicitly
          routeDisplay: data.parcel.routeDisplay || ''
        });
        setScannedCount(prev => prev + 1);
        setTotalCount(prev => Math.max(prev, scannedCount + 1));
        setManualId('');
      } else {
        Alert.alert('Scan Failed', data.message || 'Unable to register parcel.');
        setScannerActive(true);
      }
    } catch (error) {
      console.log("❌ Network transmission failed to express checkpoint gateway:", error);
      Alert.alert('Connection Failure', 'Could not sync intake shift with server cluster nodes.');
      setScannerActive(true);
    } finally {
      setLoading(false);
    }
  };

  const handleBarcodeScanned = (scanningEvent: { data: string }) => {
    if (!scannerActive) return;
    processParcelCheckin(scanningEvent.data);
  };

  const triggerNextScan = () => {
    setScannedData(null);
    setScannerActive(true);
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#80000D" barStyle="light-content" translucent={true} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerText}>Receive Parcels</Text>
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        <View style={styles.progressCard}>
          <View style={styles.progressRowText}>
            <Text style={styles.progressLabel}>Progress</Text>
            <Text style={styles.progressRemaining}>Remaining</Text>
          </View>
          <View style={[styles.progressRowText, { marginTop: 2 }]}>
            <Text style={styles.progressValue}>{scannedCount}/{totalCount} Parcels</Text>
            <Text style={styles.remainingValue}>{Math.max(0, totalCount - scannedCount)}</Text>
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: totalCount > 0 ? `${(scannedCount / totalCount) * 100}%` : '0%' }]} />
          </View>
        </View>

        <View style={styles.scannerWrapper}>
          {scannerActive ? (
            <CameraView
              style={StyleSheet.absoluteFillObject}
              onBarcodeScanned={handleBarcodeScanned}
              barcodeScannerSettings={{
                barcodeTypes: ['qr', 'ean13', 'code128'],
              }}
            >
              <View style={styles.cameraOverlay}>
                <View style={styles.finderBox}>
                  <View style={[styles.corner, styles.topLeft]} />
                  <View style={[styles.corner, styles.topRight]} />
                  <View style={[styles.corner, styles.bottomLeft]} />
                  <View style={[styles.corner, styles.bottomRight]} />
                  <View style={styles.centerTarget} />
                </View>
              </View>
            </CameraView>
          ) : (
            <View style={[StyleSheet.absoluteFillObject, styles.scannerPlaceholder]}>
              <Ionicons 
                name={scannedData?.originalStatus === 'Returning To Sender' ? "alert-circle-outline" : "checkmark-circle-outline"} 
                size={44} 
                color={scannedData?.originalStatus === 'Returning To Sender' ? "#D32F2F" : "#4EA832"} 
              />
              <Text style={{ color: scannedData?.originalStatus === 'Returning To Sender' ? "#D32F2F" : "#047857", marginTop: 8, fontSize: 13, fontWeight: '600' }}>
                {scannedData?.originalStatus === 'Returning To Sender' ? "Return Flow Detected" : "Parcel Scanned"}
              </Text>
            </View>
          )}
        </View>

        <Text style={styles.scanInstruction}>Scan Parcel QR Code</Text>
        <Text style={styles.scanSubInstruction}>Position the QR code within the frame</Text>

        {/* 🎯 FIXED FOR HIRUNI: DYNAMIC DUAL CONDITIONAL WORKFLOW CARD NODES */}
        {scannedData && (
          <View>
            {/* 🚨 SPECIAL CONDITION: RED ERROR PREVENTION UX BANNER IF RETURNING CARGO hold IS SCANNED */}
            {scannedData.originalStatus === 'Returning To Sender' && (
              <View style={styles.returnAlertBanner}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <MaterialCommunityIcons name="alert-decagram" size={20} color="#D32F2F" />
                  <Text style={styles.returnAlertTitle}>RETURN PROTOCOL INTERCEPT</Text>
                </View>
                <Text style={styles.returnAlertDesc}>
                  This package was flagged as a 3-Day holding rule violation. Accepting this intake closes the circle, updates state parameters to 'Returned', and flags availability for the original Sender.
                </Text>
                {scannedData.routeDisplay && (
                  <View style={styles.originBadgeRow}>
                    <Ionicons name="arrow-back-circle" size={14} color="#D32F2F" />
                    <Text style={styles.originBadgeText}>Target: Returning back to Origin Counter</Text>
                  </View>
                )}
              </View>
            )}

            <View style={[styles.successCard, scannedData.originalStatus === 'Returning To Sender' && styles.successCardReturnDecor]}>
              <View style={styles.successIconWrapper}>
                <Ionicons 
                  name={scannedData.originalStatus === 'Returning To Sender' ? "alert-circle" : "checkmark-circle"} 
                  size={26} 
                  color={scannedData.originalStatus === 'Returning To Sender' ? "#D32F2F" : "#4EA832"} 
                />
              </View>
              <View style={styles.successTextContainer}>
                <Text style={[styles.successTitle, scannedData.originalStatus === 'Returning To Sender' && { color: '#D32F2F' }]}>
                  {scannedData.originalStatus === 'Returning To Sender' ? 'Return Cargo Logged' : 'Parcel Received Successfully'}
                </Text>
                
                <Text style={styles.successDetailRow}>
                  <Text style={styles.detailLabel}>Parcel: </Text>
                  <Text style={styles.detailValue}>#{scannedData.id}</Text>
                </Text>
                
                <Text style={styles.successDetailRow}>
                  <Text style={styles.detailLabel}>Status: </Text>
                  <Text style={[styles.detailValueBold, scannedData.originalStatus === 'Returning To Sender' && { color: '#D32F2F' }]}>
                    {scannedData.status}
                  </Text>
                </Text>
                
                <Text style={styles.successDetailRow}>
                  <Text style={styles.detailLabel}>Location: </Text>
                  <Text style={styles.detailValue}>{scannedData.location}</Text>
                </Text>
              </View>
            </View>
          </View>
        )}

        <View style={styles.manualEntryBlock}>
          <Text style={styles.inputLabel}>Enter Parcel ID</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Enter parcel ID eg: SLTBP-1232"
            placeholderTextColor="#A1A1A1"
            autoCapitalize="characters"
            value={manualId}
            onChangeText={setManualId}
          />
          <TouchableOpacity 
            style={styles.orangeBtn}
            onPress={() => processParcelCheckin(manualId)}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#80000D" /> : <Text style={styles.orangeBtnText}>Received Parcel</Text>}
          </TouchableOpacity>
        </View>

        <View style={styles.infoBanner}>
          <Ionicons name="information-circle-outline" size={20} color="#002072" />
          <Text style={styles.infoBannerText}>
            Scan all parcels before confirming arrival. Unscanned parcels cannot be tracked.
          </Text>
        </View>

        <View style={styles.footerRowActions}>
          <TouchableOpacity style={styles.secondaryBtn} onPress={triggerNextScan}>
            <Text style={styles.secondaryBtnText}>Next Parcel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.dangerBtn} onPress={() => router.replace('/(counter)')}>
            <Text style={styles.dangerBtnText}>Confirm Arrival</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  header: { 
    backgroundColor: '#80000D', 
    height: Platform.OS === 'android' ? 82 : 94, 
    flexDirection: 'row',
    alignItems: 'center', 
    paddingLeft: 12,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 32,
  },
  backButton: { padding: 8 },
  headerText: { color: '#FFFFFF', fontSize: 19, fontWeight: 'bold', letterSpacing: 0.3, marginLeft: 8 },
  scrollContainer: { flex: 1, paddingHorizontal: 16 },
  
  progressCard: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#EBEBEB', marginTop: 16, marginBottom: 16 },
  progressRowText: { flexDirection: 'row', justifyContent: 'space-between' },
  progressLabel: { fontSize: 12, color: '#888888', fontWeight: '500' },
  progressRemaining: { fontSize: 12, color: '#888888', fontWeight: '500' },
  progressValue: { fontSize: 15, color: '#80000D', fontWeight: '700', marginTop: 2 },
  remainingValue: { fontSize: 15, color: '#80000D', fontWeight: '700', marginTop: 2 },
  progressBarBg: { backgroundColor: '#E4E4E7', height: 6, borderRadius: 3, width: '100%', marginTop: 8 },
  progressBarFill: { backgroundColor: '#80000D', height: '100%', borderRadius: 3 },

  scannerWrapper: { height: 250, width: '100%', borderRadius: 24, overflow: 'hidden', backgroundColor: '#F4F4F5', elevation: 1 },
  scannerPlaceholder: { justifyContent: 'center', alignItems: 'center', backgroundColor: '#E4E4E7' },
  cameraOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center' },
  finderBox: { width: 160, height: 160, position: 'relative', justifyContent: 'center', alignItems: 'center' },
  centerTarget: { width: 36, height: 36, borderWidth: 2, borderColor: '#FFB300', borderRadius: 8 },
  corner: { position: 'absolute', width: 24, height: 24, borderColor: '#FFB300' },
  topLeft: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 10 },
  topRight: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 10 },
  bottomLeft: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 10 },
  bottomRight: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 10 },

  scanInstruction: { fontSize: 14, fontWeight: '700', color: '#111111', textAlign: 'center', marginTop: 16 },
  scanSubInstruction: { fontSize: 12, color: '#666666', textAlign: 'center', marginTop: 2, marginBottom: 16 },

  successCard: { flexDirection: 'row', backgroundColor: '#EBF7E9', borderWidth: 1, borderColor: '#C3E6BC', borderRadius: 16, padding: 16, marginBottom: 18, alignItems: 'flex-start' },
  successCardReturnDecor: { backgroundColor: '#FFF5F5', borderColor: '#FFCDCD' },
  successIconWrapper: { marginTop: 2 },
  successTextContainer: { flex: 1, marginLeft: 12 },
  successTitle: { fontSize: 14, fontWeight: '700', color: '#2B6A20', marginBottom: 8 },
  successDetailRow: { flexDirection: 'row', marginTop: 4, alignItems: 'center' },
  detailLabel: { fontSize: 13, color: '#555555', fontWeight: '500' },
  detailValue: { fontSize: 13, color: '#222222', fontWeight: '500' },
  detailValueBold: { fontSize: 13, color: '#222222', fontWeight: '700' },

  // 🎯 NEW STYLES FOR RETURN INDICATOR LOGIC BOXES
  returnAlertBanner: { backgroundColor: '#FFF5F5', borderWidth: 1.5, borderColor: '#D32F2F', borderRadius: 16, padding: 14, marginBottom: 12 },
  returnAlertTitle: { color: '#D32F2F', fontSize: 13, fontWeight: '900', marginLeft: 6, letterSpacing: 0.5 },
  returnAlertDesc: { color: '#5C0000', fontSize: 11, marginTop: 6, lineHeight: 16, fontWeight: '500' },
  originBadgeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, backgroundColor: '#FFEBEE', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, alignSelf: 'flex-start' },
  originBadgeText: { color: '#D32F2F', fontSize: 11, fontWeight: '700', marginLeft: 4 },

  manualEntryBlock: { width: '100%', marginBottom: 16 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: '#333333', marginBottom: 6 },
  textInput: { height: 48, borderWidth: 1, borderColor: '#E4E4E7', borderRadius: 12, paddingHorizontal: 14, backgroundColor: '#F4F4F5', fontSize: 13, color: '#111111', marginBottom: 12 },
  
  orangeBtn: { backgroundColor: '#FFB300', height: 46, borderRadius: 23, justifyContent: 'center', alignItems: 'center', width: '100%' },
  orangeBtnText: { color: '#80000D', fontSize: 13, fontWeight: '700' },

  infoBanner: { flexDirection: 'row', backgroundColor: '#F0F5FF', borderWidth: 1, borderColor: '#D6E4FF', borderRadius: 12, padding: 12, alignItems: 'flex-start', marginBottom: 20 },
  infoBannerText: { flex: 1, fontSize: 12, color: '#002072', marginLeft: 8, lineHeight: 16 },

  footerRowActions: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 35, gap: 12 },
  secondaryBtn: { backgroundColor: '#E4E4E7', height: 46, borderRadius: 23, justifyContent: 'center', alignItems: 'center', width: '48%' },
  secondaryBtnText: { color: '#333333', fontSize: 13, fontWeight: '700' },
  dangerBtn: { backgroundColor: '#80000D', height: 46, borderRadius: 23, justifyContent: 'center', alignItems: 'center', width: '48%' },
  dangerBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' }
});
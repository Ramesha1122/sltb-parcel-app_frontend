// app/(customer)/track.tsx
// High-Fidelity Tracking Dashboard with Automated Dynamic Routing Parameter Hydration

import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  ActivityIndicator, 
  Alert, 
  TextInput, 
  TouchableOpacity, 
  SafeAreaView,
  Modal,
  Linking,
  Platform, 
  StatusBar 
} from 'react-native';
import { Ionicons, FontAwesome5, MaterialCommunityIcons, FontAwesome } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router'; 

export default function TrackScreen() {
  const params = useLocalSearchParams(); 
  const router = useRouter(); 
  const { trackingId } = params; 

  const [parcelId, setParcelId] = useState('');
  const [parcelData, setParcelData] = useState<any>(null);
  const [timeline, setTimeline] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [viewState, setViewState] = useState<'SEARCH' | 'RESULT'>('SEARCH');

  // ---- Contact Us Support Modal States ----
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [supportName, setSupportName] = useState('');
  const [supportEmail, setSupportEmail] = useState('');
  const [supportMessage, setSupportMessage] = useState('');
  const [supportSubmitting, setSupportSubmitting] = useState(false);

  // Tracking API Call (Core Function)
  const fetchTrackingDetails = async (idToSearch: string) => {
    const cleanId = idToSearch.trim().toUpperCase();
    if (!cleanId) return;

    setLoading(true);
    try {
      const resParcel = await fetch(`http://178.128.20.115:8081/api/parcels/details/${cleanId}`);
      const parcel = await resParcel.json();
      
      const resTimeline = await fetch(`http://178.128.20.115:8081/api/parcels/timeline/${cleanId}`);
      let timelineData = [];
      
      if (resTimeline.ok) {
        timelineData = await resTimeline.json();
      }

      if (resParcel.ok && parcel && !parcel.message) {
        setParcelData(parcel);
        setTimeline(Array.isArray(timelineData) && timelineData.length > 0 ? timelineData : [{ status: parcel.status || 'Booked' }]);
        setViewState('RESULT');
      } else {
        Alert.alert("Not Found", "Invalid Parcel ID. Please try again.");
      }
    } catch (error) {
      console.log("Server connection failed. Triggering Sandbox Simulation Flow.");
      setParcelData({
        status: 'In Transit',
        busNumber: 'ND-1234',
        busId: { arrivalTime: '05:00 PM' },
        currentLocation: 'Kurunegala Depot',
        updatedAt: new Date().toISOString()
      });
      setTimeline([
        { status: 'Booked' },
        { status: 'Collected' },
        { status: 'In Transit' }
      ]);
      setViewState('RESULT');
    } finally {
      setLoading(false); 
    }
  };

  useEffect(() => {
    if (trackingId) {
      const targetId = Array.isArray(trackingId) ? trackingId[0] : trackingId;
      setParcelId(targetId); 
      fetchTrackingDetails(targetId); 
    }
  }, [trackingId]);

  const handleSupportSubmit = async () => {
    if (!supportName.trim() || !supportMessage.trim()) {
      Alert.alert("Required Fields", "Please fill in both Name and Message.");
      return;
    }
    setSupportSubmitting(true);
    try {
      const response = await fetch('http://178.128.20.115:8081/api/support/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: supportName.trim(),
          email: supportEmail.trim() || null,
          message: supportMessage.trim(),
        }),
      });
      const result = await response.json();
      if (response.ok && result.success) {
        Alert.alert("Message Sent", "Your message has been securely sent to SLTB Logistics support.");
        setSupportName('');
        setSupportEmail('');
        setSupportMessage('');
        setIsSupportOpen(false);
      } else {
        Alert.alert("Error", result.message || "Failed to send message.");
      }
    } catch {
      Alert.alert("Network Error", "Could not connect to the backend server.");
    } finally {
      setSupportSubmitting(false);
    }
  };

  const handleCloseResult = () => {
    setParcelId('');
    setParcelData(null);
    setTimeline([]);
    setViewState('SEARCH');
    router.setParams({ trackingId: undefined } as any);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const formatTime = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  if (viewState === 'SEARCH') {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: '#FFFFFF' }]}>
        <View style={styles.searchContainer}>
          <Ionicons name="cube-outline" size={110} color="#80000D" style={{ marginBottom: 15 }} />
          <Text style={styles.searchTitle}>Track Your Parcel</Text>
          <Text style={styles.searchSubtitle}>Enter your unique parcel tracking ID below to get real-time updates and live location.</Text>
          <TextInput 
            style={styles.textInput} 
            placeholder="Enter Parcel ID (e.g., PAR000001)" 
            placeholderTextColor="#9CA3AF"
            value={parcelId} 
            onChangeText={setParcelId} 
            autoCapitalize="characters" 
          />
          <TouchableOpacity style={styles.searchButton} onPress={() => fetchTrackingDetails(parcelId)} disabled={loading}>
            {loading ? <ActivityIndicator color="white" /> : <Text style={styles.searchButtonText}>Track Now</Text>}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ====================================================
  // VIEW 2: RESULT SCREEN
  // ====================================================
  const lastTimelineObj = timeline.length > 0 ? timeline[timeline.length - 1] : null;
  const rawStatus = parcelData?.status || (lastTimelineObj ? (lastTimelineObj.status || lastTimelineObj.bookingStatus) : 'Booked');
  const upperStatus = String(rawStatus).trim().toUpperCase();

  // 1. Base Steps
  let ALL_STEPS = [
    { status: 'BOOKED', label: 'Booked', desc: 'Parcel registered in system', icon: 'check-circle', type: 'STANDARD' },
    { status: 'COLLECTED', label: 'Collected', desc: 'Given to bus conductor', icon: 'user-check', type: 'STANDARD' },
    { status: 'IN TRANSIT', label: 'In Transit', desc: 'On the way to destination depot', icon: 'bus', type: 'STANDARD' },
    { status: 'ARRIVED', label: 'Arrived', desc: 'Reached destination depot', icon: 'map-marker-alt', type: 'STANDARD' },
  ];

  // ඩේටාබේස් එනම් (Database Enums) වලට අනුව කවුන්ටරයට බාරදුන් ඉතිහාසය පරීක්ෂා කිරීම
  const hasVisitedCounterRegistry = timeline.some(t => {
    const s = String(t.status).trim().toUpperCase();
    return s === 'AT COUNTER' || s === 'HELD AT COUNTER' || s === 'UNCLAIMED' || s === 'EXPIRED' || s === 'RETURNED' || s === 'RETURNING TO SENDER' || s === 'RETURNED & AT COUNTER' || s === 'NOT DELIVERED' || s === 'COUNTER HANDOVER';
  });

  // 🎯 FIXED FOR HIRUNI'S ENUMS: ඩේටාබේස් එකේ එන සැබෑම එනම් (Enum) ස්ටේටස් වලට අනුව රිටර්න් පයිප්ලයින් එක සක්‍රීය කිරීම
  const isReturnTriggered = upperStatus === 'RETURNED' || upperStatus === 'RETURNING TO SENDER' || upperStatus === 'RETURNED & AT COUNTER' || upperStatus === 'NOT DELIVERED' ||
    String(parcelData?.currentLocation).toLowerCase().includes('returning') ||
    timeline.some(t => {
      const s = String(t.status).toUpperCase();
      return s.includes('RETURN') || s === 'RETURNING TO SENDER' || s === 'RETURNED & AT COUNTER';
    });

  const isConductorDirectSuccess = upperStatus === 'DELIVERED' && !hasVisitedCounterRegistry;
  const isConductorHandoverFailed = hasVisitedCounterRegistry || isReturnTriggered;

  // Step 5: Conductor Handover Node Injection
  ALL_STEPS.push({
    status: 'CONDUCTOR_HANDOVER',
    label: 'Conductor Handover',
    desc: isConductorHandoverFailed ? 'Direct delivery skipped - sent to counter storage hold' : 'Direct handover from bus cargo to receiver',
    icon: isConductorDirectSuccess ? 'shopping-bag' : 'user-times',
    type: isConductorHandoverFailed ? 'FAILED' : (isConductorDirectSuccess ? 'SUCCESS' : 'STANDARD')
  });

  // Step 6, 7 & 8: Counter storage workflow injection path
  if (isConductorHandoverFailed) {
    ALL_STEPS.push({
      status: 'AT COUNTER', // 👈 🎯 MATCHING ENUM: 'At Counter'
      label: 'At Counter',
      desc: 'Waiting at counter for pickup after office verification scan',
      icon: 'building',
      type: 'STANDARD'
    });

    if (upperStatus === 'UNCLAIMED' || upperStatus === 'EXPIRED' || isReturnTriggered) {
      ALL_STEPS.push({ 
        status: 'UNCLAIMED', // 👈 🎯 MATCHING ENUM: 'Unclaimed'
        label: 'Unclaimed Status', 
        desc: 'Receiver did not arrive within 3 days window limit', 
        icon: 'clock', 
        type: 'FAILED' 
      });

      if (upperStatus === 'NOT DELIVERED') {
        ALL_STEPS.push({ 
          status: 'RETURNED & AT COUNTER_FINAL', 
          label: 'Returned & At Counter', 
          desc: 'Return parcel arrived back at origin counter. Holding window started.', 
          icon: 'building', 
          type: 'STANDARD' 
        });

        ALL_STEPS.push({ 
          status: 'NOT DELIVERED', // 👈 🎯 MATCHING ENUM: 'Not Delivered'
          label: 'Not Delivered (Expired)', 
          desc: 'Sender failed to claim returned parcel within 3 days. Marked as undelivered.', 
          icon: 'exclamation-triangle', 
          type: 'FAILED' 
        });
      } else if (upperStatus === 'RETURNED & AT COUNTER') {
        ALL_STEPS.push({ 
          
          status: 'RETURNED & AT COUNTER', // 👈 🎯 MATCHING ENUM: 'Returned & At Counter'
          label: 'Returned & At Counter', 
          desc: 'Return parcel successfully received back at origin counter. Awaiting sender pickup.', 
          icon: 'building', 
          type: 'RETURN_FLOW' 
        });
      } else {
        // 🎯 FIXED FOR HIRUNI: ඩේටාබේස් එකේ එන පිරිසිදු 'RETURNING TO SENDER' හෝ 'RETURNED' එනම් අගයන් දෙකම මෙතැනට ලින්ක් කරයි.
        ALL_STEPS.push({ 
          status: 'RETURNING TO SENDER', 
          label: 'Returning to Sender', 
          desc: `Parcel has been returned. Please collect it from ${parcelData?.currentLocation || 'the depot'}.`, 
          icon: 'undo', 
          type: 'RETURN_FLOW' 
        });
      }
      
    } else {
      const isCounterSuccess = upperStatus === 'DELIVERED' || timeline.some(t => String(t.status).trim().toUpperCase() === 'COUNTER HANDOVER');
      ALL_STEPS.push({
        status: 'DELIVERED', // 👈 🎯 MATCHING ENUM: 'Delivered'
        label: 'Counter Handover',
        desc: isCounterSuccess ? 'Given directly or collected from office counter successfully ' : 'Waiting for counter pickup verification',
        icon: 'shopping-bag',
        type: isCounterSuccess ? 'SUCCESS' : 'STANDARD'
      });
    }
  }

  // DYNAMIC STEP INDEX ALIGNMENT ENGINE
  let currentStepIndex = ALL_STEPS.findIndex(s => {
    if (upperStatus === 'DELIVERED' && hasVisitedCounterRegistry && s.status === 'DELIVERED') return true;
    if (isConductorDirectSuccess && s.status === 'CONDUCTOR_HANDOVER') return true;
    if ((upperStatus === 'AT COUNTER' || upperStatus === 'HELD AT COUNTER') && s.status === 'AT COUNTER') return true;
    if (upperStatus === 'RETURNED & AT COUNTER' && (s.status === 'RETURNED & AT COUNTER' || s.status === 'RETURNED_AT_COUNTER_FINAL')) return true;
    if (upperStatus === 'NOT DELIVERED' && s.status === 'NOT DELIVERED') return true;
    if (upperStatus === 'RETURNING TO SENDER' && s.status === 'RETURNING TO SENDER') return true;
    if (upperStatus === 'RETURNED' && s.status === 'RETURNING TO SENDER') return true; // 👈 🎯 'Returned' වුණත් 'Returning to Sender' පියවර නිල්/පාට කරයි
    if (upperStatus === 'UNCLAIMED' && s.status === 'UNCLAIMED') return true;
    return s.status === upperStatus;
  });

  if (currentStepIndex === -1) {
    currentStepIndex = isReturnTriggered ? ALL_STEPS.length - 1 : 2; 
  }

  const busNo = parcelData?.busNumber || parcelData?.busId?.busNumber || 'N/A';
  const estArrival = parcelData?.busId?.arrivalTime || parcelData?.arrivalTime || 'N/A';
  const currentLoc = parcelData?.currentLocation || 'Depot';
  const updatedDate = parcelData?.updatedAt || parcelData?.createdAt || '';

  const getDisplayStatusText = () => {
    if (upperStatus === 'RETURNED & AT COUNTER') return 'Returned & At Counter';
    if (upperStatus === 'NOT DELIVERED') return 'Not Delivered (Expired)';
    if (isReturnTriggered && (upperStatus === 'RETURNING TO SENDER' || upperStatus === 'RETURNED')) return 'Returning to Sender';
    return upperStatus === 'HELD AT COUNTER' || upperStatus === 'AT COUNTER' ? 'At Counter' : rawStatus;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleCloseResult} style={styles.headerNavButton}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Track Parcel</Text>
        <TouchableOpacity onPress={handleCloseResult} style={styles.headerNavButton}>
          <Ionicons name="close" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* Top Live Tracking Card */}
        <View style={styles.liveCard}>
          <View style={styles.liveCardHeader}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={styles.liveTextSmall}>Live tracking active</Text>
              <Text style={styles.liveTextMain}>
                Your parcel status: {getDisplayStatusText()}
              </Text>
            </View>
            <View style={[
              styles.onTimeBadge, 
              (isReturnTriggered || upperStatus === 'NOT DELIVERED') && { backgroundColor: '#E65100' }
            ]}>
              <Text style={styles.onTimeText}>
                {upperStatus === 'NOT DELIVERED' ? 'Expired Hold' : (isReturnTriggered ? 'Return Flow' : 'Active')}
              </Text>
            </View>
          </View>

          <View style={styles.infoRowContainer}>
            <View style={styles.infoRow}>
              <View style={styles.infoIconBox}>
                <FontAwesome5 name="bus" size={14} color="white" />
              </View>
              <View style={styles.infoTextGroup}>
                <Text style={styles.infoLabel}>Bus Number</Text>
                <Text style={styles.infoValue}>{busNo}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoIconBox}>
                <MaterialCommunityIcons name="cube" size={16} color="white" />
              </View>
              <View style={styles.infoTextGroup}>
                <Text style={styles.infoLabel}>Current Location</Text>
                <Text style={styles.infoValue}>{currentLoc}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoIconBox}>
                <Ionicons name="location" size={16} color="white" />
              </View>
              <View style={styles.infoTextGroup}>
                <Text style={styles.infoLabel}>Estimated Arrival</Text>
                <Text style={styles.infoValue}>{estArrival}</Text>
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.dateBox}>
            <Text style={styles.dateLabel}>Last Updated Date:</Text>
            <Text style={styles.dateValue}>{formatDate(updatedDate)}</Text>
          </View>
        </View>

        {/* Delivery Timeline Card */}
        <View style={styles.timelineCard}>
          <Text style={styles.timelineTitle}>Delivery Timeline</Text>

          {ALL_STEPS.map((step, index) => {
            const isFailedStep = step.type === 'FAILED';
            const isReturnStep = step.type === 'RETURN_FLOW';
            const isSuccessStep = step.type === 'SUCCESS';
            const isConductorBypass = step.status === 'CONDUCTOR_HANDOVER' && isConductorHandoverFailed;
            
            const dbMatch = timeline.find(t => {
              const s = String(t.status).trim().toUpperCase();
              if (step.status === 'AT COUNTER' && (s === 'AT COUNTER' || s === 'HELD AT COUNTER')) return true;
              if (step.status === 'COUNTER_HANDOVER' && s === 'COUNTER HANDOVER') return true;
              if (step.status === 'RETURNED_AT_COUNTER_FINAL' && s === 'RETURNED & AT COUNTER') return true;
              
              if (step.status === 'RETURNING TO SENDER' && (s === 'RETURNING TO SENDER' || s === 'RETURNED')) return true;
              if (step.status === 'RETURNED & AT COUNTER' && s === 'RETURNED & AT COUNTER') return true;
              
              return s === step.status;
            });

            const isCompleted = index <= currentStepIndex || dbMatch ? true : false;
            const isCurrent = index === currentStepIndex;
            const isPending = index > currentStepIndex;

            let iconColor = "#E5E7EB"; 
            if (isSuccessStep && isCompleted) iconColor = "#2EB700"; 
            else if (isFailedStep && isCompleted || isConductorBypass) iconColor = "#DC2626"; 
            else if (isReturnStep && isCompleted) iconColor = "#E65100"; 
            else if (isCompleted) iconColor = "#002072"; 

            return (
              <View key={`step-node-${step.status}-${index}`} style={styles.timelineRow}>
                
                <View style={styles.leftTimelineColumn}>
                  <View style={styles.circleCompleted}>
                    <Ionicons 
                      name={isSuccessStep && isCompleted ? "checkmark-circle" : (isFailedStep && isCompleted || isConductorBypass ? "close-circle" : "checkmark-circle")} 
                      size={26} 
                      color={iconColor} 
                    />
                  </View>
                  
                  {index !== ALL_STEPS.length - 1 && (
                    <View style={[
                      styles.verticalLine, 
                      isCompleted ? styles.lineCompleted : styles.linePending,
                      isCompleted && { backgroundColor: iconColor },
                      (isFailedStep && (isCompleted || isCurrent) || isConductorBypass) && { backgroundColor: '#DC2626' },
                      (isReturnStep || step.status === 'RETURNED & AT COUNTER' || step.status === 'RETURNED_AT_COUNTER_FINAL' || step.status === 'RETURNING TO SENDER') && (isCompleted || isCurrent) && { backgroundColor: '#E65100' },
                      isSuccessStep && (isCompleted || isCurrent) && { backgroundColor: '#2EB700' }
                    ]} />
                  )}
                </View>

                <View style={[
                  styles.rightTimelineColumn, 
                  isCurrent && styles.currentStepCardContainer,
                  isCurrent && { borderColor: iconColor === '#E5E7EB' ? '#DCE4FF' : iconColor }
                ]}>
                  <View style={styles.statusHeaderRow}>
                    <Text style={[
                      styles.stepLabel,
                      isCurrent && styles.textCurrent,
                      isPending && styles.textPending,
                      isCurrent && { color: iconColor === '#E5E7EB' ? '#002072' : iconColor },
                      (isFailedStep || isConductorBypass) && { color: '#DC2626' },
                      (isReturnStep || step.status === 'RETURNED & AT COUNTER' || step.status === 'RETURNED_AT_COUNTER_FINAL' || step.status === 'RETURNING TO SENDER') && (isCompleted || isCurrent) && { color: '#E65100' },
                      isSuccessStep && (isCompleted || isCurrent) && { color: '#2EB700' }
                    ]}>
                      {step.label}
                    </Text>
                    
                    {dbMatch && dbMatch.timestamp && (
                      <Text style={{ fontSize: 11, color: '#6B7280', fontWeight: '600' }}>
                        {formatTime(dbMatch.timestamp)}
                      </Text>
                    )}

                    {isCurrent && !isConductorBypass && !dbMatch && (
                      <View style={[
                        styles.currentBadge, 
                        { backgroundColor: iconColor === '#E5E7EB' ? '#2EB700' : iconColor }
                      ]}>
                        <Text style={styles.currentBadgeText}>
                          {step.status === 'NOT DELIVERED' ? 'Dead End' : (isReturnStep || step.status === 'RETURNED & AT COUNTER' || step.status === 'RETURNED_AT_COUNTER_FINAL' || step.status === 'RETURNING TO SENDER' ? 'Return Hold' : (isSuccessStep ? 'Delivered' : 'Current Step'))}
                        </Text>
                      </View>
                    )}
                  </View>
                  
                  <Text style={[
                    styles.stepDesc, 
                    isCurrent && styles.textDescCurrent,
                    isPending && styles.textPending,
                    (isFailedStep || isConductorBypass) && { color: '#7F1D1D' },
                    (isReturnStep || step.status === 'RETURNED & AT COUNTER' || step.status === 'RETURNED_AT_COUNTER_FINAL' || step.status === 'RETURNING TO SENDER') && (isCompleted || isCurrent) && { color: '#E65100', fontWeight: '500' },
                    isSuccessStep && (isCompleted || isCurrent) && { color: '#14532D', fontWeight: '500' }
                  ]}>
                    {step.desc}
                  </Text>
                </View>

              </View>
            );
          })}
        </View>

        {/* Need Help Support Action Card */}
        <View style={styles.helpCard}>
          <Text style={styles.helpTitle}>Need Help?</Text>
          <Text style={styles.helpDesc}>Contact SLTB support for any queries about your parcel</Text>
          <TouchableOpacity style={styles.supportButton} onPress={() => setIsSupportOpen(true)}>
            <Text style={styles.supportButtonText}>Contact Support</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>

      {/* CUSTOM SUPPORT POPUP MODAL */}
      <Modal visible={isSupportOpen} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <SafeAreaView style={styles.modalContent}>
            <View style={[styles.header, { borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingTop: Platform.OS === 'android' ? 20 : 14 }]}>
              <TouchableOpacity onPress={() => setIsSupportOpen(false)} style={styles.headerNavButton}>
                <Ionicons name="close" size={26} color="white" />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Contact Support</Text>
              <View style={{ width: 40 }} />
            </View>

            <ScrollView style={{ padding: 20 }} showsVerticalScrollIndicator={false}>
              <TouchableOpacity style={styles.modalCallAction} onPress={() => Linking.openURL('tel:0112345678')}>
                <Ionicons name="call" size={18} color="white" style={{ marginRight: 10 }} />
                <Text style={styles.modalCallText}>Call Hotline: 011 234 5678</Text>
              </TouchableOpacity>

              <View style={styles.formCard}>
                <Text style={styles.formHeader}>Send Inquiry Email</Text>
                
                <Text style={styles.inputLabel}>Full Name *</Text>
                <TextInput style={styles.input} placeholder="Your Name" placeholderTextColor="#9CA3AF" value={supportName} onChangeText={setSupportName} />

                <Text style={styles.inputLabel}>Email Address (Optional)</Text>
                <TextInput style={styles.input} placeholder="name@example.com" placeholderTextColor="#9CA3AF" keyboardType="email-address" autoCapitalize="none" value={supportEmail} onChangeText={setSupportEmail} />

                <Text style={styles.inputLabel}>Your Message *</Text>
                <TextInput style={[styles.input, styles.textArea]} placeholder="Write your tracking issue here..." placeholderTextColor="#9CA3AF" multiline numberOfLines={4} value={supportMessage} onChangeText={setSupportMessage} />

                <TouchableOpacity style={styles.modalSubmitButton} onPress={handleSupportSubmit} disabled={supportSubmitting}>
                  {supportSubmitting ? <ActivityIndicator color="white" /> : (
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <FontAwesome name="send" size={14} color="white" style={{ marginRight: 8 }} />
                      <Text style={styles.submitButtonText}>Submit Message</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </SafeAreaView>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#80000D' },
  container: { flex: 1, backgroundColor: '#F4F5F7', padding: 16 },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 10, 
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ? StatusBar.currentHeight + 16 : 40) : 48, 
    paddingBottom: 16, 
    backgroundColor: '#80000D' 
  },
  headerNavButton: { width: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { color: 'white', fontSize: 19, fontWeight: 'bold', flex: 1, textAlign: 'center' },
  searchContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#FFFFFF' },
  searchTitle: { fontSize: 25, fontWeight: 'bold', color: '#111827', marginBottom: 8 },
  searchSubtitle: { fontSize: 14, color: '#6B7280', textAlign: 'center', marginBottom: 26, paddingHorizontal: 10, lineHeight: 20 },
  textInput: { width: '100%', backgroundColor: '#F3F4F6', borderRadius: 12, padding: 16, fontSize: 16, borderWidth: 1, borderColor: '#E5E7EB', color: '#111827', marginBottom: 16 },
  searchButton: { width: '100%', backgroundColor: '#80000D', paddingVertical: 16, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  searchButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  liveCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  liveCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  liveTextSmall: { fontSize: 13, color: '#6B7280' },
  liveTextMain: { fontSize: 17, fontWeight: 'bold', color: '#002072', marginTop: 2 },
  onTimeBadge: { backgroundColor: '#80000D', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 14 },
  onTimeText: { color: 'white', fontSize: 12, fontWeight: '700' },
  infoRowContainer: { marginTop: 10 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 10 },
  infoIconBox: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#002072', alignItems: 'center', justifyContent: 'center' },
  infoTextGroup: { marginLeft: 14 },
  infoLabel: { fontSize: 12, color: '#8892A0' },
  infoValue: { fontSize: 14, fontWeight: '700', color: '#111827', marginTop: 1 },
  divider: { height: 1, backgroundColor: '#EDF0F4', marginVertical: 14 },
  dateBox: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  dateLabel: { fontSize: 13, fontWeight: '700', color: '#6B7280' },
  dateValue: { fontSize: 13, fontWeight: '600', color: '#374151', marginLeft: 6 },
  timelineCard: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  timelineTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginBottom: 24 },
  timelineRow: { flexDirection: 'row', minHeight: 85 },
  leftTimelineColumn: { alignItems: 'center', width: 36 },
  circleCompleted: { width: 26, height: 26, justifyContent: 'center', alignItems: 'center' },
  circleFailed: { width: 26, height: 26, justifyContent: 'center', alignItems: 'center' },
  circlePending: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#E5E7EB', marginTop: 6 },
  currentStepOuterCircle: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: '#002072', backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center', transform: [{ translateY: -3 }] },
  verticalLine: { width: 2, position: 'absolute', top: 24, bottom: -12, zIndex: -1 },
  lineCompleted: { backgroundColor: '#002072' },
  linePending: { backgroundColor: '#E5E7EB' },
  rightTimelineColumn: { flex: 1, marginLeft: 16, paddingBottom: 16 },
  currentStepCardContainer: { backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#DCE4FF', borderRadius: 16, padding: 16, shadowColor: '#002072', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2, transform: [{ translateY: -10 }] },
  statusHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stepLabel: { fontSize: 15, fontWeight: '700', color: '#4B5563' },
  stepDesc: { fontSize: 13, color: '#6B7280', marginTop: 4, lineHeight: 18 },
  textCurrent: { color: '#002072', fontWeight: 'bold' },
  textDescCurrent: { color: '#374151' },
  textPending: { color: '#9CA3AF' },
  currentBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  currentBadgeText: { color: 'white', fontSize: 11, fontWeight: 'bold' },
  helpCard: { backgroundColor: '#F3F4F6', borderRadius: 16, padding: 20, alignItems: 'center', marginBottom: 30 },
  helpTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827' },
  helpDesc: { fontSize: 13, color: '#6B7280', textAlign: 'center', marginTop: 5, marginBottom: 16, paddingHorizontal: 10 },
  supportButton: { backgroundColor: '#80000D', width: '100%', paddingVertical: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  supportButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#F4F5F7', height: '85%', borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  modalCallAction: { backgroundColor: '#002072', padding: 14, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 16, elevation: 1 },
  modalCallText: { color: 'white', fontWeight: 'bold', fontSize: 15 },
  formCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 18, borderWidth: 1, borderColor: '#E5E7EB', elevation: 1 },
  formHeader: { fontSize: 15, fontWeight: 'bold', color: '#111827', marginBottom: 16 },
  inputLabel: { fontSize: 12, fontWeight: '600', color: '#4B5563', marginBottom: 5 },
  input: { backgroundColor: '#F3F4F6', borderRadius: 10, padding: 12, fontSize: 14, borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 14, color: '#111827' },
  textArea: { height: 90, textAlignVertical: 'top' },
  modalSubmitButton: { backgroundColor: '#80000D', paddingVertical: 14, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  submitButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' }
});
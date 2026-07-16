// app/(counter)/unclaimed.tsx
// High-Fidelity Unclaimed & Fleet Return Visualizer with Smart Tab Filtering

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Linking,
  Platform
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter, useLocalSearchParams } from 'expo-router';

interface UnclaimedParcel {
  _id: string;
  status: string;
  isExpired: boolean;
  expiryLabel: string;
  expiredDateLabel: string;
  senderName: string;
  receiverName: string;
  receiverPhone: string;
  routeDisplay: string;
  returnBusNumber?: string;
  returnBusTime?: string;
  returnDate?: string;
}

interface GroupedRouteData {
  _id: string; 
  count: number;
  parcels: UnclaimedParcel[];
}

type TabType = 'COLLECTED' | 'EXPIRED' | 'RETURN';

export default function UnclaimedParcelsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { initialTab } = params; 

  const [activeTab, setActiveTab] = useState<TabType>('EXPIRED'); 
  const [groupedRoutes, setGroupedRoutes] = useState<GroupedRouteData[]>([]);
  const [standardParcels, setStandardParcels] = useState<UnclaimedParcel[]>([]); 
  const [selectedParcels, setSelectedParcels] = useState<string[]>([]);
  const [expandedRoutes, setExpandedRoutes] = useState<string[]>([]); 
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [currentDepot, setCurrentDepot] = useState('Matara Depot');

  const fetchTabData = async (tab: TabType) => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('userToken');
      const userString = await AsyncStorage.getItem('userDetails');
      let assignedDepot = 'Matara Depot';

      if (userString) {
        const cachedUser = JSON.parse(userString);
        if (cachedUser.depot) {
          assignedDepot = cachedUser.depot;
          setCurrentDepot(cachedUser.depot);
        }
      }

      let endpoint = '';
      if (tab === 'EXPIRED') {
        endpoint = `expired-by-route?depot=${encodeURIComponent(assignedDepot)}`;
      } else if (tab === 'COLLECTED') {
        endpoint = `unclaimed-registry?depot=${encodeURIComponent(assignedDepot)}&type=collected`;
      } else {
        endpoint = `unclaimed-registry?depot=${encodeURIComponent(assignedDepot)}&type=returned`;
      }

      const response = await fetch(`http://178.128.20.115:8081/api/parcels/${endpoint}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      
      if (response.ok && data.success) {
        if (tab === 'EXPIRED') {
          setGroupedRoutes(data.data || []);
          setExpandedRoutes((data.data || []).map((r: GroupedRouteData) => r._id));
        } else {
          setStandardParcels(data.parcels || []);
        }
      }
    } catch (error) {
      console.log("❌ Sync breakdown:", error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      let targetTab: TabType = 'EXPIRED'; 
      
      if (initialTab && (initialTab === 'COLLECTED' || initialTab === 'EXPIRED' || initialTab === 'RETURN')) {
        targetTab = initialTab as TabType;
      }
      
      setActiveTab(targetTab);
      fetchTabData(targetTab);
      setSelectedParcels([]); 
    }, [initialTab])
  );

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    setSelectedParcels([]);
    fetchTabData(tab);
    router.setParams({ initialTab: undefined } as any);
  };

  const toggleSelectParcel = (parcelId: string) => {
    if (selectedParcels.includes(parcelId)) {
      setSelectedParcels(selectedParcels.filter(id => id !== parcelId));
    } else {
      setSelectedParcels([...selectedParcels, parcelId]);
    }
  };

  const toggleSelectRouteAll = (routeParcels: UnclaimedParcel[]) => {
    const parcelIds = routeParcels.map(p => p._id);
    const allSelected = parcelIds.every(id => selectedParcels.includes(id));

    if (allSelected) {
      setSelectedParcels(selectedParcels.filter(id => !parcelIds.includes(id)));
    } else {
      setSelectedParcels([...Array.from(new Set([...selectedParcels, ...parcelIds]))]);
    }
  };

  const toggleRouteExpand = (routeId: string) => {
    if (expandedRoutes.includes(routeId)) {
      setExpandedRoutes(expandedRoutes.filter(id => id !== routeId));
    } else {
      setExpandedRoutes([...expandedRoutes, routeId]);
    }
  };

  const handleBulkReturnDispatched = () => {
    if (selectedParcels.length === 0) return;

    const currentRouteName = groupedRoutes.find(r => 
      r.parcels.some(p => selectedParcels.includes(p._id))
    )?._id || "Matara ➔ Colombo";

    router.push({
      pathname: '/(counter)/assignBus',
      params: {
        parcelIds: JSON.stringify(selectedParcels),
        routeName: currentRouteName
      }
    });
  };

  const filteredStandardParcels = standardParcels.filter(p => 
    p._id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.receiverName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDateLabel = (dateString?: string) => {
    if (!dateString) return 'July 06, 2026';
    const d = new Date(dateString);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const getHeaderTitle = () => {
    if (activeTab === 'COLLECTED') return 'Collected Parcels';
    if (activeTab === 'EXPIRED') return 'Expired Parcels';
    return 'Return Parcels';
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#80000D" barStyle="light-content" translucent={true} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{getHeaderTitle()}</Text>
      </View>

      <View style={styles.tabsContainer}>
        <TouchableOpacity 
          style={[styles.tabItem, activeTab === 'COLLECTED' && styles.tabActiveBorder]} 
          onPress={() => handleTabChange('COLLECTED')}
        >
          <Text style={activeTab === 'COLLECTED' ? styles.tabTextActive : styles.tabTextInactive}>Collected Parcels</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tabItem, activeTab === 'EXPIRED' && styles.tabActiveBorder]} 
          onPress={() => handleTabChange('EXPIRED')}
        >
          <Text style={activeTab === 'EXPIRED' ? styles.tabTextActive : styles.tabTextInactive}>Expired Parcels</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tabItem, activeTab === 'RETURN' && styles.tabActiveBorder]} 
          onPress={() => handleTabChange('RETURN')}
        >
          <Text style={activeTab === 'RETURN' ? styles.tabTextActive : styles.tabTextInactive}>Return Parcels</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBarWrapper}>
          <Ionicons name="search" size={20} color="#6B7280" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.textInput}
            placeholder="Search Parcel ID or Name"
            placeholderTextColor="#A1A1A1"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <MaterialCommunityIcons name="tune-variant" size={20} color="#6B7280" />
        </View>
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        
        {activeTab === 'EXPIRED' && (
          <View style={{ marginTop: 10 }}>
            <Text style={styles.sectionHeadingTitle}>Expired Freight Registry (3-Days Rule Violations)</Text>
            
            <View style={styles.infoBoxBanner}>
              <Ionicons name="information-circle-outline" size={22} color="#002072" style={{ marginRight: 10, marginTop: 1 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.infoBoxTitle}>Batch Return Protocols</Text>
                <Text style={styles.infoBoxDesc}>Parcels displayed here exceeded the 3-day holding limit window. Bulk select by destination routes to execute return dispatch pipelines.</Text>
              </View>
            </View>

            {loading ? (
              <ActivityIndicator size="large" color="#80000D" style={{ marginTop: 20 }} />
            ) : groupedRoutes.length === 0 ? (
              <Text style={styles.emptyText}>No expired cargo holds pending batch configurations.</Text>
            ) : (
              groupedRoutes.map((group) => {
                const matchingParcels = group.parcels.filter(p => 
                  p._id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  p.receiverName.toLowerCase().includes(searchQuery.toLowerCase())
                );

                if (matchingParcels.length === 0) return null;

                const isExpanded = expandedRoutes.includes(group._id);
                const isAllRouteSelected = matchingParcels.map(p => p._id).every(id => selectedParcels.includes(id));

                return (
                  <View key={group._id} style={styles.routeGroupWrapper}>
                    <TouchableOpacity style={styles.routeHeaderClickable} onPress={() => toggleRouteExpand(group._id)}>
                      <View style={styles.routeHeaderLeft}>
                        <Ionicons name={isExpanded ? "folder-open" : "folder"} size={22} color="#80000D" style={{ marginRight: 8 }} />
                        <Text style={styles.routeGroupTitle}>Route: {group._id}</Text>
                        <View style={styles.countBadge}>
                          <Text style={styles.countBadgeText}>{matchingParcels.length}</Text>
                        </View>
                      </View>
                      <View style={styles.routeHeaderRight}>
                        <TouchableOpacity 
                          style={[styles.bulkSelectCheckboxBtn, isAllRouteSelected && styles.bulkSelectCheckboxBtnActive]} 
                          onPress={() => toggleSelectRouteAll(matchingParcels)}
                        >
                          <Text style={[styles.bulkSelectCheckboxText, isAllRouteSelected && { color: '#FFFFFF' }]}>
                            {isAllRouteSelected ? "Deselect All" : "Select All"}
                          </Text>
                        </TouchableOpacity>
                        <Ionicons name={isExpanded ? "chevron-up" : "chevron-down"} size={20} color="#4B5563" style={{ marginLeft: 6 }} />
                      </View>
                    </TouchableOpacity>

                    {isExpanded && (
                      <View style={styles.routeGroupBody}>
                        {matchingParcels.map((parcel) => {
                          const isSelected = selectedParcels.includes(parcel._id);
                          return (
                            <TouchableOpacity 
                              key={parcel._id} 
                              activeOpacity={0.9}
                              style={[styles.parcelCard, isSelected && styles.parcelCardSelected]}
                              onPress={() => toggleSelectParcel(parcel._id)}
                            >
                              <View style={styles.cardHeaderRow}>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                  <View style={[styles.customCheckboxIndicator, isSelected && styles.customCheckboxIndicatorChecked]}>
                                    {isSelected && <Ionicons name="checkmark" size={12} color="#FFFFFF" />}
                                  </View>
                                  <View>
                                    <Text style={styles.metaTopLabel}>Parcel ID</Text>
                                    <Text style={styles.parcelIdValue}>{parcel._id}</Text>
                                  </View>
                                </View>
                                <View style={[styles.badgeStyleFrame, styles.badgeExpiredBg]}>
                                  <Text style={styles.badgeTextValue}>Expired</Text>
                                </View>
                              </View>

                              <View style={styles.cardHorizontalLine} />
                              <View style={styles.expiredDateOutlineContainer}>
                                <Ionicons name="calendar-outline" size={18} color="#80000D" style={{ marginRight: 8 }} />
                                <View>
                                  <Text style={styles.expiredLabelMini}>Expiry Milestone Date</Text>
                                  <Text style={styles.expiredValueMain}>{parcel.expiredDateLabel || 'July 06, 2026'}</Text>
                                </View>
                              </View>

                              <View style={styles.dualUserGridRow}>
                                <View style={styles.userBoxCard}><Text style={styles.userLabelMini}>Receiver</Text><Text style={styles.userNameDisplay}>{parcel.receiverName}</Text></View>
                                <View style={styles.userBoxCard}><Text style={styles.userLabelMini}>Sender</Text><Text style={styles.userNameDisplay}>{parcel.senderName}</Text></View>
                              </View>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    )}
                  </View>
                );
              })
            )}
          </View>
        )}

        {activeTab !== 'EXPIRED' && (
          <View style={{ marginTop: 10 }}>
            <Text style={styles.sectionHeadingTitle}>
              {activeTab === 'COLLECTED' ? 'Active Office Inventory (Under 3-Days Limit)' : 'Outbound Fleet Return Registry'}
            </Text>

            {loading ? (
              <ActivityIndicator size="large" color="#80000D" style={{ marginTop: 20 }} />
            ) : filteredStandardParcels.length === 0 ? (
              <Text style={styles.emptyText}>No registered parcel sets found matching target filter bounds.</Text>
            ) : (
              filteredStandardParcels.map((parcel) => (
                <View key={parcel._id} style={styles.parcelCard}>
                  <View style={styles.cardHeaderRow}>
                    <View>
                      <Text style={styles.metaTopLabel}>Parcel ID</Text>
                      <Text style={styles.parcelIdValue}>{parcel._id}</Text>
                    </View>
                    
                    {/* 🎯 DYNAMIC VISUAL BADGE ENGINE: COLLECTED ටැබ් එක ඇතුළේ සාමාන්‍ය බඩු සහ රිටර්න් ආපු බඩු වෙන් කර පෙන්වයි */}
                    <View style={[
                      styles.badgeStyleFrame, 
                      activeTab === 'COLLECTED' 
                        ? (parcel.status?.includes('Returned') ? styles.badgeReturnCustomBg : styles.badgeActiveBg) 
                        : styles.badgeTransitBg
                    ]}>
                      <Text style={styles.badgeTextValue}>
                        {activeTab === 'COLLECTED' 
                          ? (parcel.status?.includes('Returned') ? '🔄 Returned' : 'At Counter') 
                          : 'Returning'}
                      </Text>
                    </View>
                  </View>
                  
                  <View style={styles.cardHorizontalLine} />
                  
                  {activeTab === 'RETURN' && (
                    <View style={styles.returnTelemetryBox}>
                      <View style={styles.telemetryRowInline}>
                        <Ionicons name="bus-outline" size={15} color="#80000D" style={{ marginRight: 6 }} />
                        <Text style={styles.telemetryTextLabel}>Assigned Return Bus: </Text>
                        <Text style={styles.telemetryValueText}>Bus {parcel.returnBusNumber || 'SLTB'}</Text>
                      </View>
                      
                      <View style={styles.telemetryRowInline}>
                        <Ionicons name="time-outline" size={15} color="#80000D" style={{ marginRight: 6 }} />
                        <Text style={styles.telemetryTextLabel}>Departure Time: </Text>
                        <Text style={styles.telemetryValueText}>{parcel.returnBusTime || 'N/A'}</Text>
                      </View>

                      <View style={styles.telemetryRowInline}>
                        <Ionicons name="calendar-outline" size={14} color="#80000D" style={{ marginRight: 6 }} />
                        <Text style={styles.telemetryTextLabel}>Dispatched Date: </Text>
                        <Text style={styles.telemetryValueText}>{formatDateLabel(parcel.returnDate)}</Text>
                      </View>
                      <View style={styles.cardHorizontalLine} />
                    </View>
                  )}

                  <View style={styles.routeSectionRow}>
                    <Ionicons name="location-outline" size={16} color="#002072" style={{ marginRight: 6 }} />
                    <Text style={styles.routeTextDisplay}>{parcel.routeDisplay || 'Colombo ➔ Matara'}</Text>
                  </View>
                  
                  <View style={styles.dualUserGridRow}>
                    <View style={styles.userBoxCard}><Text style={styles.userLabelMini}>Receiver</Text><Text style={styles.userNameDisplay}>{parcel.receiverName}</Text></View>
                    <View style={styles.userBoxCard}><Text style={styles.userLabelMini}>Sender</Text><Text style={styles.userNameDisplay}>{parcel.senderName}</Text></View>
                  </View>
                  {activeTab === 'COLLECTED' && (
                    <TouchableOpacity 
                      style={styles.callActionButton}
                      onPress={() => parcel.receiverPhone && Linking.openURL(`tel:${parcel.receiverPhone}`)}
                    >
                      <Ionicons name="call" size={14} color="#4B5563" style={{ marginRight: 4 }} />
                      <Text style={styles.callActionText}>Call Receiver</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      {activeTab === 'EXPIRED' && selectedParcels.length > 0 && (
        <View style={styles.bottomDockWrapper}>
          <TouchableOpacity style={styles.bulkReturnActionButton} onPress={handleBulkReturnDispatched}>
            <Ionicons name="bus" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={styles.bulkReturnActionText}>
              Return Selected Group ({selectedParcels.length} Parcels)
            </Text>
          </TouchableOpacity>
        </View>
      )}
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
  headerTitle: { color: '#FFFFFF', fontSize: 19, fontWeight: 'bold', marginLeft: 8 },
  tabsContainer: { flexDirection: 'row', backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E5E7EB', height: 48 },
  tabItem: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4 },
  tabActiveBorder: { borderBottomWidth: 3, borderBottomColor: '#F5A623' },
  tabTextInactive: { color: '#6B7280', fontSize: 12, fontWeight: '500', textAlign: 'center' },
  tabTextActive: { color: '#111827', fontSize: 12, fontWeight: 'bold', textAlign: 'center' },
  searchContainer: { paddingHorizontal: 16, marginTop: 14 },
  searchBarWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#80000D', borderRadius: 24, paddingHorizontal: 14, height: 46 },
  textInput: { flex: 1, fontSize: 14, color: '#111827', paddingVertical: 6 },
  scrollContainer: { flex: 1, paddingHorizontal: 16 },
  sectionHeadingTitle: { fontSize: 14, fontWeight: '700', color: '#4B5563', marginTop: 16, marginBottom: 10 },
  infoBoxBanner: { flexDirection: 'row', backgroundColor: '#EBF3FF', borderWidth: 1, borderColor: '#BFDBFE', borderRadius: 12, padding: 12, marginBottom: 16 },
  infoBoxTitle: { fontSize: 13, fontWeight: '700', color: '#1E3A8A', marginBottom: 2 },
  infoBoxDesc: { fontSize: 11, color: '#1E40AF', lineHeight: 16 },
  routeGroupWrapper: { backgroundColor: '#F3F4F6', borderRadius: 16, marginBottom: 14, overflow: 'hidden', borderWidth: 1, borderColor: '#E5E7EB' },
  routeHeaderClickable: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FFFFFF', padding: 14, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 16 },
  routeHeaderLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  routeGroupTitle: { fontSize: 14, fontWeight: '700', color: '#111827' },
  countBadge: { backgroundColor: '#80000D', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, marginLeft: 6 },
  countBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: 'bold' },
  routeHeaderRight: { flexDirection: 'row', alignItems: 'center' },
  bulkSelectCheckboxBtn: { backgroundColor: '#E5E7EB', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
  bulkSelectCheckboxBtnActive: { backgroundColor: '#2E7D32' },
  bulkSelectCheckboxText: { fontSize: 11, fontWeight: '700', color: '#374151' },
  routeGroupBody: { padding: 10, backgroundColor: '#F9FAFB' },
  parcelCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#ECECEC', marginBottom: 10, elevation: 1 },
  parcelCardSelected: { borderColor: '#80000D', backgroundColor: '#FFF5F5', borderWidth: 2 },
  customCheckboxIndicator: { width: 18, height: 18, borderRadius: 5, borderWidth: 1.5, borderColor: '#6B7280', marginRight: 10, justifyContent: 'center', alignItems: 'center' },
  customCheckboxIndicatorChecked: { backgroundColor: '#80000D', borderColor: '#80000D' },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  metaTopLabel: { fontSize: 10, color: '#9CA3AF', fontWeight: '500' },
  parcelIdValue: { fontSize: 14, fontWeight: 'bold', color: '#80000D', marginTop: 1 },
  badgeStyleFrame: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeActiveBg: { backgroundColor: '#FF8A00' },
  badgeExpiredBg: { backgroundColor: '#FF0000' },
  badgeTransitBg: { backgroundColor: '#002072' },
  badgeReturnCustomBg: { backgroundColor: '#8B5CF6' }, // 🎯 රිටර්න් ආපු බඩු සඳහා දම් පාට පසුබිම
  badgeTextValue: { color: 'white', fontSize: 10, fontWeight: 'bold', textAlign: 'center' },
  cardHorizontalLine: { height: 1, backgroundColor: '#E5E7EB', marginVertical: 10 },
  routeSectionRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  routeTextDisplay: { fontSize: 13, fontWeight: '700', color: '#002072' },
  expiredDateOutlineContainer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#80000D', borderRadius: 10, padding: 8, marginBottom: 10 },
  expiredLabelMini: { fontSize: 10, color: '#9CA3AF', fontWeight: '500' },
  expiredValueMain: { fontSize: 12, fontWeight: '700', color: '#80000D', marginTop: 1 },
  dualUserGridRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginBottom: 10 },
  userBoxCard: { flex: 1, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, padding: 8 },
  userLabelMini: { fontSize: 10, color: '#9CA3AF', fontWeight: '500' },
  userNameDisplay: { fontSize: 12, fontWeight: '700', color: '#374151', marginTop: 1 },
  callActionButton: { backgroundColor: '#E5E7EB', height: 34, borderRadius: 17, paddingHorizontal: 14, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 4, alignSelf: 'flex-end' },
  callActionText: { color: '#4B5563', fontSize: 12, fontWeight: '700' },
  emptyText: { textAlign: 'center', color: '#6B7280', fontSize: 13, marginTop: 30, paddingHorizontal: 20 },
  bottomDockWrapper: { position: 'absolute', bottom: Platform.OS === 'ios' ? 24 : 16, left: 16, right: 16 },
  bulkReturnActionButton: { backgroundColor: '#80000D', height: 50, borderRadius: 25, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', elevation: 5 },
  bulkReturnActionText: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
  returnTelemetryBox: { backgroundColor: '#FFFDF9', borderWidth: 1, borderColor: '#FFE0B2', borderRadius: 12, padding: 10, marginBottom: 10 },
  telemetryRowInline: { flexDirection: 'row', alignItems: 'center', marginVertical: 3 },
  telemetryTextLabel: { fontSize: 12, color: '#6B7280', fontWeight: '500' },
  telemetryValueText: { fontSize: 12, fontWeight: '700', color: '#80000D' }
});
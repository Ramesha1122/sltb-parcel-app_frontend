// app/customer/book.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Platform,
  TouchableOpacity,
  Modal,
  Alert,
  Image,
  ImageBackground
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { Ionicons } from '@expo/vector-icons';
import { Calendar } from 'react-native-calendars';
import { router } from 'expo-router';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

interface RouteType {
  _id: string;
  routeName: string;
  origin: string;
  destination: string;
  distanceKm: number;
}

interface BusType {
  _id: string;
  busNumber: string;
  numberPlate: string;
  routeId: any; 
  departureTime: string;
  arrivalTime: string;
  documentCapacity: number;
  documentUsedWeight: number;
  fragileCapacity: number;
  fragileUsedWeight: number;
  otherCapacity: number;
  otherUsedWeight: number;
}

export default function BookParcelScreen() {
  const [currentStep, setCurrentStep] = useState(1);

  // Form Fields States
  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [receiverEmail, setReceiverEmail] = useState('');
  
  const [pickupLocation, setPickupLocation] = useState('');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  
  const [selectedRouteId, setSelectedRouteId] = useState('');
  const [selectedBusId, setSelectedBusId] = useState('');
  const [selectedBusObject, setSelectedBusObject] = useState<BusType | null>(null);

  // 🎯 FIXED: ඇප් එක ක්‍රියාත්මක වන විටම Default අගය ලෙස අද දින String එක සකසයි (LKR 0.00 සහ බර ගැටලුව මඟහැරීමට)
  const todayString = new Date().toISOString().split('T')[0];
  const initialDate = new Date();
  const initialDateText = `${String(initialDate.getDate()).padStart(2, '0')}/${String(initialDate.getMonth() + 1).padStart(2, '0')}/${initialDate.getFullYear()}`;

  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [dateText, setDateText] = useState(initialDateText);
  const [selectedFormattedDate, setSelectedFormattedDate] = useState(todayString);

  const [selectedCategory, setSelectedCategory] = useState('Other'); 
  const [weightKg, setWeightKg] = useState('1'); 
  const [lengthCm, setLengthCm] = useState('');
  const [widthCm, setWidthCm] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [notes, setNotes] = useState('');

  // Holders
  const [savedParcelData, setSavedParcelData] = useState<any>(null);
  const [fareDetails, setFareDetails] = useState<any>(null);
  const [completedPaymentData, setCompletedPaymentData] = useState<any>(null);

  // PAYMENT STATES
  const [paymentMethod, setPaymentMethod] = useState<'Online' | 'Cash'>('Online'); 
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [isAgreed, setIsAgreed] = useState(false);

  const [routes, setRoutes] = useState<RouteType[]>([]);
  const [allBuses, setAllBuses] = useState<BusType[]>([]); 
  const [filteredBuses, setFilteredBuses] = useState<{ label: string; value: string; time: string }[]>([]); 
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // IP configuration server pipeline node corridor
  const SERVER_IP = '178.128.20.115';

  // 🎯 DATE-WISE FETCH METHOD UTILITY
  const fetchBusesBySpecificDate = async (targetDate: string, currentRouteId?: string, silent?: boolean) => {
    try {
      if (!silent) setIsLoading(true);
      const busResponse = await fetch(`http://${SERVER_IP}:8081/api/bookings/buses/all?date=${targetDate}`);
      const busData = await busResponse.json();
      
      if (busResponse.ok) {
        setAllBuses(busData);
        // දත්ත ලැබුණු සැනින් කාලසටහන නැවත පෙරීම (Filter) සිදු කරයි
        const activeRouteId = currentRouteId || selectedRouteId;
        if (activeRouteId) {
          updateBusTimeTable(activeRouteId, targetDate, busData);
        }
      }
    } catch (error) {
      console.error("Failed to fetch date-specific bus weights:", error);
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const routeResponse = await fetch(`http://${SERVER_IP}:8081/api/routes/all`);
        const routeData = await routeResponse.json();
        if (routeResponse.ok) setRoutes(routeData);

        // 🎯 FIXED: මුල්ම වාරයේදීම අද දිනට අදාළව නියමිත Query පරාමිතිය සහිතව බස් දත්ත ලබා ගනී
        await fetchBusesBySpecificDate(todayString);
      } catch (error) { 
        console.error("Fetch Initial Parameters Failed:", error); 
        setIsLoading(false);
      }
    };
    fetchInitialData();
  }, []);

  // 🎯 DYNAMIC DATE & TIME FILTERING ENGINE
  const updateBusTimeTable = (routeId: string, formattedDate: string, latestBusesList?: BusType[]) => {
    if (!routeId) return;

    const busesSource = latestBusesList || allBuses;
    const matchedBuses = busesSource.filter(bus => (bus.routeId?._id || bus.routeId) === routeId);
    
    const currentHour = new Date().getHours();
    const currentMinute = new Date().getMinutes();

    let finalBusesList = [];

    // 1. පරිශීලකයා තෝරාගෙන ඇත්තේ අද දිනය නම්, දැනට පවතින වේලාවට වඩා ඉදිරියෙන් ඇති බස් පමණක් පෙන්වයි
    if (formattedDate === todayString) {
      finalBusesList = matchedBuses.filter(bus => {
        if (!bus.departureTime) return false;
        
        const [time, modifier] = bus.departureTime.split(' ');
        let [hours, minutes] = time.split(':').map(Number);
        
        if (modifier === 'PM' && hours < 12) hours += 12;
        if (modifier === 'AM' && hours === 12) hours = 0;

        if (hours > currentHour) return true;
        if (hours === currentHour && minutes > currentMinute) return true;
        return false;
      });
    } else {
      // 2. පරිශීලකයා තෝරාගෙන ඇත්තේ හෙට හෝ ඉදිරි දිනයක් නම්, සියලුම බස් පෙන්වයි
      finalBusesList = matchedBuses;
    }

    setFilteredBuses(finalBusesList.map(b => ({ label: b.departureTime, value: b._id, time: b.departureTime })));
  };

  // Route එක සිලෙක්ට් කරන විට ක්‍රියාත්මක වේ
  const handleRouteSelection = (routeId: string) => {
    setSelectedRouteId(routeId); 
    setSelectedBusId(''); 
    setSelectedBusObject(null);
    
    const currentRoute = routes.find(r => r._id === routeId);
    if (currentRoute) { 
      setPickupLocation(currentRoute.origin); 
      setDeliveryLocation(currentRoute.destination); 
    }
    
    const targetDate = selectedFormattedDate || todayString;
    updateBusTimeTable(routeId, targetDate);
  };

  // දින දර්ශනයෙන් දිනයක් සිලෙක්ට් කරන විට ක්‍රියාත්මක වේ
  const handleDaySelect = async (day: any) => {
    const [year, month, date] = day.dateString.split('-');
    setDateText(`${date}/${month}/${year}`); 
    setSelectedFormattedDate(day.dateString); 
    setShowCalendarModal(false); 
    
    // දින මාරු වූ සැනින් ඩේටාබේස් එකෙන් එම දවසේ සැබෑ බර ඇදලා ගනී 🔄
    await fetchBusesBySpecificDate(day.dateString, selectedRouteId);
  };

  // සජීවීව තෝරාගත් බස් රථයේ වත්මන් දිනට අදාළ ඉතිරි ධාරිතාවය ගණනය කිරීම
  const capacity = (() => {
    if (!selectedBusObject) return { total: 70, used: 0, remaining: 70, percentage: 0 };
    let total = 0; let used = 0;
    if (selectedCategory === 'Documents') { total = selectedBusObject.documentCapacity || 10; used = selectedBusObject.documentUsedWeight || 0; }
    else if (selectedCategory === 'Fragile') { total = selectedBusObject.fragileCapacity || 20; used = selectedBusObject.fragileUsedWeight || 0; }
    else { total = selectedBusObject.otherCapacity || 70; used = selectedBusObject.otherUsedWeight || 0; }
    return { total, used, remaining: Math.max(total - used, 0), percentage: Math.min((used / total) * 100, 100) };
  })();

  // 🎯 සිලෙක්ට් කරගත් බස් රථය වෙනස් වන විට capacity object එක refresh කිරීමට useEffect එකක්
  useEffect(() => {
    if (selectedBusId) {
      const bObj = allBuses.find(b => b._id === selectedBusId);
      if (bObj) setSelectedBusObject(bObj);
    }
  }, [allBuses, selectedBusId]);

  const handleNextStep = () => {
    if (!senderName || !senderPhone || !receiverName || !receiverPhone || !selectedRouteId || !selectedBusId || !weightKg) {
      Alert.alert("Missing Fields", "Please fulfill all required fields.");
      return;
    }

    // Capacity Pre-Validation Guard Check
    if (Number(weightKg) > capacity.remaining) {
      Alert.alert("Cargo Overflow 🚨", `The chosen bus category section only has ${capacity.remaining.toFixed(1)}kg remaining for this date.`);
      return;
    }

    const routeObj = routes.find(r => r._id === selectedRouteId);
    const distanceKm = routeObj ? routeObj.distanceKm : 100;
    
    let basePrice = selectedCategory === 'Documents' ? 100 : selectedCategory === 'Fragile' ? 150 : 200;
    let ratePerKg = selectedCategory === 'Documents' ? 50 : selectedCategory === 'Fragile' ? 80 : 40;

    const wCharge = basePrice + (Number(weightKg) * ratePerKg);
    const dCharge = distanceKm * 2; 
    const serviceFee = 20;
    const total = wCharge + dCharge + serviceFee;

    setFareDetails({
      weightCharge: `Rs. ${wCharge}.00`,
      distanceCharge: `Rs. ${dCharge}.00`,
      totalFare: `Rs. ${total}.00`,
      rawNumericTotal: total 
    });

    setCurrentStep(2); 
  };

  const handlePaymentExecution = async () => {
    if (!isAgreed) { Alert.alert("Terms", "You must agree to the terms."); return; }
    if (paymentMethod === 'Online' && (!cardNumber || !cardName || !expiryDate || !cvv)) {
      Alert.alert("Missing Fields", "Please populate card details."); return;
    }

    setIsSubmitting(true);
    const generatedParcelId = `PAR${Math.floor(100000 + Math.random() * 900000)}`;
    const generatedBookingId = `BKG${Math.floor(100000 + Math.random() * 900000)}`;
    const parsedWeight = Number(weightKg);
    const parsedLength = lengthCm ? Number(lengthCm) : 0;
    const parsedWidth = widthCm ? Number(widthCm) : 0;
    const parsedHeight = heightCm ? Number(heightCm) : 0;
    const totalAmount = fareDetails?.rawNumericTotal || 450;

    const jointPayload = {
      bookingId: generatedBookingId,
      parcelId: generatedParcelId,
      customerId: '200182701040', 
      customerName: senderName.trim(),
      customerPhone: senderPhone.trim(),
      senderEmail: 'hiruniramesha8@gmail.com',
      receiverName: receiverName.trim(),
      receiverPhone: receiverPhone.trim(),
      receiverEmail: receiverEmail.trim() || 'hiruniramesha8@gmail.com',
      routeId: selectedRouteId,
      busId: selectedBusId,
      scheduledDate: selectedFormattedDate ? new Date(selectedFormattedDate).toISOString() : new Date().toISOString(),
      category: selectedCategory,
      weightKg: parsedWeight,
      lengthCm: parsedLength,
      widthCm: parsedWidth,
      heightCm: parsedHeight,
      fareAmount: totalAmount, 
      paymentMethod: paymentMethod === 'Online' ? 'Card' : 'Cash',
      bookingStatus: 'Confirmed',
      transactionId: paymentMethod === 'Online' ? `TXN-${generatedBookingId}` : null,
      notes: notes || 'N/A'
    };

    try {
      const response = await fetch(`http://${SERVER_IP}:8081/api/bookings/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(jointPayload)
      });
      const result = await response.json();

      if (response.status === 201 && result.success) {
        setSavedParcelData(result.parcel);
        setCompletedPaymentData(result.payment);
        
        // 🎯 FIXED: බුකින් එක වුණු සැනින්, ඩේටාබේස් එකේ අලුත්ම Capacity තත්ත්වය සජීවීව නැවත ලබා ගනී (Refetch Pipeline)
        await fetchBusesBySpecificDate(selectedFormattedDate, selectedRouteId, true);
        
        setCurrentStep(3); 
      } else {
        Alert.alert("Rejected 🛑", result.message || "Manifest aggregation declined.");
      }
    } catch (err) {
      Alert.alert("Offline Timeout", "Cannot reach server network corridor node.");
    } finally { setIsSubmitting(false); }
  };

  const handleBackToDashboard = async () => {
    // ඩෑෂ්බෝඩ් එකට යාමට පෙර වත්මන් දිනට අදාළ දත්ත නැවත වරක් සර්වර් එකෙන් යාවත්කාලීන කරයි
    await fetchBusesBySpecificDate(selectedFormattedDate || todayString, selectedRouteId, true);
    resetFormFields();
    setCurrentStep(1); 
    router.replace('/(customer)/dashboard'); 
  };

  const handleTrackParcelRedirect = () => {
    if (!savedParcelData?._id) {
      Alert.alert('Tracking unavailable', 'Parcel details are not ready yet.');
      return;
    }
    router.push(`/(customer)/track?parcelId=${savedParcelData._id}`);
  };

  const handleShareQrImageManifest = async () => {
    if (!savedParcelData?.qrCode) {
      Alert.alert('Share Error', 'QR code is not available yet.');
      return;
    }
    try {
      if (Platform.OS === 'web') {
        Alert.alert('Unsupported', 'Sharing is not supported on web.');
        return;
      }
      await Sharing.shareAsync(savedParcelData.qrCode, {
        mimeType: 'image/png',
        dialogTitle: 'Share parcel QR code'
      });
    } catch {
      Alert.alert('Share Error', 'Unable to share the QR code at this time.');
    }
  };

  const createAndDownloadInvoicePDF = async () => {
    if (!savedParcelData || !fareDetails) {
      Alert.alert("Error", "No verified manifest properties detected.");
      return;
    }

    const htmlInvoiceContent = `
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #333; padding: 25px; line-height: 1.5; background-color: #FAFAFA; }
            .header-banner { background-color: #7A0000; color: white; padding: 20px; text-align: center; border-radius: 8px; margin-bottom: 20px; }
            .header-banner h1 { margin: 0; font-size: 24px; font-weight: bold; letter-spacing: 0.5px; }
            .header-banner p { margin: 4px 0 0 0; font-size: 13px; opacity: 0.9; }
            .meta-section { display: flex; justify-content: space-between; margin-bottom: 20px; padding: 12px; background: #FFF; border-radius: 6px; border: 1px solid #E5E7EB; }
            .meta-section .meta-column h3 { margin: 0 0 4px 0; font-size: 11px; color: #6B7280; text-transform: uppercase; }
            .meta-section .meta-column p { margin: 0; font-size: 15px; font-weight: bold; color: #111827; }
            .section-title { font-size: 16px; font-weight: bold; color: #7A0000; border-bottom: 2px solid #7A0000; padding-bottom: 4px; margin-top: 20px; margin-bottom: 10px; text-transform: uppercase; }
            .info-grid { width: 100%; border-collapse: collapse; margin-bottom: 20px; background: #FFF; border-radius: 6px; overflow: hidden; border: 1px solid #E5E7EB; }
            .info-grid th { background-color: #F3F4F6; color: #374151; font-weight: bold; text-align: left; padding: 10px; font-size: 13px; border-bottom: 1px solid #E5E7EB; }
            .info-grid td { padding: 10px; font-size: 13px; border-bottom: 1px solid #E5E7EB; color: #4B5563; }
            .instruction-box { background-color: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 8px; padding: 15px; margin-bottom: 20px; }
            .instruction-item { display: flex; margin-bottom: 12px; align-items: flex-start; }
            .instruction-number { background-color: #1E3A8A; color: white; border-radius: 50%; width: 22px; height: 22px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; margin-right: 12px; flex-shrink: 0; margin-top: 2px; }
            .instruction-text h4 { margin: 0; font-size: 13px; color: #111827; font-weight: 700; }
            .instruction-text p { margin: 2px 0 0 0; font-size: 12px; color: #4B5563; }
            .fragile-alert-box { background-color: #FEF2F2; border-left: 4px solid #EF4444; border-radius: 4px; padding: 12px; margin-bottom: 15px; }
            .fragile-alert-box h4 { margin: 0; color: #991B1B; font-size: 13px; }
            .fragile-alert-box p { margin: 2px 0 0 0; color: #B91C1C; font-size: 12px; }
            .qr-center-box { text-align: center; margin: 20px 0; padding: 12px; background: #FFF; border-radius: 8px; border: 1px solid #E5E7EB; }
            .qr-center-box img { width: 140px; height: 140px; border: 1px solid #E5E7EB; padding: 8px; border-radius: 6px; }
            .qr-center-box h2 { margin: 6px 0 0 0; font-size: 14px; color: #1E3A8A; letter-spacing: 1px; }
          </style>
        </head>
        <body>
          <div class="header-banner">
            <h1>SRI LANKA TRANSPORT BOARD</h1>
            <p>Official Parcel Logistics & Packing Instructions manifest</p>
          </div>

          <div class="meta-section">
            <div class="meta-column">
              <h3>Parcel ID / පාර්සල් අංකය</h3>
              <p style="color: #1E3A8A;">${savedParcelData._id}</p>
            </div>
            <div class="meta-column" style="text-align: right;">
              <h3>Dispatch Date / දිනය</h3>
              <p>${dateText}</p>
            </div>
          </div>

          <div class="section-title">Manifest Details / විස්තර සාරාංශය</div>
          <table class="info-grid">
            <thead>
              <tr><th>Parameter</th><th style="text-align: right;">Registered Details</th></tr>
            </thead>
            <tbody>
              <tr><td>Sender Name / යවන්නා</td><td style="text-align: right; font-weight: 500;">${senderName} (${senderPhone})</td></tr>
              <tr><td>Receiver Name / ලබන්නා</td><td style="text-align: right; font-weight: 500;">${receiverName} (${receiverPhone})</td></tr>
              <tr><td>Route Corridor / ගමන් මාර්ගය</td><td style="text-align: right;">${routes.find(r => r._id === selectedRouteId)?.routeName || "Colombo - Matara"}</td></tr>
              <tr><td>Assigned Bus / බස් රථය</td><td style="text-align: right; font-weight: bold; color: #7A0000;">${selectedBusObject?.busNumber || "SLTB 001"}</td></tr>
              <tr><td>Parcel Category / කාණ්ඩය</td><td style="text-align: right; font-weight: bold;">${selectedCategory}</td></tr>
              <tr style="background-color: #EFF6FF; font-weight: bold; color: #1E4ED8;"><td>Total Paid / ගෙවූ මුදල</td><td style="text-align: right;">${fareDetails.totalFare}</td></tr>
            </tbody>
          </table>

          ${selectedCategory === 'Fragile' ? `
            <div class="fragile-alert-box">
              <h4>🚨 FRAGILE CARGO HANDLING DETECTED / බිඳෙනසුලු ද්‍රව්‍යයකි</h4>
              <p><b>සිංහල:</b> මෙම පාර්සලය බිඳෙනසුලු ගණයට අයත් බැවින් ප්‍රවාහනයේදී සිදුවන ගැස්සීම් වලින් ආරක්ෂා වීමට බබල් රැප් (Bubble Wrap) හෝ පත්තර කොළ යොදා ඇතුළත හොඳින් ආරක්ෂා කර අසුරන්න. පෙට්ටිය පිටතින් 'FRAGILE' ලෙස පැහැදිලිව සලකුණු කරන්න.</p>
            </div>
          ` : ''}

          <div class="section-title">Packing Instructions / පාර්සලය සකස් කිරීමේ උපදෙස්</div>
          <div class="instruction-box">
            <div class="instruction-item">
              <div class="instruction-number">1</div>
              <div class="instruction-text">
                <h4>How to Pack the Parcel / පාර්සලය ඇසිරීම</h4>
                <p><b>සිංහල:</b> .පාර්සලයේ බරට ඔරොත්තු දෙන ශක්තිමත් කාඩ්බෝඩ් පෙට්ටියක් පාවිච්චි කරන්න. හිස්තැන් පත්තර කොළ වලින් පුරවා ටේප් යොදා හොඳින් සීල් කරන්න.</p>
              </div>
            </div>
            <div class="instruction-item">
              <div class="instruction-number">2</div>
              <div class="instruction-text">
                <h4>Affix QR Code Label / QR කේතය ඇලවීම</h4>
                <p><b>සිංහල:</b> .පහත දැක්වෙන QR කේතය පාර්සලයේ මතුපිට හොඳින් අලවන්න. කොන්දොස්තර මහතා මෙම QR කේතය ස්කෑන් කර පාර්සලය බාරගනු ලැබේ.</p>
              </div>
            </div>
          </div>

          <div class="qr-center-box">
            <img src="${savedParcelData.qrCode}" alt="Logistics Verification QR" />
            <h2>PARCEL ID: ${savedParcelData._id}</h2>
          </div>
        </body>
      </html>
    `;

    try {
      const { uri } = await Print.printToFileAsync({ html: htmlInvoiceContent });
      if (Platform.OS === 'ios') {
        await Sharing.shareAsync(uri);
      } else {
        await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Download SLTB Packing Details Receipt' });
      }
    } catch {
      Alert.alert("PDF Generation Error", "Could not compile layout document.");
    }
  };

  // 🎯 FIXED: resetFormFields වලදී දින විස්තර අද දිනටම රීසෙට් වන පරිදි සකසා ඇත
  const resetFormFields = () => {
    setReceiverName(''); setReceiverPhone('');setReceiverEmail(''); setWeightKg('1'); setLengthCm(''); setWidthCm(''); setHeightCm('');
    setSelectedRouteId(''); setSelectedBusId(''); setSelectedBusObject(null); 
    setDateText(initialDateText); setSelectedFormattedDate(todayString);
    setPickupLocation(''); setDeliveryLocation(''); setCardNumber(''); setCardName(''); setExpiryDate(''); setCvv(''); setIsAgreed(false);
    setSavedParcelData(null); setFareDetails(null); setCompletedPaymentData(null); setNotes('');
  };

  if (isLoading) {
    return (
      <View style={styles.loadingCenter}>
        <ActivityIndicator size="large" color="#7A0000" />
        <Text style={styles.loadingText}>Loading SLTB parameters...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#7A0000" barStyle="light-content" />
      <View style={styles.header}>
        {currentStep < 3 && (
          <TouchableOpacity activeOpacity={0.7} style={{ marginRight: 12 }} onPress={() => currentStep > 1 && setCurrentStep(currentStep - 1)}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        )}
        <Text style={styles.headerTitle}>{currentStep === 1 ? "Send Parcel" : currentStep === 2 ? "Payment" : "Booking Status"}</Text>
      </View>

      {/* Steps Tracker */}
      <View style={styles.stepContainer}>
        <View style={[styles.stepCircle, currentStep >= 1 ? styles.stepCircleActive : styles.stepCircleInactive]}>{currentStep > 1 ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : <Text style={styles.stepCircleText}>1</Text>}</View>
        <Text style={[styles.stepLabel, currentStep === 1 ? styles.stepLabelActive : styles.stepLabelInactive]}>Parcel Details</Text>
        <View style={[styles.stepLine, currentStep >= 2 ? styles.stepLineActive : styles.stepLineInactive]} />
        <View style={[styles.stepCircle, currentStep >= 2 ? styles.stepCircleActive : styles.stepCircleInactive]}>{currentStep > 2 ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : <Text style={[styles.stepCircleText, currentStep < 2 && { color: '#A1A1AA' }]}>2</Text>}</View>
        <Text style={[styles.stepLabel, currentStep === 2 ? styles.stepLabelActive : styles.stepLabelInactive]}>Payment</Text>
        <View style={[styles.stepLine, currentStep >= 3 ? styles.stepLineActive : styles.stepLineInactive]} />
        <View style={[styles.stepCircle, currentStep === 3 ? styles.stepCircleActive : styles.stepCircleInactive]}><Text style={[styles.stepCircleText, currentStep < 3 && { color: '#A1A1AA' }]}>3</Text></View>
        <Text style={[styles.stepLabel, currentStep === 3 ? styles.stepLabelActive : styles.stepLabelInactive]}>Confirmation</Text>
      </View>

      {currentStep === 1 ? (
        <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionHeading}>Sender Details</Text>
          <Text style={styles.inputLabel}>Sender Name</Text>
          <TextInput style={styles.textInput} placeholder="Enter sender name" placeholderTextColor="#A1A1AA" value={senderName} onChangeText={setSenderName} />
          <Text style={styles.inputLabel}>Phone Number</Text>
          <TextInput style={styles.textInput} placeholder="Ex+94 71 XX XX XXX" placeholderTextColor="#A1A1AA" keyboardType="phone-pad" value={senderPhone} onChangeText={setSenderPhone} />

          <Text style={styles.sectionHeading}>Receiver Info</Text>
          <Text style={styles.inputLabel}>Receiver Name</Text>
          <TextInput style={styles.textInput} placeholder="Enter receiver name" placeholderTextColor="#A1A1AA" value={receiverName} onChangeText={setReceiverName} />
          <Text style={styles.inputLabel}>Phone Number</Text>
          <TextInput style={styles.textInput} placeholder="Ex+94 71 XX XX XXX" placeholderTextColor="#A1A1AA" keyboardType="phone-pad" value={receiverPhone} onChangeText={setReceiverPhone} />
          <Text style={styles.inputLabel}>Receiver Email</Text>
          <TextInput style={styles.textInput} placeholder="Enter receiver email" placeholderTextColor="#A1A1AA" keyboardType="email-address" value={receiverEmail} onChangeText={setReceiverEmail} />
          
          <Text style={styles.sectionHeading}>Route Info</Text>
          <Text style={styles.inputLabel}>Select Route Corridor</Text>
          <Dropdown style={styles.dropdownElement} placeholderStyle={styles.dropdownPlaceholder} selectedTextStyle={styles.dropdownSelectedText} data={routes.map(r => ({ label: r.routeName, value: r._id }))} labelField="label" valueField="value" placeholder="Select available route" value={selectedRouteId} onChange={(item) => handleRouteSelection(item.value)} />
          <Text style={styles.inputLabel}>Pickup Location</Text><TextInput style={[styles.textInput, styles.disabledInput]} value={pickupLocation} editable={false} />
          <Text style={styles.inputLabel}>Delivery Location</Text><TextInput style={[styles.textInput, styles.disabledInput]} value={deliveryLocation} editable={false} />

          <Text style={styles.inputLabel}>Date</Text>
          <TouchableOpacity style={styles.dateSelectorContainer} activeOpacity={0.7} onPress={() => setShowCalendarModal(true)}>
            <Text style={[styles.dateTextDisplay, dateText === 'dd/mm/yyyy' ? { color: '#A1A1AA' } : { color: '#1F2937' }]}>{dateText}</Text><Ionicons name="calendar-outline" size={20} color="#71717A" />
          </TouchableOpacity>

          <Modal visible={showCalendarModal} animationType="fade" transparent={true} onRequestClose={() => setShowCalendarModal(false)}>
            <View style={styles.modalOverlay}><View style={styles.calendarCard}><View style={styles.calendarHeaderRow}><Text style={styles.calendarModalTitle}>Select Dispatch Date</Text><TouchableOpacity onPress={() => setShowCalendarModal(false)}><Ionicons name="close-circle" size={22} color="#7A0000" /></TouchableOpacity></View><Calendar minDate={todayString} onDayPress={handleDaySelect} markedDates={{ [selectedFormattedDate]: { selected: true } }} theme={{ backgroundColor: '#FFFFFF', calendarBackground: '#FFFFFF', selectedDayBackgroundColor: '#F59E0B', selectedDayTextColor: '#111111', todayTextColor: '#7A0000', arrowColor: '#7A0000' }} /></View></View>
          </Modal>

          <Text style={styles.inputLabel}>Time</Text>
          {filteredBuses.length === 0 ? ( <View style={styles.emptyTimeContainer}><Text style={styles.emptyTimeText}>{selectedRouteId ? "No active dispatches for this route Corridor." : "Choose a route corridor first."}</Text></View> ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.timeTableWrapper}>
              {filteredBuses.map((bus) => {
                const isSelected = selectedBusId === bus.value;
                return (
                  <TouchableOpacity key={bus.value} activeOpacity={0.8} style={[styles.timeButton, isSelected ? styles.timeButtonSelected : styles.timeButtonUnselected]} onPress={() => setSelectedBusId(bus.value)}>
                    <Ionicons name="time-outline" size={14} color={isSelected ? '#111111' : '#7A0000'} style={{ marginRight: 4 }} /><Text style={[styles.timeButtonText, isSelected ? styles.timeTextSelected : styles.timeTextUnselected]}>{bus.time}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}

          <Text style={styles.sectionHeading}>Parcel Info</Text>
          <View style={styles.categoryTabContainer}>
            {['Documents', 'Fragile', 'Other'].map((cat) => {
              const isCatSelected = selectedCategory === cat;
              return ( <TouchableOpacity key={cat} style={[styles.tabButton, isCatSelected ? styles.tabButtonActive : styles.tabButtonInactive]} onPress={() => setSelectedCategory(cat)}><Text style={[styles.tabButtonText, isCatSelected ? styles.tabTextActive : styles.tabTextInactive]}>{cat}</Text></TouchableOpacity> );
            })}
          </View>

          <View style={styles.capacityCard}>
            <View style={styles.capacityHeaderRow}><Text style={styles.capacityTitle}>Remaining bus capacity:</Text><Text style={styles.capacityWeightText}>{capacity.remaining.toFixed(1)}kg</Text></View>
            <View style={styles.progressBarBackground}><View style={[styles.progressBarFill, { width: `${capacity.percentage}%` }]} /></View>
          </View>

          <Text style={styles.inputLabel}>Weight(kg)</Text><TextInput style={styles.textInput} placeholder="1" placeholderTextColor="#A1A1AA" keyboardType="numeric" value={weightKg} onChangeText={setWeightKg} />
          <Text style={styles.inputLabel}>Size(L x W x H cm)</Text>
          <View style={styles.dimensionsRow}>
            <View style={styles.dimensionBox}><TextInput style={styles.textInput} placeholder="L" placeholderTextColor="#A1A1AA" keyboardType="numeric" value={lengthCm} onChangeText={setLengthCm} /></View>
            <View style={styles.dimensionBox}><TextInput style={styles.textInput} placeholder="W" placeholderTextColor="#A1A1AA" keyboardType="numeric" value={widthCm} onChangeText={setWidthCm} /></View>
            <View style={styles.dimensionBox}><TextInput style={styles.textInput} placeholder="H" placeholderTextColor="#A1A1AA" keyboardType="numeric" value={heightCm} onChangeText={setHeightCm} /></View>
          </View>
          <TouchableOpacity style={styles.actionButtonElement} activeOpacity={0.8} onPress={handleNextStep}><Text style={styles.actionButtonText}>Next →</Text></TouchableOpacity>
        </ScrollView>
      ) : currentStep === 2 ? (
        <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
          <View style={styles.fareEstimationCard}>
            <Text style={styles.totalAmountLabel}>Total Amount</Text>
            <Text style={styles.totalAmountValue}>{fareDetails?.totalFare}</Text>
            <View style={styles.fareDivider} />
            <View style={styles.fareRow}><Text style={styles.fareLabel}>Base fare</Text><Text style={styles.farePrice}>{fareDetails?.distanceCharge}</Text></View>
            <View style={styles.fareRow}><Text style={styles.fareLabel}>Handling</Text><Text style={styles.farePrice}>{fareDetails?.weightCharge}</Text></View>
            <View style={styles.fareRow}><Text style={styles.fareLabel}>Service Fee</Text><Text style={styles.farePrice}>Rs. 20.00</Text></View>
          </View>

          <Text style={styles.paymentSelectionTitle}>Select Payment Method</Text>
          <TouchableOpacity style={[styles.paymentMethodSelector, paymentMethod === 'Online' && styles.paymentMethodSelectorActive]} activeOpacity={0.8} onPress={() => setPaymentMethod('Online')}>
            <View style={styles.paymentMethodLeftRow}><View style={styles.iconBackgroundCard}><Ionicons name="card" size={20} color="#3B82F6" /></View><View style={{ marginLeft: 12 }}><Text style={styles.payOptionTitle}>Online Payment</Text><Text style={styles.payOptionSubtitle}>Pay with credit/debit card</Text></View></View>
            <Ionicons name={paymentMethod === 'Online' ? "radio-button-on" : "radio-button-off"} size={22} color={paymentMethod === 'Online' ? "#7A0000" : "#A1A1AA"} />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.paymentMethodSelector, paymentMethod === 'Cash' && styles.paymentMethodSelectorActive]} activeOpacity={0.8} onPress={() => setPaymentMethod('Cash')}>
            <View style={styles.paymentMethodLeftRow}><View style={styles.iconBackgroundCash}><Ionicons name="cash" size={20} color="#10B981" /></View><View style={{ marginLeft: 12 }}><Text style={styles.payOptionTitle}>Cash Payment</Text><Text style={styles.payOptionSubtitle}>Pay on delivery</Text></View></View>
            <Ionicons name={paymentMethod === 'Cash' ? "radio-button-on" : "radio-button-off"} size={22} color={paymentMethod === 'Cash' ? "#7A0000" : "#A1A1AA"} />
          </TouchableOpacity>

          {paymentMethod === 'Cash' ? (
            <View style={styles.handoverWarningContainer}><Text style={styles.handoverTitle}>Payment required before handover</Text><Text style={styles.handoverSubtitle}>Payment must be completed before parcel handover at designated counters.</Text></View>
          ) : (
            <View style={styles.cardFieldsWrapper}>
              <Text style={styles.paymentSelectionTitle}>Card Details</Text>
              <Text style={styles.inputLabel}>Card Number</Text><TextInput style={styles.textInput} placeholder="Ex:0000 0000 0000 0000" placeholderTextColor="#A1A1AA" keyboardType="numeric" value={cardNumber} onChangeText={setCardNumber} />
              <Text style={styles.inputLabel}>Cardholder Name</Text><TextInput style={styles.textInput} placeholder="Name on card" placeholderTextColor="#A1A1AA" value={cardName} onChangeText={setCardName} />
              <View style={styles.dimensionsRow}>
                <View style={styles.dimensionBox}><Text style={styles.inputLabel}>Expiry Date</Text><TextInput style={styles.textInput} placeholder="MM/YY" placeholderTextColor="#A1A1AA" value={expiryDate} onChangeText={setExpiryDate} /></View>
                <View style={styles.dimensionBox}><Text style={styles.inputLabel}>CVV</Text><TextInput style={styles.textInput} placeholder="123" placeholderTextColor="#A1A1AA" keyboardType="numeric" secureTextEntry maxLength={3} value={cvv} onChangeText={setCvv} /></View>
              </View>
            </View>
          )}

          <View style={styles.securityMetricsContainer}>
            <Text style={styles.securityTitleHeader}>Payment Security</Text>
            <View style={styles.securityRowMetric}><Ionicons name="shield-checkmark-outline" size={20} color="#7A0000" style={{ marginRight: 10 }} /><View style={{ flex: 1 }}><Text style={styles.metricBoldText}>Secure Payment</Text><Text style={styles.metricSubText}>All transactions are securely encrypted.</Text></View></View>
            <View style={styles.securityRowMetric}><Ionicons name="cash-outline" size={20} color="#7A0000" style={{ marginRight: 10 }} /><View style={{ flex: 1 }}><Text style={styles.metricBoldText}>Cash on Delivery Available</Text><Text style={styles.metricSubText}>Pay directly at counters if preferred.</Text></View></View>
          </View>

          <TouchableOpacity style={styles.checkboxWrapperRow} activeOpacity={0.8} onPress={() => setIsAgreed(!isAgreed)}>
            <Ionicons name={isAgreed ? "checkbox" : "square-outline"} size={22} color={isAgreed ? "#7A0000" : "#6B7280"} />
            <Text style={styles.checkboxLabelMarkup}>I agree to the <Text style={styles.linkUnderlineText}>terms and conditions</Text> and <Text style={styles.linkUnderlineText}>privacy policy</Text></Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButtonElement} activeOpacity={0.8} onPress={handlePaymentExecution} disabled={isSubmitting}>
            {isSubmitting ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.actionButtonText}>Confirm & Continue</Text>}
          </TouchableOpacity>
        </ScrollView>
      ) : (
        <ImageBackground 
          source={require('../../assets/images/Gemini_Generated_Image_m5launm5launm5la 1.jpg')} 
          style={styles.backgroundImageWrapper}
          resizeMode="cover"
        >
          <ScrollView contentContainerStyle={[styles.scrollContainer, { paddingTop: 10 }]} showsVerticalScrollIndicator={false}>
            <View style={styles.confirmationStatusCard}>
              <View style={styles.successBadgeCircle}><Ionicons name="checkmark" size={28} color="#FFFFFF" /></View>
              <Text style={styles.bookingConfirmedTitle}>Booking Confirmed!</Text>
              <Text style={styles.bookingConfirmedSubtitle}>Your parcel booking has been successfully confirmed</Text>
              <Text style={styles.parcelIdMetaLabel}>Your Parcel ID</Text>
              <View style={styles.parcelIdCopyBadgeRow}><Text style={styles.liveParcelIdValue}>{savedParcelData?._id || "TR123456"}</Text><TouchableOpacity style={{ marginLeft: 8 }}><Ionicons name="copy-outline" size={18} color="#6B7280" /></TouchableOpacity></View>
              <View style={styles.qrContainerWrapper}>{savedParcelData?.qrCode && <Image source={{ uri: savedParcelData.qrCode }} style={styles.liveQrImageStyle} />}</View>
              <View style={styles.dualActionRowSection}>
                <TouchableOpacity style={styles.trackParcelButtonPrimary} onPress={handleTrackParcelRedirect}>
                  <Text style={styles.trackButtonText}>Track Parcel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.shareParcelButtonSecondary} onPress={handleShareQrImageManifest}>
                  <Text style={styles.shareButtonText}>Share</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.instructionsContainerBay}>
              <Text style={styles.instructionCardHeaderTitle}>What to do next</Text>
              <View style={styles.instructionRowNode}><View style={styles.instructionIconWrapper}><Ionicons name="bus-outline" size={16} color="#FFFFFF" /></View><View style={{ flex: 1 }}><Text style={styles.instructionBoldHeading}>Show QR at SLTB Conductor</Text><Text style={styles.instructionBodyPara}>Present this QR code when handing over your parcel</Text></View></View>
              <View style={styles.instructionRowNode}><View style={styles.instructionIconWrapper}><Ionicons name="lock-closed-outline" size={14} color="#FFFFFF" /></View><View style={{ flex: 1 }}><Text style={styles.instructionBoldHeading}>Keep Parcel ID Safe</Text><Text style={styles.instructionBodyPara}>You&apos;ll need this to track your parcel trajectory</Text></View></View>
              <View style={styles.instructionRowNode}><View style={styles.instructionIconWrapper}><Ionicons name="location-outline" size={14} color="#FFFFFF" /></View><View style={{ flex: 1 }}><Text style={styles.instructionBoldHeading}>Delivery starts after handed over</Text><Text style={styles.instructionBodyPara}>Delivery begins once your parcel is handed over</Text></View></View>
            </View>

            <View style={styles.summaryDataGridCard}>
              <Text style={styles.summaryCardHeaderTitle}>Booking Summary</Text>
              <View style={styles.summaryGridDataRow}><Text style={styles.summaryGridLabel}>Bus Number:</Text><Text style={styles.summaryGridValue}>{selectedBusObject?.busNumber || "SLTB 001"}</Text></View>
              <View style={styles.summaryGridDataRow}><Text style={styles.summaryGridLabel}>Bus Contact:</Text><Text style={styles.summaryGridValue}>074 12 98 566</Text></View>
              <View style={styles.summaryGridDataRow}><Text style={styles.summaryGridLabel}>Route:</Text><Text style={styles.summaryGridValue}>{routes.find(r => r._id === selectedRouteId)?.routeName || "Colombo → Matara"}</Text></View>
              <View style={styles.summaryGridDataRow}><Text style={styles.summaryGridLabel}>Total Paid:</Text><Text style={[styles.summaryGridValue, { color: '#1D4ED8', fontWeight: '700' }]}>{fareDetails?.totalFare}</Text></View>
              <View style={styles.summaryGridDataRow}><Text style={styles.summaryGridLabel}>Payment Method:</Text><Text style={styles.summaryGridValue}>{completedPaymentData?.paymentMethod === 'Card' ? 'Card Payment' : 'Cash Payment'}</Text></View>
            </View>
            
            <TouchableOpacity style={styles.downloadPdfButtonAction} onPress={createAndDownloadInvoicePDF}>
              <Text style={styles.downloadPdfButtonText}>Download Packing Details(PDF)</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.backHomeGoldButtonAction} onPress={handleBackToDashboard}>
              <Text style={styles.backHomeGoldButtonText}>Back to Home</Text>
            </TouchableOpacity>
          </ScrollView>
        </ImageBackground>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF9F6' },
  // 🎯 FIXED FOR HIRUNI: කැමරා නොච් එකට හසුනොවී Title එක සහ Back ඇරෝ එක පිරිසිදුව පෙනීමට padding එක ආරක්ෂිතව වැඩි කරන ලදී!
  header: { 
    backgroundColor: '#7A0000', 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ? StatusBar.currentHeight + 16 : 40) : 48, 
    paddingBottom: 18, 
    paddingHorizontal: 20 
  },
  headerTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  scrollContainer: { paddingHorizontal: 16, paddingBottom: 40 },
  
  sectionHeading: { fontSize: 20, fontWeight: '700', color: '#111111', marginTop: 22, marginBottom: 6 }, 
  bookingConfirmedTitle: { fontSize: 20, fontWeight: '800', color: '#7A0000', textAlign: 'center' },
  instructionCardHeaderTitle: { fontSize: 20, fontWeight: '800', color: '#1E3A8A', marginBottom: 12 },
  summaryCardHeaderTitle: { fontSize: 20, fontWeight: '800', color: '#7A0000', marginBottom: 12 },
  paymentSelectionTitle: { fontSize: 20, fontWeight: '700', color: '#1F2937', marginTop: 22, marginBottom: 12 },

  inputLabel: { fontSize: 14, fontWeight: '500', color: '#4B5563', marginBottom: 6, marginTop: 12 },
  textInput: { backgroundColor: '#FFFFFF', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: '#1F2937', borderWidth: 1, borderColor: '#E5E7EB' },
  dropdownElement: { height: 48, backgroundColor: '#FFFFFF', borderRadius: 8, paddingHorizontal: 14, borderWidth: 1, borderColor: '#E5E7EB' },
  dropdownPlaceholder: { fontSize: 14, color: '#A1A1AA' },
  dropdownSelectedText: { fontSize: 14, color: '#1F2937' },
  disabledInput: { backgroundColor: '#F3F4F6', color: '#6B7280' },
  dateSelectorContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 8, paddingHorizontal: 14, borderWidth: 1, borderColor: '#E5E7EB', height: 48 },
  dateTextDisplay: { fontSize: 14 },
  timeButtonText: { fontSize: 14, fontWeight: '600' },
  tabButtonText: { fontSize: 14, fontWeight: '600' },
  capacityTitle: { fontSize: 14, fontWeight: '500', color: '#4B5563' },
  capacityWeightText: { fontSize: 14, fontWeight: '700', color: '#7A0000' },
  totalAmountLabel: { fontSize: 14, color: '#6B7280', fontWeight: '500', textAlign: 'center' },
  totalAmountValue: { fontSize: 32, color: '#030712', fontWeight: '800', textAlign: 'center', marginTop: 4, letterSpacing: -0.5 },
  fareLabel: { fontSize: 14, color: '#4B5563', fontWeight: '500' },
  farePrice: { fontSize: 14, color: '#1F2937', fontWeight: '600' },
  loadingCenter: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FAF9F6' },
  loadingText: { marginTop: 12, fontSize: 15, color: '#7A0000', fontWeight: '600' },
  stepContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FFFFFF', padding: 14, marginHorizontal: 16, borderRadius: 16, marginTop: 10, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  timeTextSelected: { color: '#111111' },
  timeTextUnselected: { color: '#7A0000' },
  actionButtonElement: { backgroundColor: '#7A0000', borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 24, marginBottom: 12 },
  actionButtonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  fareEstimationCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 18, borderWidth: 1, borderColor: '#E5E7EB', marginTop: 10 },
  fareDivider: { height: 1, backgroundColor: '#E5E7EB', marginVertical: 16 },
  fareRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  backgroundImageWrapper: { flex: 1, width: '100%', height: '100%' },
  bookingConfirmedSubtitle: { fontSize: 14, color: '#4B5563', marginTop: 8, textAlign: 'center' },
  parcelIdMetaLabel: { fontSize: 12, color: '#6B7280', marginTop: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  liveParcelIdValue: { fontSize: 18, fontWeight: '700', color: '#1F2937' },
  trackButtonText: { color: '#FFFFFF', fontWeight: '700' },
  shareButtonText: { color: '#7A0000', fontWeight: '700' },
  instructionBoldHeading: { fontSize: 14, fontWeight: '700', color: '#111827' },
  instructionBodyPara: { fontSize: 13, color: '#4B5563', marginTop: 2, lineHeight: 18 },
  summaryGridLabel: { fontSize: 14, color: '#4B5563', fontWeight: '500' },
  summaryGridValue: { fontSize: 14, color: '#111827', fontWeight: '700' },
  downloadPdfButtonAction: { backgroundColor: '#7A0000', borderRadius: 20, paddingVertical: 14, alignItems: 'center', marginTop: 18, height: 46, justifyContent: 'center' },
  backHomeGoldButtonAction: { backgroundColor: '#FBC02D', borderRadius: 20, paddingVertical: 14, alignItems: 'center', marginTop: 10, height: 46, justifyContent: 'center', marginBottom: 20 },

  handoverWarningContainer: { backgroundColor: '#FFFBEB', borderColor: '#FEF3C7', borderWidth: 1, borderRadius: 8, padding: 14, marginVertical: 12, borderLeftWidth: 4, borderLeftColor: '#F59E0B' },
  handoverTitle: { fontSize: 14, fontWeight: '700', color: '#92400E' },
  handoverSubtitle: { fontSize: 12, color: '#B45309', marginTop: 4, lineHeight: 16 },
  metricBoldText: { fontSize: 14, fontWeight: '600', color: '#1F2937' },
  metricSubText: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  checkboxLabelMarkup: { fontSize: 13, color: '#4B5563', marginLeft: 10, flex: 1, lineHeight: 18 },
  securityMetricsContainer: { backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB', padding: 16, marginTop: 18 },
  securityTitleHeader: { fontSize: 14, fontWeight: '700', color: '#374151', marginBottom: 12 },
  securityRowMetric: { flexDirection: 'row', alignItems: 'center', marginVertical: 8 },
  checkboxWrapperRow: { flexDirection: 'row', alignItems: 'center', marginTop: 18, paddingHorizontal: 4 },
  linkUnderlineText: { color: '#7A0000', fontWeight: '600' },
  paymentMethodSelector: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FFFFFF', padding: 14, borderRadius: 12, borderWidth: 1.5, borderColor: '#E5E7EB', marginVertical: 6 },
  paymentMethodSelectorActive: { borderColor: '#7A0000', backgroundColor: '#FAF9F6' },
  paymentMethodLeftRow: { flexDirection: 'row', alignItems: 'center' },
  iconBackgroundCard: { backgroundColor: '#EFF6FF', width: 38, height: 38, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  iconBackgroundCash: { backgroundColor: '#ECFDF5', width: 38, height: 38, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  payOptionTitle: { fontSize: 14, fontWeight: '700', color: '#1F2937' },
  payOptionSubtitle: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  cardFieldsWrapper: { marginTop: 10 },
  confirmationStatusCard: { backgroundColor: 'rgba(255, 255, 255, 0.95)', borderRadius: 20, padding: 22, alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB', marginTop: 18 },
  successBadgeCircle: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#22C55E', justifyContent: 'center', alignItems: 'center', marginBottom: 14 },
  parcelIdCopyBadgeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  qrContainerWrapper: { backgroundColor: '#FFFFFF', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB', marginVertical: 16 },
  liveQrImageStyle: { width: 140, height: 140, resizeMode: 'contain' },
  dualActionRowSection: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 6 },
  trackParcelButtonPrimary: { flex: 1, backgroundColor: '#7A0000', borderRadius: 20, paddingVertical: 12, alignItems: 'center', marginRight: 6, height: 44, justifyContent: 'center' },
  shareParcelButtonSecondary: { flex: 1, backgroundColor: '#FFFFFF', borderRadius: 20, borderWidth: 1, borderColor: '#7A0000', paddingVertical: 12, alignItems: 'center', marginLeft: 6, height: 44, justifyContent: 'center' },
  instructionsContainerBay: { backgroundColor: 'rgba(255, 255, 255, 0.95)', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#E5E7EB', marginTop: 14 },
  instructionRowNode: { flexDirection: 'row', alignItems: 'flex-start', marginVertical: 8 },
  instructionIconWrapper: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#1E3A8A', justifyContent: 'center', alignItems: 'center', marginRight: 12, marginTop: 2 },
  summaryDataGridCard: { backgroundColor: 'rgba(255, 255, 255, 0.95)', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#E5E7EB', marginTop: 14 },
  summaryGridDataRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 0.5, borderBottomColor: '#F3F4F6' },

  stepCircle: { width: 24, height: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 4 },
  stepCircleActive: { backgroundColor: '#7A0000' },
  stepCircleInactive: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#D1D5DB' },
  stepCircleText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  stepLabel: { fontSize: 12, fontWeight: '600', marginRight: 6 },
  stepLabelActive: { color: '#7A0000' },
  stepLabelInactive: { color: '#9CA3AF' },
  stepLine: { height: 1.5, width: 20, marginRight: 6 },
  stepLineActive: { backgroundColor: '#7A0000' },
  stepLineInactive: { backgroundColor: '#E5E7EB' },

  timeTableWrapper: { flexDirection: 'row', marginTop: 6 },
  timeButton: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8, marginRight: 6, borderWidth: 1, height: 42 },
  timeButtonSelected: { backgroundColor: '#F59E0B', borderColor: '#D97706' },
  timeButtonUnselected: { backgroundColor: '#FFFFFF', borderColor: '#E5E7EB' },
  emptyTimeContainer: { backgroundColor: '#F3F4F6', borderRadius: 8, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB', borderStyle: 'dashed', marginTop: 6 },
  emptyTimeText: { color: '#9CA3AF', fontSize: 13 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.4)', justifyContent: 'center', alignItems: 'center' },
  calendarCard: { backgroundColor: '#FFFFFF', borderRadius: 12, width: '90%', padding: 16 },
  calendarHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  calendarModalTitle: { fontSize: 14, fontWeight: '700', color: '#7A0000' },
  categoryTabContainer: { flexDirection: 'row', backgroundColor: '#E5E7EB', borderRadius: 8, padding: 4, marginTop: 6 },
  tabButton: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 6 },
  tabButtonActive: { backgroundColor: '#7A0000' },
  tabButtonInactive: { backgroundColor: 'transparent' },
  tabTextActive: { color: '#FFFFFF' },
  tabTextInactive: { color: '#4B5563' },
  capacityCard: { backgroundColor: '#FFFFFF', borderRadius: 8, padding: 14, borderWidth: 1, borderColor: '#E5E7EB', marginTop: 10 },
  capacityHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressBarBackground: { height: 8, backgroundColor: '#E5E7EB', borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: '#7A0000', borderRadius: 4 },
  dimensionsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  dimensionBox: { flex: 1, marginHorizontal: 3 },
  downloadPdfButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  backHomeGoldButtonText: { color: '#111827', fontSize: 14, fontWeight: '700' }
});
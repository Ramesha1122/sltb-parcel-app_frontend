// app/(counter)/_layout.tsx
// Core Navigation Layout Configuring Bottom Tabs for the Counter Workspace
// 🎯 FIXED FOR HIRUNI: Resolved TypeScript Type Incompatibility for Custom Tab Buttons

import { Tabs, useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { TouchableOpacity } from 'react-native';
import React from 'react';

export default function CounterLayout() {
  const router = useRouter();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#80000D',
        tabBarInactiveTintColor: '#666666',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#EBEBEB',
          height: 62,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      {/* 🏠 HOME TAB */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={22} color={color} />
          ),
        }}
      />

      {/* 📦 ALL PARCELS REGISTRY TAB (🎯 LINKED TO COLLECTED PARCELS) */}
      <Tabs.Screen
        name="parcels"
        options={{
          title: 'Parcels',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="dolly" size={22} color={color} />
          ),
          // 🔥 FIXED: Wont crash TypeScript. Safely destructures styles and accessibility nodes.
          tabBarButton: ({ children, style, accessibilityState }) => (
            <TouchableOpacity
              style={style}
              accessibilityState={accessibilityState}
              activeOpacity={0.7}
              onPress={() => router.push({ pathname: '/(counter)/unclaimed', params: { initialTab: 'COLLECTED' } })}
            >
              {children}
            </TouchableOpacity>
          ),
        }}
      />

      {/* 🔄 RETURN FREIGHT MANAGEMENT TAB (🎯 LINKED TO RETURN PARCELS) */}
      <Tabs.Screen
        name="return"
        options={{
          title: 'Returns',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="keyboard-return" size={22} color={color} />
          ),
          // 🔥 FIXED: Wont crash TypeScript. Safely destructures styles and accessibility nodes.
          tabBarButton: ({ children, style, accessibilityState }) => (
            <TouchableOpacity
              style={style}
              accessibilityState={accessibilityState}
              activeOpacity={0.7}
              onPress={() => router.push({ pathname: '/(counter)/unclaimed', params: { initialTab: 'RETURN' } })}
            >
              {children}
            </TouchableOpacity>
          ),
        }}
      />

      {/* 👤 ADMINISTRATIVE PROFILE TAB */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'person' : 'person-outline'} size={22} color={color} />
          ),
        }}
      />

      {/* 🛠️ HIDES INTENDED WORKSPACE SCREENS FROM BOTTOM NAV */}
      <Tabs.Screen name="deliver" options={{ href: null }} />
      <Tabs.Screen name="intake" options={{ href: null }} />
      <Tabs.Screen name="unclaimed" options={{ href: null }} />
      <Tabs.Screen name="assignBus" options={{ href: null }} />
    </Tabs>
  );
}
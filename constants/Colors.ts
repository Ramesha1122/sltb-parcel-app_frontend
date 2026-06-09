// constants/Colors.ts
// Central color registry for our SLTB Design System

export const Colors = {
  // Core Brand Colors
  primary: '#8B0000',       // Dark Red (SLTB Signature Theme)
  primaryLight: '#B22222',  // Lighter Red for active states
  secondary: '#1A3A6B',     // Dark Navy for alternate accents
  background: '#F5F5F5',    // Light Grey Screen Background
  white: '#FFFFFF',         // Pure White for Cards and Forms
  
  // Typography Hierarchy
  textPrimary: '#1A1A1A',   // Title text and main headers
  textSecondary: '#666666', // Body text and descriptions
  textLight: '#999999',     // Input placeholders

  // Form Field Lines
  border: '#E5E7EB',        // Grey outlines for text inputs
  error: '#DC2626',         // Bright Red for failed validation errors
  success: '#16A34A',       // Green for completed success events

  // Real-time Consignment Parcel Lifecycle Status Trackers
  status: {
    booked: '#6B7280',             // Grey: Form submitted
    collected: '#3B82F6',          // Blue: Received at counter depot
    in_transit: '#F59E0B',         // Orange: Safe on the bus driving
    arrived_at_counter: '#06B6D4', // Cyan: Arrived at destination station
    delivered: '#10B981',          // Emerald Green: Parcel collected by receiver
    unclaimed: '#EF4444',          // Red: Recipient didn't pick it up
    returned: '#9CA3AF',           // Silver: Sent back to sender origin
  }
};
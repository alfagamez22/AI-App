import React from 'react';
import { StyleSheet, View, Platform } from 'react-native';
import theme from '../theme';

export const GlassCard = ({ 
  children, 
  style, 
  glow = false, 
  glowColor = '#FFFFFF', 
  padding = theme.spacing.md,
  borderRadius = 0, // Force sharp corners for brutalism
  borderWidth = 2  // Thick brutalist borders
}) => {
  return (
    <View 
      style={[
        styles.outerContainer, 
        { 
          padding,
          borderRadius,
          borderWidth
        },
        glow && {
          shadowColor: glowColor,
          shadowOffset: { width: 4, height: 4 },
          shadowOpacity: 1,
          shadowRadius: 0,
          elevation: 6,
          borderColor: glowColor,
        },
        style
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    backgroundColor: '#000000',
    borderColor: '#FFFFFF',
    ...Platform.select({
      ios: {
        shadowColor: '#FFFFFF',
        shadowOffset: { width: 4, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 0,
      },
      android: {
        elevation: 2,
      }
    })
  }
});

export default GlassCard;

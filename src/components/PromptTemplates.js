import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Platform } from 'react-native';
import theme from '../theme';
import GlassCard from './GlassCard';

export const PromptTemplates = ({ onSelectPrompt, presets = [] }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>PROMPT PRESETS // INDEX</Text>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {presets.map((preset) => (
          <TouchableOpacity 
            key={preset.id} 
            activeOpacity={0.8}
            onPress={() => onSelectPrompt(preset)}
          >
            <GlassCard style={styles.card}>
              <View style={styles.header}>
                <Text style={styles.cardTitle}>{preset.title.toUpperCase()}</Text>
              </View>
              <Text style={styles.description} numberOfLines={3}>
                {preset.prompt.toUpperCase()}
              </Text>
              <View style={styles.tag}>
                <Text style={styles.tagText}>TEMP: {preset.temp || 0.7}</Text>
              </View>
            </GlassCard>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: '900',
    color: '#A3A3A3',
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    letterSpacing: 1.0,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: 4,
  },
  card: {
    width: 220,
    marginRight: theme.spacing.md,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: '950',
    color: '#FFFFFF',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  description: {
    fontSize: 10,
    color: '#A3A3A3',
    lineHeight: 14,
    height: 42,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    marginBottom: theme.spacing.sm,
  },
  tag: {
    alignSelf: 'flex-start',
    backgroundColor: '#000000',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  tagText: {
    fontSize: 8,
    fontWeight: '900',
    color: '#FFFFFF',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  }
});

export default PromptTemplates;

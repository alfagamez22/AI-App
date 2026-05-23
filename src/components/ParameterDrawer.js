import React from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Platform } from 'react-native';
import theme from '../theme';
import GlassCard from './GlassCard';

export const ParameterDrawer = ({
  params,
  setParams,
  isOpen = false,
  onToggle
}) => {
  if (!isOpen) return null;

  const updateParam = (key, val) => {
    setParams((prev) => ({
      ...prev,
      [key]: val
    }));
  };

  const handleReset = () => {
    setParams({
      temperature: 0.7,
      topP: 0.9,
      topK: 40,
      maxTokens: 768,
      systemPrompt: 'You are Vog, a warm and practical mobile AI chat companion. Reply like a normal helpful chat assistant. Keep answers simple, friendly, and easy to understand. Avoid technical engine details unless the user asks for them.',
      useMlock: true,
      nGpuLayers: 32,
      nCtx: 8192,
    });
  };

  const SliderItem = ({ label, value, min, max, step, desc, onChange }) => (
    <View style={styles.sliderBox}>
      <View style={styles.sliderHeader}>
        <Text style={styles.sliderLabel}>{label}</Text>
        <Text style={styles.sliderValue}>{value}</Text>
      </View>
      <Text style={styles.sliderDesc}>{desc}</Text>
      
      <View style={styles.sliderTrackBg}>
        <View 
          style={[
            styles.sliderTrackFill, 
            { width: `${((value - min) / (max - min)) * 100}%` }
          ]} 
        />
        <View style={styles.buttonsRow}>
          <TouchableOpacity 
            style={styles.adjustBtn} 
            onPress={() => onChange(Math.max(min, parseFloat((value - step).toFixed(2))))}
          >
            <Text style={styles.adjustBtnText}>-</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.adjustBtn} 
            onPress={() => onChange(Math.min(max, parseFloat((value + step).toFixed(2))))}
          >
            <Text style={styles.adjustBtnText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <GlassCard style={styles.drawerContainer} borderWidth={2}>
      <View style={styles.drawerHeader}>
        <Text style={styles.title}>Chat settings</Text>
        <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
          <Text style={styles.resetText}>Reset</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionLabel}>How Vog should reply</Text>
      <TextInput
        style={styles.systemInput}
        multiline
        numberOfLines={3}
        value={params.systemPrompt}
        onChangeText={(val) => updateParam('systemPrompt', val)}
        placeholder="Configure custom instructions..."
        placeholderTextColor="#737373"
      />

      <Text style={styles.sectionLabel}>Response style</Text>
      
      <SliderItem
        label="Temperature"
        value={params.temperature}
        min={0.1}
        max={1.5}
        step={0.05}
        desc={params.temperature < 0.4 ? 'More focused' : params.temperature > 0.95 ? 'More creative' : 'Balanced'}
        onChange={(val) => updateParam('temperature', val)}
      />

      <SliderItem
        label="Max Output Length"
        value={params.maxTokens}
        min={64}
        max={1024}
        step={64}
        desc="How long Vog can answer"
        onChange={(val) => updateParam('maxTokens', val)}
      />

      <View style={styles.row}>
        <View style={{ width: '48%' }}>
          <SliderItem
            label="Top-P"
            value={params.topP}
            min={0.1}
            max={1.0}
            step={0.05}
            desc="Keeps answers focused"
            onChange={(val) => updateParam('topP', val)}
          />
        </View>
        <View style={{ width: '48%' }}>
          <SliderItem
            label="Top-K"
            value={params.topK}
            min={5}
            max={100}
            step={5}
            desc="Limits word choices"
            onChange={(val) => updateParam('topK', val)}
          />
        </View>
      </View>

      <TouchableOpacity style={styles.closeBtn} onPress={onToggle}>
        <Text style={styles.closeBtnText}>Save</Text>
      </TouchableOpacity>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  drawerContainer: {
    borderTopWidth: 1,
    borderColor: '#ECECF1',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: '#FFFFFF',
    paddingBottom: Platform.OS === 'ios' ? 36 : theme.spacing.lg,
  },
  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  title: {
    fontSize: 14,
    fontWeight: '800',
    color: '#111827',
  },
  resetBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
  },
  resetText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#111827',
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#6B7280',
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  systemInput: {
    backgroundColor: '#F7F7F8',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    color: '#111827',
    padding: theme.spacing.md,
    fontSize: 12,
    minHeight: 64,
    textAlignVertical: 'top',
  },
  sliderBox: {
    marginVertical: theme.spacing.sm,
  },
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  sliderLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#111827',
  },
  sliderValue: {
    fontSize: 13,
    fontWeight: '800',
    color: '#111827',
  },
  sliderDesc: {
    fontSize: 9,
    color: '#8A8F98',
    marginTop: 2,
    marginBottom: 8,
  },
  sliderTrackBg: {
    height: 32,
    backgroundColor: '#F1F5F9',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
    position: 'relative',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sliderTrackFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: '#111827',
  },
  buttonsRow: {
    flexDirection: 'row',
    paddingRight: 6,
    zIndex: 2,
  },
  adjustBtn: {
    width: 26,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
  },
  adjustBtnText: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '900',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  closeBtn: {
    height: 48,
    backgroundColor: '#111827',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: theme.spacing.lg,
    ...Platform.select({
      ios: {
        shadowColor: '#111827',
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 0,
      },
      android: {
        elevation: 3,
      }
    })
  },
  closeBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  }
});

export default ParameterDrawer;

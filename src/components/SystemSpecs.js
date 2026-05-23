import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, Platform } from 'react-native';
import * as Device from 'expo-device';
import theme from '../theme';
import GlassCard from './GlassCard';

export const SystemSpecs = ({ isLoaded = false }) => {
  const [cpuUsage, setCpuUsage] = useState(12);
  const [deviceRAM, setDeviceRAM] = useState(8.0); // GB
  const [systemBaseUsage, setSystemBaseUsage] = useState(2.1); // GB used by OS + background apps
  const [deviceModel, setDeviceModel] = useState('DEVICE');
  const [cpuCores, setCpuCores] = useState(8);

  useEffect(() => {
    // 1. Determine Device RAM Cap
    let totalRAMBytes = Device.totalMemory;
    let totalRAMGB = 8.0;

    if (Platform.OS === 'web') {
      // Browser Navigator RAM API
      if (typeof navigator !== 'undefined' && navigator.deviceMemory) {
        totalRAMGB = navigator.deviceMemory;
      }
    } else if (totalRAMBytes) {
      totalRAMGB = parseFloat((totalRAMBytes / (1024 * 1024 * 1024)).toFixed(2));
    }
    setDeviceRAM(totalRAMGB);

    // 2. Determine CPU Cores count
    let logicalCores = 8;
    if (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) {
      logicalCores = navigator.hardwareConcurrency;
    }
    setCpuCores(logicalCores);

    // 3. Determine Device Model
    let model = 'LOCAL_HOST';
    if (Platform.OS === 'web') {
      model = 'WEB_SANDBOX';
    } else if (Device.modelName) {
      model = `${Device.brand?.toUpperCase()}_${Device.modelName?.toUpperCase().replace(/\s+/g, '_')}`;
    }
    setDeviceModel(model);

    // 4. Determine background System Base RAM usage (typically 30-45% of total RAM)
    const baseUsage = parseFloat((totalRAMGB * 0.38).toFixed(2));
    setSystemBaseUsage(baseUsage);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      // Fluctuate CPU usage based on whether LLM is mapped
      setCpuUsage((prev) => {
        const delta = Math.floor(Math.random() * 5) - 2;
        const target = isLoaded ? 32 + delta : 12 + delta;
        return Math.max(5, Math.min(target, 95));
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [isLoaded]);

  // Calculations for current RAM usage
  const modelAlloc = isLoaded ? 1.45 : 0.00;
  const activeRAMUsed = parseFloat((systemBaseUsage + modelAlloc).toFixed(2));
  const activeRAMPercent = Math.min(100, (activeRAMUsed / deviceRAM) * 100);
  const remainingRAM = parseFloat((deviceRAM - activeRAMUsed).toFixed(2));

  // Determine if device is hitting RAM limits (less than 600MB free)
  const isMemorySaturated = remainingRAM < 0.6;

  const VitalsItem = ({ title, value, unit, barPercent, subtitle }) => (
    <View style={styles.vitalsBox}>
      <View style={styles.vitalsHeader}>
        <Text style={styles.vitalsTitle}>{title.toUpperCase()}</Text>
        <Text style={styles.vitalsValue}>
          {value}
          <Text style={styles.vitalsUnit}> {unit.toUpperCase()}</Text>
        </Text>
      </View>
      <Text style={styles.vitalsSubtitle}>{subtitle.toUpperCase()}</Text>
      <View style={styles.progressBarBg}>
        <View 
          style={[
            styles.progressBarFill, 
            { width: `${barPercent}%` }
          ]} 
        />
      </View>
    </View>
  );

  return (
    <GlassCard style={styles.card}>
      <Text style={styles.title}>SYS.VITALS // NODE: {deviceModel}</Text>
      
      <View style={styles.grid}>
        <VitalsItem
          title="CPU LOAD"
          value={cpuUsage}
          unit="%"
          barPercent={cpuUsage}
          subtitle={`LOGICAL THREADS: ${cpuCores}`}
        />

        <VitalsItem
          title="VRAM / RAM"
          value={activeRAMUsed.toFixed(2)}
          unit={`/ ${deviceRAM.toFixed(1)} GB`}
          barPercent={activeRAMPercent}
          subtitle={`SYS_FREE: ${remainingRAM.toFixed(2)} GB`}
        />
      </View>

      {isMemorySaturated && (
        <View style={styles.warningBox}>
          <Text style={styles.warningText}>
            [WARNING: MEMORY SATURATION DEGRADES THROUGHPUT. FREE RAM LOW]
          </Text>
        </View>
      )}

      <View style={styles.divider} />

      <View style={styles.specsRow}>
        <View style={styles.specCard}>
          <Text style={styles.specLabel}>AI ACCELERATION</Text>
          <View style={styles.badgeContainer}>
            <View style={styles.dot} />
            <Text style={styles.badgeText}>
              {isLoaded ? 'GPU_METAL_ENABLED' : 'CPU_CORES_ONLY'}
            </Text>
          </View>
        </View>

        <View style={styles.specCard}>
          <Text style={styles.specLabel}>MODEL SIZE</Text>
          <Text style={styles.specValue}>{isLoaded ? '1.45 GB MAP' : '0.00 GB UNMAP'}</Text>
        </View>
        
        <View style={styles.specCard}>
          <Text style={styles.specLabel}>ENGINE THREADS</Text>
          <Text style={[styles.specValue, styles.monoAccent]}>
            {isLoaded ? `${Math.min(4, Math.floor(cpuCores / 2))} THREADS` : '0 THREADS'}
          </Text>
        </View>
      </View>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: theme.spacing.sm,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  title: {
    fontSize: 13,
    fontWeight: '900',
    color: '#FFFFFF',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    marginBottom: theme.spacing.md,
    letterSpacing: 0.8,
  },
  grid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  vitalsBox: {
    width: '48%',
  },
  vitalsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  vitalsTitle: {
    fontSize: 10,
    color: '#A3A3A3',
    fontWeight: '800',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  vitalsValue: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  vitalsUnit: {
    fontSize: 9,
    color: '#737373',
  },
  vitalsSubtitle: {
    fontSize: 8,
    color: '#737373',
    fontWeight: '700',
    marginTop: 2,
    marginBottom: 6,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  progressBarBg: {
    height: 12,
    backgroundColor: '#000000',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
  },
  warningBox: {
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: '#000000',
    padding: 6,
    marginTop: theme.spacing.sm,
  },
  warningText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  divider: {
    height: 2,
    backgroundColor: '#FFFFFF',
    marginVertical: theme.spacing.md,
  },
  specsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  specCard: {
    width: '32%',
  },
  specLabel: {
    fontSize: 8,
    color: '#737373',
    fontWeight: '900',
    marginBottom: 4,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  specValue: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: '800',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  monoAccent: {
    color: '#FFFFFF',
    textDecorationLine: 'underline',
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    backgroundColor: '#FFFFFF',
    marginRight: 6,
  },
  badgeText: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: '800',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  }
});

export default SystemSpecs;

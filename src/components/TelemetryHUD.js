import React from 'react';
import { StyleSheet, Text, View, Platform } from 'react-native';
import theme from '../theme';
import GlassCard from './GlassCard';

export const TelemetryHUD = ({ speed = 0, ttft = 0, ramUsed = 0, engineType = 'Simulation' }) => {
  const StatItem = ({ label, value, unit }) => (
    <View style={styles.statBox}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>
        {value}
        <Text style={styles.unit}> {unit.toUpperCase()}</Text>
      </Text>
    </View>
  );

  return (
    <GlassCard style={styles.container} borderWidth={2} padding={theme.spacing.sm}>
      <View style={styles.row}>
        {/* Connection Blinker */}
        <View style={styles.engineCol}>
          <View style={styles.indicatorRow}>
            <View style={styles.pulseDot} />
            <Text style={styles.engineText}>{engineType.toUpperCase()}</Text>
          </View>
          <Text style={styles.engineLabel}>LOCAL EXECUTION ENGINE</Text>
        </View>

        <View style={styles.verticalDivider} />

        <StatItem
          label="GEN SPEED"
          value={speed > 0 ? speed.toFixed(1) : '--'}
          unit="t/s"
        />

        <View style={styles.verticalDivider} />

        <StatItem
          label="LATENCY"
          value={ttft > 0 ? ttft : '--'}
          unit="ms"
        />

        <View style={styles.verticalDivider} />

        <StatItem
          label="RAM USED"
          value={ramUsed > 0 ? ramUsed.toFixed(2) : '--'}
          unit="gb"
        />
      </View>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: theme.spacing.md,
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: '#000000',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
    width: '100%',
  },
  engineCol: {
    width: '28%',
  },
  indicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  pulseDot: {
    width: 6,
    height: 6,
    backgroundColor: '#FFFFFF',
    marginRight: 6,
  },
  engineText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#FFFFFF',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  engineLabel: {
    fontSize: 8,
    color: '#737373',
    fontWeight: '800',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  verticalDivider: {
    width: 2,
    height: 24,
    backgroundColor: '#FFFFFF',
  },
  statBox: {
    alignItems: 'center',
    width: '22%',
  },
  label: {
    fontSize: 8,
    color: '#737373',
    fontWeight: '900',
    marginBottom: 2,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  value: {
    fontSize: 12,
    fontWeight: '950',
    color: '#FFFFFF',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  unit: {
    fontSize: 8,
    color: '#737373',
  }
});

export default TelemetryHUD;

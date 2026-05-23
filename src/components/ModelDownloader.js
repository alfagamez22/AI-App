import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import theme from '../theme';
import GlassCard from './GlassCard';

export const ModelDownloader = ({
  status, // 'not_downloaded' | 'downloading' | 'ready' | 'loading' | 'loaded'
  progress, // 0 to 100
  downloadStats, // { speed, eta, downloadedBytes, totalBytes }
  onStartDownload,
  onCancelDownload,
  onLoadModel,
  onUnloadModel,
  loadProgress
}) => {
  
  const formatBytes = (bytes) => {
    if (!bytes) return '0 MB';
    const mb = bytes / (1024 * 1024);
    if (mb > 1024) {
      return `${(mb / 1024).toFixed(2)} GB`;
    }
    return `${mb.toFixed(0)} MB`;
  };

  const getStatusLabel = () => {
    switch (status) {
      case 'not_downloaded': return 'Needs download';
      case 'downloading': return 'Downloading';
      case 'ready': return 'Ready to start';
      case 'loading': return 'Starting';
      case 'loaded': return 'Ready';
      default: return 'Vog';
    }
  };

  return (
    <GlassCard 
      style={styles.card} 
      glow={false} 
      glowColor="#FFFFFF"
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.modelName}>Vog local model</Text>
          <View style={styles.statusBadge}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>{getStatusLabel()}</Text>
          </View>
        </View>
        <Text style={styles.sizeText}>Offline</Text>
      </View>

      {/* Not downloaded state */}
      {status === 'not_downloaded' && (
        <View style={styles.content}>
          <Text style={styles.description}>
            Download the small local model so Vog can answer on this device.
          </Text>
          <TouchableOpacity style={styles.primaryButton} onPress={onStartDownload}>
            <Text style={styles.primaryButtonText}>Download model</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Downloading state */}
      {status === 'downloading' && (
        <View style={styles.content}>
          <View style={styles.barContainer}>
            <View style={styles.progressLabelRow}>
              <Text style={styles.progressPct}>{progress.toFixed(1)}%</Text>
              <Text style={styles.downloadRatio}>
                {formatBytes(downloadStats?.downloadedBytes)} / {formatBytes(downloadStats?.totalBytes)}
              </Text>
            </View>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
            </View>
            <View style={styles.speedRow}>
              <Text style={styles.speedText}>{downloadStats?.speed || 0} MB/s</Text>
              <Text style={styles.speedText}>{downloadStats?.eta || 0}s left</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.secondaryButton} onPress={onCancelDownload}>
            <Text style={styles.secondaryButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Ready to load offline */}
      {status === 'ready' && (
        <View style={styles.content}>
          <Text style={styles.description}>
            The model is on your device. Start it when you are ready to chat.
          </Text>
          <View style={styles.btnRow}>
            <TouchableOpacity style={[styles.primaryButton, { flex: 1, marginRight: 8 }]} onPress={onLoadModel}>
              <Text style={styles.primaryButtonText}>Start Vog</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteBtn} onPress={onUnloadModel}>
              <Text style={styles.deleteBtnText}>Remove</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Loading into RAM */}
      {status === 'loading' && (
        <View style={styles.content}>
          <View style={styles.loadingBox}>
            <ActivityIndicator size="small" color="#111827" />
            <Text style={styles.loadingProgressText}>Starting Vog: {loadProgress || 0}%</Text>
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${loadProgress || 0}%` }]} />
          </View>
          <Text style={styles.subLoadingText}>This usually takes a moment.</Text>
        </View>
      )}

      {/* Loaded & Online */}
      {status === 'loaded' && (
        <View style={styles.content}>
          <Text style={styles.description}>
            Vog is ready. You can chat normally.
          </Text>
          <TouchableOpacity style={styles.secondaryButton} onPress={onUnloadModel}>
            <Text style={styles.secondaryButtonText}>Stop model</Text>
          </TouchableOpacity>
        </View>
      )}
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: theme.spacing.sm,
    borderWidth: 1,
    borderColor: '#ECECF1',
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  modelName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#111827',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    backgroundColor: '#10B981',
    marginRight: 6,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#6B7280',
  },
  sizeText: {
    fontSize: 10,
    color: '#8A8F98',
    fontWeight: '700',
  },
  content: {
    marginTop: theme.spacing.xs,
  },
  description: {
    fontSize: 11,
    color: '#6B7280',
    lineHeight: 15,
    marginBottom: theme.spacing.md,
  },
  primaryButton: {
    height: 48,
    backgroundColor: '#111827',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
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
  primaryButtonText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  secondaryButton: {
    height: 48,
    backgroundColor: '#F1F5F9',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#111827',
  },
  barContainer: {
    marginBottom: theme.spacing.sm,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 6,
  },
  progressPct: {
    fontSize: 22,
    fontWeight: '950',
    color: '#111827',
  },
  downloadRatio: {
    fontSize: 11,
    color: '#6B7280',
  },
  progressBarBg: {
    height: 14,
    backgroundColor: '#E5E7EB',
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#111827',
  },
  speedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  speedText: {
    fontSize: 10,
    color: '#8A8F98',
    fontWeight: '700',
  },
  btnRow: {
    flexDirection: 'row',
    width: '100%',
    marginTop: theme.spacing.sm,
  },
  deleteBtn: {
    width: 68,
    height: 48,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
  },
  deleteBtnText: {
    color: '#111827',
    fontSize: 11,
    fontWeight: '800',
  },
  loadingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  loadingProgressText: {
    color: '#111827',
    fontWeight: '800',
    fontSize: 13,
    marginLeft: 10,
  },
  subLoadingText: {
    fontSize: 10,
    color: '#8A8F98',
    textAlign: 'center',
    marginTop: 6,
  }
});

export default ModelDownloader;

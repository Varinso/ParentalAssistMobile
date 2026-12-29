import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, ProgressBar } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme/tokens';
import { useApp } from '../context/AppContext';
import { StatusChip } from './StatusChip';
import { AppBottomSheet } from './AppBottomSheet';

export function VideoPlayerModal() {
  const { modal, setModal, videos, language, toggleSaveVideo, markVideoProgress, showToast } = useApp();
  const [playing, setPlaying] = useState(false);

  if (modal.type !== 'videoPlayer') return null;
  const video = videos.find((v) => v.id === modal.videoId);
  if (!video) return null;

  const close = () => {
    setPlaying(false);
    setModal({ type: 'none' });
  };

  const handlePlayToggle = () => {
    setPlaying((p) => !p);
    markVideoProgress(video.id, Math.min(1, video.progress + 0.25));
    showToast(playing ? 'Paused · progress saved' : 'Preview playing (data-saver SD)', 'info');
  };

  const takeaways = language === 'bn' ? video.takeawaysBn : video.takeawaysEn;

  return (
    <AppBottomSheet
      visible
      onClose={close}
      title={language === 'bn' ? video.titleBn : video.titleEn}
      subtitle={`${video.speaker} · ${video.duration} · ${video.views} views`}
      headerRight={
        <Pressable onPress={() => toggleSaveVideo(video.id)} hitSlop={8} style={styles.saveBtn}>
          <Ionicons
            name={video.saved ? 'bookmark' : 'bookmark-outline'}
            size={18}
            color={video.saved ? colors.primary : colors.textSecondary}
          />
        </Pressable>
      }
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
        <StatusChip
          label={video.isPremium ? 'Premium lesson' : 'Free lesson'}
          tone={video.isPremium ? 'info' : 'verified'}
        />

        <Pressable onPress={handlePlayToggle} style={[styles.playerBox, { backgroundColor: colors.primaryDark }]}>
          <View style={styles.playCircle}>
            <Ionicons
              name={playing ? 'pause' : 'play'}
              size={24}
              color={colors.primaryDark}
              style={playing ? undefined : { marginLeft: 2 }}
            />
          </View>
          <Text style={styles.playerHint}>
            {playing ? 'Playing data-saver stream...' : `Tap to preview · ${video.duration}`}
          </Text>
          <View style={styles.progressWrap}>
            <ProgressBar progress={video.progress} color="#93C5FD" style={styles.progressBar} />
          </View>
        </Pressable>

        <Text style={styles.summary}>{language === 'bn' ? video.summaryBn : video.summaryEn}</Text>

        <Text style={styles.sectionTitle}>Key takeaways</Text>
        <View style={styles.list}>
          {takeaways.map((tip, idx) => (
            <View key={idx} style={styles.tipRow}>
              <View style={styles.numBadge}>
                <Text style={styles.numText}>{idx + 1}</Text>
              </View>
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
        </View>

        <Button mode="contained" onPress={close} style={styles.doneBtn}>
          Done
        </Button>
      </ScrollView>
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  saveBtn: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    gap: 12,
    paddingBottom: 6,
  },
  playerBox: {
    height: 170,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 10,
  },
  playCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerHint: {
    fontSize: 12,
    fontWeight: '600',
    color: '#DBEAFE',
  },
  progressWrap: {
    width: '100%',
    marginTop: 4,
  },
  progressBar: {
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  summary: {
    fontSize: 13.5,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  list: {
    gap: 8,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surfaceMuted,
    padding: 11,
    borderRadius: radius.sm,
  },
  numBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    color: colors.text,
  },
  doneBtn: {
    marginTop: 4,
    borderRadius: radius.sm,
  },
});

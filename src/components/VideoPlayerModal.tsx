import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme/tokens';
import { useApp } from '../context/AppContext';
import { StatusChip } from './StatusChip';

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
    showToast(playing ? 'Paused & progress saved' : 'Adaptive low-bandwidth stream started', 'info');
  };

  const takeaways = language === 'bn' ? video.takeawaysBn : video.takeawaysEn;

  return (
    <Modal transparent animationType="slide" visible onRequestClose={close}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <StatusChip label={video.isPremium ? 'Premium lesson' : 'Free lesson'} tone={video.isPremium ? 'accent' : 'verified'} />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Pressable onPress={() => toggleSaveVideo(video.id)} style={styles.iconBtn}>
                <Ionicons name={video.saved ? 'bookmark' : 'bookmark-outline'} size={18} color={colors.ink} />
              </Pressable>
              <Pressable onPress={close} style={styles.iconBtn}>
                <Ionicons name="close" size={20} color={colors.ink} />
              </Pressable>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Pressable onPress={handlePlayToggle} style={styles.playerBox}>
              <View style={styles.playCircle}>
                <Ionicons
                  name={playing ? 'pause' : 'play'}
                  size={26}
                  color={colors.surface}
                  style={playing ? undefined : { marginLeft: 3 }}
                />
              </View>
              <Text style={styles.playerHint}>
                {playing ? 'Playing (SD data-saver stream)...' : `Tap to preview · ${video.duration}`}
              </Text>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${Math.round(video.progress * 100)}%` }]} />
              </View>
            </Pressable>

            <Text style={styles.title}>{language === 'bn' ? video.titleBn : video.titleEn}</Text>
            <Text style={styles.meta}>✓ {video.speaker} · {video.views} views</Text>
            <Text style={styles.summary}>{language === 'bn' ? video.summaryBn : video.summaryEn}</Text>

            <Text style={styles.sectionTitle}>Key takeaways for parents</Text>
            <View style={styles.takeawayList}>
              {takeaways.map((tip, idx) => (
                <View key={idx} style={styles.takeawayRow}>
                  <View style={styles.numBadge}>
                    <Text style={styles.numText}>{idx + 1}</Text>
                  </View>
                  <Text style={styles.takeawayText}>{tip}</Text>
                </View>
              ))}
            </View>

            <Pressable onPress={close} style={styles.doneBtn}>
              <Text style={styles.doneText}>Close lesson</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(18,18,16,0.58)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.canvas,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 28,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.xs,
    backgroundColor: colors.canvasAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerBox: {
    height: 180,
    borderRadius: radius.md,
    backgroundColor: colors.obsidian,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    position: 'relative',
  },
  playCircle: {
    width: 60,
    height: 60,
    borderRadius: radius.sm,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerHint: {
    marginTop: 10,
    fontSize: 12,
    fontWeight: '600',
    color: colors.inkOnDarkMuted,
  },
  progressTrack: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 14,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.obsidianLine,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.accent,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.ink,
    marginTop: 16,
    lineHeight: 25,
  },
  meta: {
    fontSize: 12.5,
    color: colors.inkMuted,
    fontWeight: '600',
    marginTop: 4,
  },
  summary: {
    fontSize: 13.5,
    color: colors.inkSoft,
    lineHeight: 20,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.inkSoft,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginTop: 16,
    marginBottom: 8,
  },
  takeawayList: {
    gap: 8,
  },
  takeawayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  numBadge: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: colors.obsidian,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: colors.inkOnDark,
  },
  takeawayText: {
    flex: 1,
    fontSize: 13,
    color: colors.ink,
    fontWeight: '500',
  },
  doneBtn: {
    marginTop: 18,
    backgroundColor: colors.accent,
    borderRadius: radius.sm,
    paddingVertical: 14,
    alignItems: 'center',
  },
  doneText: {
    color: colors.surface,
    fontSize: 14.5,
    fontWeight: '800',
  },
});

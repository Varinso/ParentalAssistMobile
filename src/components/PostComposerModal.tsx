import React, { useEffect, useState } from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, TextInput } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { PostMedia, PrivacyLevel } from '../data/types';
import { colors, radius } from '../theme/tokens';
import { useApp } from '../context/AppContext';
import { AppBottomSheet } from './AppBottomSheet';

const TAG_OPTIONS = ['Speech delay', 'Autism', 'Early guidance', 'Inclusive play', 'Sleep & feeding', 'School search'];

export function PostComposerModal() {
  const { modal, setModal, posts, addPost, updatePost, privacyPrefs, showToast } = useApp();
  const isOpen = modal.type === 'composer';
  const editing = isOpen && modal.editPostId ? posts.find((p) => p.id === modal.editPostId) : undefined;

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tag, setTag] = useState('Early guidance');
  const [privacy, setPrivacy] = useState<PrivacyLevel>(privacyPrefs.defaultPostPrivacy);
  const [media, setMedia] = useState<PostMedia[]>([]);
  const [voiceAttached, setVoiceAttached] = useState(false);
  const [recording, setRecording] = useState(false);
  const [voiceSeconds, setVoiceSeconds] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    if (editing) {
      setTitle(editing.title);
      setBody(editing.body);
      setTag(editing.tag);
      setPrivacy(editing.privacy);
      setMedia(editing.media || []);
      setVoiceAttached(Boolean(editing.hasVoiceNote));
      setVoiceSeconds(editing.voiceDurationSec || 0);
    } else {
      setTitle(modal.prefillText || '');
      setBody('');
      setTag(modal.prefillText ? 'School search' : 'Early guidance');
      setPrivacy(privacyPrefs.defaultPostPrivacy);
      setMedia([]);
      setVoiceAttached(Boolean(modal.voiceMode));
      setVoiceSeconds(modal.voiceMode ? 24 : 0);
    }
    setRecording(false);
  }, [isOpen, editing, modal, privacyPrefs.defaultPostPrivacy]);

  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => {
      setVoiceSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [recording]);

  if (!isOpen) return null;

  const close = () => setModal({ type: 'none' });
  const canSubmit = title.trim().length >= 3 && (body.trim().length >= 4 || voiceAttached || media.length > 0);

  const pickMedia = async (kind: 'images' | 'videos') => {
    if (Platform.OS !== 'web') {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        showToast('Please allow gallery access to attach media', 'warning');
        return;
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: kind === 'images' ? ['images'] : ['videos'],
      allowsMultipleSelection: kind === 'images',
      selectionLimit: kind === 'images' ? 4 : 1,
      quality: 0.8,
    });

    if (result.canceled || !result.assets?.length) return;

    const added: PostMedia[] = result.assets.map((asset, idx) => ({
      id: `m_${Date.now()}_${idx}`,
      uri: asset.uri,
      type: asset.type === 'video' ? 'video' : 'image',
      durationSec: asset.duration ? Math.round(asset.duration / 1000) : undefined,
    }));

    setMedia((prev) => [...prev, ...added].slice(0, 6));
    showToast(
      added.length === 1 ? `Attached 1 ${added[0].type}` : `Attached ${added.length} photos`,
      'success'
    );
  };

  const handleSubmit = () => {
    if (!canSubmit) return;
    if (editing) {
      updatePost(editing.id, { title, body, tag, privacy, media });
    } else {
      addPost({
        title,
        body: body.trim(),
        tag,
        privacy,
        media,
        hasVoiceNote: voiceAttached,
        voiceDurationSec: voiceAttached ? Math.max(voiceSeconds, 12) : undefined,
      });
    }
    close();
  };

  return (
    <AppBottomSheet
      visible
      onClose={close}
      title={editing ? 'Edit post' : 'New post'}
      subtitle="Share with parents & verified specialists"
      maxHeightPct={92}
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
        <TextInput
          mode="outlined"
          label="Title"
          value={title}
          onChangeText={setTitle}
        />

        <TextInput
          mode="outlined"
          label="Details"
          value={body}
          onChangeText={setBody}
          multiline
          numberOfLines={3}
        />

        {media.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.previewRow}>
            {media.map((item) => (
              <View key={item.id} style={styles.previewBox}>
                {item.type === 'image' ? (
                  <Image source={{ uri: item.uri }} style={styles.previewImg} />
                ) : (
                  <View style={styles.videoPreviewTile}>
                    <Ionicons name="videocam" size={22} color={colors.textOnPrimary} />
                    <Text style={styles.videoPreviewText}>
                      Video{item.durationSec ? ` · ${item.durationSec}s` : ''}
                    </Text>
                  </View>
                )}
                <Pressable
                  onPress={() => setMedia((prev) => prev.filter((x) => x.id !== item.id))}
                  style={styles.removeBadge}
                >
                  <Ionicons name="close" size={14} color={colors.textOnPrimary} />
                </Pressable>
              </View>
            ))}
          </ScrollView>
        ) : null}

        <View style={styles.attachRow}>
          <Pressable onPress={() => pickMedia('images')} style={styles.attachBtn}>
            <Ionicons name="image-outline" size={18} color={colors.primary} />
            <Text style={styles.attachText}>Photo</Text>
          </Pressable>
          <Pressable onPress={() => pickMedia('videos')} style={styles.attachBtn}>
            <Ionicons name="videocam-outline" size={18} color={colors.primary} />
            <Text style={styles.attachText}>Video</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              if (recording) {
                setRecording(false);
                setVoiceAttached(true);
              } else {
                setVoiceAttached(false);
                setVoiceSeconds(0);
                setRecording(true);
              }
            }}
            style={[styles.attachBtn, recording && { backgroundColor: colors.dangerBg }]}
          >
            <Ionicons
              name={recording ? 'stop-circle-outline' : 'mic-outline'}
              size={18}
              color={recording ? colors.danger : colors.primary}
            />
            <Text style={[styles.attachText, recording && { color: colors.danger }]}>
              {recording ? `Stop ${voiceSeconds}s` : voiceAttached ? `Voice ${voiceSeconds || 24}s` : 'Voice'}
            </Text>
          </Pressable>
        </View>

        <Text style={styles.label}>Who can see this</Text>
        <View style={styles.privacyRow}>
          {[
            { key: 'public' as const, label: 'Everyone' },
            { key: 'pro_only' as const, label: 'Pros only' },
            { key: 'anonymous' as const, label: 'Anonymous' },
          ].map((opt) => {
            const active = privacy === opt.key;
            return (
              <Pressable
                key={opt.key}
                onPress={() => setPrivacy(opt.key)}
                style={[styles.pill, active && styles.pillActive]}
              >
                <Text style={[styles.pillText, active && { color: colors.textOnPrimary }]}>{opt.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>Category</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tagRow}>
          {TAG_OPTIONS.map((tItem) => {
            const active = tag === tItem;
            return (
              <Pressable
                key={tItem}
                onPress={() => setTag(tItem)}
                style={[styles.pill, active && styles.pillActive]}
              >
                <Text style={[styles.pillText, active && { color: colors.textOnPrimary }]}>{tItem}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Button mode="contained" disabled={!canSubmit} onPress={handleSubmit} style={styles.submitBtn}>
          {editing ? 'Save changes' : 'Publish post'}
        </Button>
      </ScrollView>
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  scrollBody: {
    gap: 12,
    paddingBottom: 6,
  },
  previewRow: {
    gap: 10,
  },
  previewBox: {
    width: 92,
    height: 92,
    borderRadius: radius.sm,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: colors.primaryDark,
  },
  previewImg: {
    width: '100%',
    height: '100%',
  },
  videoPreviewTile: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  videoPreviewText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textOnPrimary,
  },
  removeBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(23,43,69,0.82)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachRow: {
    flexDirection: 'row',
    gap: 8,
  },
  attachBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.sm,
    paddingVertical: 11,
  },
  attachText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.textSecondary,
    marginTop: 2,
  },
  privacyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  tagRow: {
    gap: 8,
  },
  pill: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
  },
  pillActive: {
    backgroundColor: colors.primary,
  },
  pillText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.text,
  },
  submitBtn: {
    marginTop: 4,
    borderRadius: radius.sm,
  },
});

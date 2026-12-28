import React, { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { PostMedia, PrivacyLevel } from '../data/types';
import { colors, radius } from '../theme/tokens';
import { useApp } from '../context/AppContext';

const TAG_OPTIONS = ['Speech delay', 'Autism', 'Early guidance', 'Inclusive play', 'Sleep & feeding', 'School search'];

export function PostComposerModal() {
  const { modal, setModal, posts, addPost, updatePost, showToast } = useApp();
  const isOpen = modal.type === 'composer';
  const editing = isOpen && modal.editPostId ? posts.find((p) => p.id === modal.editPostId) : undefined;

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tag, setTag] = useState('Early guidance');
  const [privacy, setPrivacy] = useState<PrivacyLevel>('public');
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
      setPrivacy('public');
      setMedia([]);
      setVoiceAttached(Boolean(modal.voiceMode));
      setVoiceSeconds(modal.voiceMode ? 24 : 0);
    }
    setRecording(false);
  }, [isOpen, editing, modal]);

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
      added.length === 1
        ? `Attached 1 ${added[0].type}`
        : `Attached ${added.length} photos`,
      'success'
    );
  };

  const removeMedia = (id: string) => {
    setMedia((prev) => prev.filter((item) => item.id !== id));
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
    <Modal transparent animationType="slide" visible onRequestClose={close}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.heading}>{editing ? 'Edit post' : 'New post'}</Text>
            <Pressable onPress={close} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={colors.ink} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Title"
              placeholderTextColor={colors.inkMuted}
              style={styles.titleInput}
            />

            <TextInput
              value={body}
              onChangeText={setBody}
              placeholder="Share what's on your mind..."
              placeholderTextColor={colors.inkMuted}
              multiline
              style={styles.bodyInput}
            />

            {/* Attached Media Previews */}
            {media.length > 0 ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.previewRow}>
                {media.map((item) => (
                  <View key={item.id} style={styles.previewBox}>
                    {item.type === 'image' ? (
                      <Image source={{ uri: item.uri }} style={styles.previewImg} />
                    ) : (
                      <View style={styles.videoPreviewTile}>
                        <Ionicons name="videocam" size={22} color={colors.surface} />
                        <Text style={styles.videoPreviewText}>
                          Video{item.durationSec ? ` · ${item.durationSec}s` : ''}
                        </Text>
                      </View>
                    )}
                    <Pressable onPress={() => removeMedia(item.id)} style={styles.removeBadge}>
                      <Ionicons name="close" size={14} color={colors.surface} />
                    </Pressable>
                  </View>
                ))}
              </ScrollView>
            ) : null}

            {/* Clean Attachment Bar: Photo / Video / Voice */}
            <View style={styles.attachRow}>
              <Pressable onPress={() => pickMedia('images')} style={styles.attachBtn}>
                <Ionicons name="image-outline" size={18} color={colors.ink} />
                <Text style={styles.attachText}>Photo</Text>
              </Pressable>

              <Pressable onPress={() => pickMedia('videos')} style={styles.attachBtn}>
                <Ionicons name="videocam-outline" size={18} color={colors.ink} />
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
                  color={recording ? colors.danger : colors.ink}
                />
                <Text style={[styles.attachText, recording && { color: colors.danger }]}>
                  {recording
                    ? `Stop ${voiceSeconds}s`
                    : voiceAttached
                    ? `Voice ${voiceSeconds || 24}s`
                    : 'Voice'}
                </Text>
              </Pressable>
            </View>

            {/* Privacy Selector */}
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
                    <Text style={[styles.pillText, active && { color: colors.surface }]}>{opt.label}</Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Topic Tags */}
            <Text style={styles.label}>Topic</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tagRow}>
              {TAG_OPTIONS.map((tItem) => {
                const active = tag === tItem;
                return (
                  <Pressable
                    key={tItem}
                    onPress={() => setTag(tItem)}
                    style={[styles.pill, active && styles.pillActive]}
                  >
                    <Text style={[styles.pillText, active && { color: colors.surface }]}>{tItem}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Pressable
              disabled={!canSubmit}
              onPress={handleSubmit}
              style={[styles.submitBtn, !canSubmit && styles.submitDisabled]}
            >
              <Text style={styles.submitText}>{editing ? 'Save changes' : 'Post'}</Text>
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(18,18,16,0.48)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.canvas,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    maxHeight: '90%',
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.ink,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.xs,
    backgroundColor: colors.canvasAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollBody: {
    paddingBottom: 14,
    gap: 12,
  },
  titleInput: {
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15.5,
    fontWeight: '600',
    color: colors.ink,
  },
  bodyInput: {
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14.5,
    color: colors.ink,
    minHeight: 96,
    textAlignVertical: 'top',
  },
  previewRow: {
    gap: 10,
    paddingVertical: 2,
  },
  previewBox: {
    width: 96,
    height: 96,
    borderRadius: radius.sm,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: colors.obsidian,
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
    backgroundColor: colors.obsidian,
  },
  videoPreviewText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.surface,
  },
  removeBadge: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(26,26,24,0.82)',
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
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 11,
  },
  attachText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.inkMuted,
    marginTop: 4,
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
    backgroundColor: colors.canvasAlt,
  },
  pillActive: {
    backgroundColor: colors.obsidian,
  },
  pillText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.inkSoft,
  },
  submitBtn: {
    marginTop: 8,
    backgroundColor: colors.accent,
    borderRadius: radius.sm,
    paddingVertical: 14,
    alignItems: 'center',
  },
  submitDisabled: {
    opacity: 0.4,
  },
  submitText: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: '700',
  },
});

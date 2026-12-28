import React, { useMemo, useState } from 'react';
import { Image, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { PostMedia } from '../data/types';
import { colors, radius, shadow } from '../theme/tokens';
import { UnderlineTabs } from '../components/UnderlineTabs';
import { FadeSlideView } from '../components/FadeSlideView';

export function CommunityScreen() {
  const {
    language,
    textScale,
    posts,
    setModal,
    toggleLikePost,
    toggleSavePost,
    deletePost,
    addReply,
    showToast,
  } = useApp();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<'all' | 'pro' | 'saved'>('all');
  const [openThreadId, setOpenThreadId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [viewerMedia, setViewerMedia] = useState<PostMedia | null>(null);

  const visiblePosts = useMemo(() => {
    if (filter === 'pro') return posts.filter((p) => p.replies.some((r) => r.authorRole === 'professional'));
    if (filter === 'saved') return posts.filter((p) => p.saved);
    return posts;
  }, [posts, filter]);

  const handleSendReply = (postId: string) => {
    const text = (replyDrafts[postId] || '').trim();
    if (!text) return;
    addReply(postId, text);
    setReplyDrafts((prev) => ({ ...prev, [postId]: '' }));
  };

  return (
    <View style={[styles.screen, { paddingTop: Math.max(insets.top + 16, 24) }]}>
      <View style={styles.top}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{language === 'bn' ? 'কমিউনিটি' : 'Community'}</Text>
          <Pressable
            onPress={() => setModal({ type: 'composer' })}
            style={styles.composeBtn}
          >
            <Ionicons name="create-outline" size={16} color={colors.surface} />
            <Text style={styles.composeBtnText}>Post</Text>
          </Pressable>
        </View>

        <UnderlineTabs
          activeKey={filter}
          onChange={setFilter}
          gap={24}
          tabs={[
            { key: 'all', label: 'All' },
            { key: 'pro', label: 'Pro replies' },
            { key: 'saved', label: 'Saved' },
          ]}
        />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <FadeSlideView transitionKey={filter} distance={10} duration={200} style={{ gap: 14 }}>
          {visiblePosts.map((post) => {
            const expanded = openThreadId === post.id;
            return (
              <View key={post.id} style={[styles.postCard, shadow.card]}>
                <View style={styles.metaRow}>
                  <Text style={styles.author}>{post.authorName}</Text>
                  <Text style={styles.meta}>
                    · {post.createdAt}
                    {post.privacy === 'pro_only' ? ' · Pro only' : post.privacy === 'anonymous' ? ' · Anonymous' : ''}
                  </Text>
                </View>

                <Text style={[styles.postTitle, { fontSize: 16.5 * textScale }]}>{post.title}</Text>
                {post.body ? (
                  <Text style={[styles.postBody, { fontSize: 14 * textScale }]}>{post.body}</Text>
                ) : null}

                {/* Attached Photos & Videos */}
                {post.media && post.media.length > 0 ? (
                  <ScrollView
                    horizontal={post.media.length > 1}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={post.media.length > 1 ? styles.mediaStrip : styles.mediaSingleWrap}
                    style={styles.mediaOuter}
                  >
                    {post.media.map((item) => (
                      <Pressable
                        key={item.id}
                        onPress={() => setViewerMedia(item)}
                        style={[
                          styles.mediaCard,
                          post.media && post.media.length === 1 ? styles.mediaSingle : styles.mediaMulti,
                        ]}
                      >
                        {item.type === 'image' ? (
                          <Image source={{ uri: item.uri }} style={styles.mediaImg} resizeMode="cover" />
                        ) : (
                          <View style={styles.videoTile}>
                            <View style={styles.videoPlayCircle}>
                              <Ionicons name="play" size={20} color={colors.surface} style={{ marginLeft: 2 }} />
                            </View>
                            <Text style={styles.videoLabel}>
                              Video{item.durationSec ? ` · ${item.durationSec}s` : ''}
                            </Text>
                          </View>
                        )}
                      </Pressable>
                    ))}
                  </ScrollView>
                ) : null}

                {post.hasVoiceNote ? (
                  <Pressable
                    onPress={() => showToast(`Playing voice note (${post.voiceDurationSec || 30}s)`, 'info')}
                    style={styles.voiceBtn}
                  >
                    <Ionicons name="play" size={13} color={colors.ink} />
                    <Text style={styles.voiceText}>Voice note · {post.voiceDurationSec || 30}s</Text>
                  </Pressable>
                ) : null}

                <View style={styles.actions}>
                  <Pressable onPress={() => toggleLikePost(post.id)} style={styles.actionBtn}>
                    <Ionicons
                      name={post.likedByMe ? 'heart' : 'heart-outline'}
                      size={17}
                      color={post.likedByMe ? colors.accent : colors.inkMuted}
                    />
                    <Text style={styles.actionText}>{post.likes}</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => setOpenThreadId(expanded ? null : post.id)}
                    style={styles.actionBtn}
                  >
                    <Ionicons name="chatbubble-outline" size={16} color={colors.inkMuted} />
                    <Text style={styles.actionText}>{post.replies.length} replies</Text>
                  </Pressable>

                  <Pressable onPress={() => toggleSavePost(post.id)} style={styles.actionBtn}>
                    <Ionicons
                      name={post.saved ? 'bookmark' : 'bookmark-outline'}
                      size={16}
                      color={post.saved ? colors.accent : colors.inkMuted}
                    />
                  </Pressable>

                  {post.isOwn ? (
                    <View style={styles.ownRow}>
                      <Pressable onPress={() => setModal({ type: 'composer', editPostId: post.id })}>
                        <Text style={styles.ownLink}>Edit</Text>
                      </Pressable>
                      <Pressable onPress={() => deletePost(post.id)}>
                        <Text style={styles.ownDelete}>Delete</Text>
                      </Pressable>
                    </View>
                  ) : null}
                </View>

                {expanded ? (
                  <FadeSlideView transitionKey={`thread_${post.id}`} distance={6} duration={180} style={styles.thread}>
                    {post.replies.map((r) => (
                      <View key={r.id} style={styles.replyItem}>
                        <View style={styles.metaRow}>
                          <Text style={styles.replyAuthor}>{r.authorName}</Text>
                          {r.verified ? (
                            <Ionicons name="checkmark-circle" size={13} color={colors.verified} />
                          ) : null}
                          {r.specialty ? <Text style={styles.meta}>· {r.specialty}</Text> : null}
                        </View>
                        <Text style={styles.replyText}>{r.text}</Text>
                      </View>
                    ))}

                    <View style={styles.replyRow}>
                      <TextInput
                        value={replyDrafts[post.id] || ''}
                        onChangeText={(val) => setReplyDrafts((prev) => ({ ...prev, [post.id]: val }))}
                        placeholder="Write a reply..."
                        placeholderTextColor={colors.inkMuted}
                        style={styles.replyInput}
                      />
                      <Pressable onPress={() => handleSendReply(post.id)} style={styles.sendBtn}>
                        <Ionicons name="arrow-up" size={16} color={colors.surface} />
                      </Pressable>
                    </View>
                  </FadeSlideView>
                ) : null}
              </View>
            );
          })}
        </FadeSlideView>
      </ScrollView>

      {/* Fullscreen Media Viewer */}
      <Modal
        visible={Boolean(viewerMedia)}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setViewerMedia(null)}
      >
        <Pressable style={styles.viewerBackdrop} onPress={() => setViewerMedia(null)}>
          {/* Safe-area top bar with clear Back & Close controls */}
          <View style={[styles.viewerTopBar, { top: Math.max(insets.top + 12, 20) }]}>
            <Pressable
              onPress={() => setViewerMedia(null)}
              hitSlop={12}
              style={styles.viewerBackBtn}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Ionicons name="arrow-back" size={18} color={colors.surface} />
              <Text style={styles.viewerBackText}>Back</Text>
            </Pressable>

            <Pressable
              onPress={() => setViewerMedia(null)}
              hitSlop={12}
              style={styles.viewerCloseBtn}
              accessibilityRole="button"
              accessibilityLabel="Close viewer"
            >
              <Ionicons name="close" size={22} color={colors.surface} />
            </Pressable>
          </View>

          <Pressable onPress={() => {}} style={styles.viewerContent}>
            {viewerMedia?.type === 'image' ? (
              <Image source={{ uri: viewerMedia.uri }} style={styles.viewerImg} resizeMode="contain" />
            ) : viewerMedia?.type === 'video' ? (
              Platform.OS === 'web' ? (
                React.createElement('video', {
                  src: viewerMedia.uri,
                  controls: true,
                  autoPlay: true,
                  style: { maxWidth: '100%', maxHeight: '100%', borderRadius: 12 },
                })
              ) : (
                <View style={styles.mobileVideoCard}>
                  <Ionicons name="videocam" size={34} color={colors.accent} />
                  <Text style={styles.mobileVideoTitle}>Video attached</Text>
                  <Text style={styles.mobileVideoSub}>
                    {viewerMedia.durationSec ? `Duration: ${viewerMedia.durationSec}s · ` : ''}
                    Ready for upload & playback
                  </Text>
                </View>
              )
            ) : null}
          </Pressable>

          {/* Easy thumb-reach close button at the bottom */}
          <View style={[styles.viewerBottomBar, { bottom: Math.max(insets.bottom + 18, 24) }]}>
            <Pressable onPress={() => setViewerMedia(null)} style={styles.viewerDoneBtn}>
              <Text style={styles.viewerDoneText}>Close</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  top: {
    paddingHorizontal: 22,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.6,
  },
  composeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.obsidian,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: radius.xs,
  },
  composeBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.surface,
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 28,
  },
  postCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    gap: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 5,
  },
  author: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
  },
  meta: {
    fontSize: 12.5,
    color: colors.inkMuted,
  },
  postTitle: {
    fontWeight: '700',
    color: colors.ink,
    lineHeight: 22,
    letterSpacing: -0.2,
  },
  postBody: {
    color: colors.inkSoft,
    lineHeight: 21,
  },
  mediaOuter: {
    marginTop: 4,
  },
  mediaSingleWrap: {
    width: '100%',
  },
  mediaStrip: {
    gap: 8,
  },
  mediaCard: {
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: colors.canvasAlt,
  },
  mediaSingle: {
    width: '100%',
    height: 210,
  },
  mediaMulti: {
    width: 170,
    height: 150,
  },
  mediaImg: {
    width: '100%',
    height: '100%',
  },
  videoTile: {
    flex: 1,
    backgroundColor: colors.obsidian,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  videoPlayCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.inkOnDark,
  },
  voiceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: colors.canvasAlt,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.xs,
    marginTop: 2,
  },
  voiceText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.ink,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    marginTop: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.canvas,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  actionText: {
    fontSize: 12.5,
    color: colors.inkMuted,
    fontWeight: '500',
  },
  ownRow: {
    marginLeft: 'auto',
    flexDirection: 'row',
    gap: 14,
  },
  ownLink: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.ink,
  },
  ownDelete: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.danger,
  },
  thread: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 12,
  },
  replyItem: {
    gap: 4,
  },
  replyAuthor: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.ink,
  },
  replyText: {
    fontSize: 13.5,
    color: colors.inkSoft,
    lineHeight: 20,
  },
  replyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  replyInput: {
    flex: 1,
    backgroundColor: colors.canvas,
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13.5,
    color: colors.ink,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.obsidian,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(12,12,10,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  viewerTopBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 20,
  },
  viewerBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  viewerBackText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.surface,
  },
  viewerCloseBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerContent: {
    width: '100%',
    height: '68%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerImg: {
    width: '100%',
    height: '100%',
  },
  viewerBottomBar: {
    position: 'absolute',
    alignSelf: 'center',
    zIndex: 20,
  },
  viewerDoneBtn: {
    paddingHorizontal: 24,
    paddingVertical: 11,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  viewerDoneText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.surface,
  },
  mobileVideoCard: {
    backgroundColor: colors.obsidian,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.obsidianLine,
    padding: 28,
    alignItems: 'center',
    gap: 10,
  },
  mobileVideoTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.inkOnDark,
  },
  mobileVideoSub: {
    fontSize: 13,
    color: colors.inkOnDarkMuted,
  },
});

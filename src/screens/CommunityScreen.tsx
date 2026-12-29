import React, { useMemo, useState } from 'react';
import { Image, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Button } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { PostMedia } from '../data/types';
import { colors, radius, shadow } from '../theme/tokens';
import { UnderlineTabs } from '../components/UnderlineTabs';
import { FadeSlideView } from '../components/FadeSlideView';
import { StatusChip } from '../components/StatusChip';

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
  const [openThreadId, setOpenThreadId] = useState<string | null>('p1');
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
    <View style={[styles.screen, { paddingTop: Math.max(insets.top + 14, 22) }]}>
      <View style={styles.top}>
        <View style={styles.titleRow}>
          <View>
            <Text style={[styles.title, { fontSize: 24 * textScale }]}>
              {language === 'bn' ? 'কমিউনিটি' : 'Community'}
            </Text>
            <Text style={styles.subtitle}>
              {language === 'bn'
                ? 'অভিভাবক ও ভেরিফায়েড বিশেষজ্ঞদের নিরাপদ পরিসর'
                : 'Parents & verified specialists together'}
            </Text>
          </View>
          <Button
            mode="contained"
            icon="plus"
            compact
            onPress={() => setModal({ type: 'composer' })}
            style={styles.postBtn}
          >
            {language === 'bn' ? 'পোস্ট' : 'Post'}
          </Button>
        </View>

        <UnderlineTabs
          activeKey={filter}
          onChange={setFilter}
          gap={24}
          tabs={[
            { key: 'all', label: language === 'bn' ? 'সব' : 'All' },
            { key: 'pro', label: language === 'bn' ? 'বিশেষজ্ঞ' : 'Pro replies' },
            { key: 'saved', label: language === 'bn' ? 'সংরক্ষিত' : 'Saved' },
          ]}
        />
      </View>

      <FadeSlideView transitionKey={filter} style={{ flex: 1 }} distance={8} duration={200}>
        <FlashList
          data={visiblePosts}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          extraData={{ openThreadId, replyDrafts }}
          renderItem={({ item: post }) => {
            const expanded = openThreadId === post.id;
            const initials = post.privacy === 'anonymous' ? '?' : post.authorName.slice(0, 2).toUpperCase();
            return (
              <View style={[styles.postCard, shadow.card]}>
                {/* Author Header */}
                <View style={styles.authorHeader}>
                  <View
                    style={[
                      styles.avatar,
                      {
                        backgroundColor:
                          post.privacy === 'anonymous' ? colors.surfaceMuted : colors.primaryLight,
                      },
                    ]}
                  >
                    <Text style={styles.avatarText}>{initials}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.author}>{post.authorName}</Text>
                    <Text style={styles.meta}>
                      {post.authorBadge} · {post.createdAt}
                    </Text>
                  </View>
                  {post.privacy !== 'public' ? (
                    <StatusChip
                      label={post.privacy === 'pro_only' ? 'Pro only' : 'Anonymous'}
                      tone={post.privacy === 'pro_only' ? 'info' : 'community'}
                    />
                  ) : null}
                </View>

                {/* Topic Tag */}
                <View style={styles.tagRow}>
                  <StatusChip label={post.tag} tone="primary" />
                  {post.status === 'answered' ? (
                    <StatusChip label="Pro answered" tone="verified" icon="checkmark-circle" />
                  ) : null}
                </View>

                <Text style={[styles.postTitle, { fontSize: 16 * textScale }]}>{post.title}</Text>
                {post.body ? (
                  <Text style={[styles.postBody, { fontSize: 14 * textScale }]}>{post.body}</Text>
                ) : null}

                {/* Attached Photos & Videos */}
                {post.media && post.media.length > 0 ? (
                  <ScrollView
                    horizontal={post.media.length > 1}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={post.media.length > 1 ? styles.mediaStrip : styles.mediaSingleWrap}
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
                              <Ionicons name="play" size={20} color={colors.textOnPrimary} style={{ marginLeft: 2 }} />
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
                    <Ionicons name="play-circle" size={18} color={colors.primary} />
                    <Text style={styles.voiceText}>Voice note · {post.voiceDurationSec || 30}s</Text>
                  </Pressable>
                ) : null}

                {/* Engagement Actions */}
                <View style={styles.actions}>
                  <Pressable onPress={() => toggleLikePost(post.id)} style={styles.actionBtn}>
                    <Ionicons
                      name={post.likedByMe ? 'heart' : 'heart-outline'}
                      size={18}
                      color={post.likedByMe ? colors.danger : colors.textSecondary}
                    />
                    <Text style={styles.actionText}>{post.likes}</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => setOpenThreadId(expanded ? null : post.id)}
                    style={styles.actionBtn}
                  >
                    <Ionicons name="chatbubble-outline" size={16} color={colors.textSecondary} />
                    <Text style={styles.actionText}>{post.replies.length}</Text>
                  </Pressable>

                  <Pressable onPress={() => toggleSavePost(post.id)} style={styles.actionBtn}>
                    <Ionicons
                      name={post.saved ? 'bookmark' : 'bookmark-outline'}
                      size={17}
                      color={post.saved ? colors.primary : colors.textSecondary}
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

                {/* Expandable Reply Thread */}
                {expanded ? (
                  <FadeSlideView transitionKey={`thread_${post.id}`} distance={6} duration={180} style={styles.thread}>
                    {post.replies.map((r) => (
                      <View
                        key={r.id}
                        style={[
                          styles.replyItem,
                          r.authorRole === 'professional' && styles.proReplyItem,
                        ]}
                      >
                        <View style={styles.replyMeta}>
                          <Text style={styles.replyAuthor}>{r.authorName}</Text>
                          {r.verified ? (
                            <Ionicons name="shield-checkmark" size={13} color={colors.success} />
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
                        placeholder="Write a supportive reply..."
                        placeholderTextColor={colors.textTertiary}
                        style={styles.replyInput}
                      />
                      <Pressable onPress={() => handleSendReply(post.id)} style={styles.sendBtn}>
                        <Ionicons name="arrow-up" size={17} color={colors.textOnPrimary} />
                      </Pressable>
                    </View>
                  </FadeSlideView>
                ) : null}
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="chatbubbles-outline" size={28} color={colors.textTertiary} />
              <Text style={styles.emptyText}>No posts in this view yet.</Text>
            </View>
          }
        />
      </FadeSlideView>

      {/* Fullscreen Media Viewer with safe-area Back, X, backdrop tap & Close */}
      <Modal
        visible={Boolean(viewerMedia)}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setViewerMedia(null)}
      >
        <Pressable style={styles.viewerBackdrop} onPress={() => setViewerMedia(null)}>
          <View style={[styles.viewerTopBar, { top: Math.max(insets.top + 12, 20) }]}>
            <Pressable
              onPress={() => setViewerMedia(null)}
              hitSlop={12}
              style={styles.viewerBackBtn}
            >
              <Ionicons name="arrow-back" size={18} color={colors.surface} />
              <Text style={styles.viewerBackText}>Back</Text>
            </Pressable>
            <Pressable
              onPress={() => setViewerMedia(null)}
              hitSlop={12}
              style={styles.viewerCloseBtn}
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
                  <Ionicons name="videocam" size={34} color={colors.primary} />
                  <Text style={styles.mobileVideoTitle}>Video attached</Text>
                  <Text style={styles.mobileVideoSub}>
                    {viewerMedia.durationSec ? `Duration: ${viewerMedia.durationSec}s · ` : ''}
                    Ready for playback
                  </Text>
                </View>
              )
            ) : null}
          </Pressable>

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
    backgroundColor: colors.background,
  },
  top: {
    paddingHorizontal: 18,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 1,
  },
  postBtn: {
    borderRadius: radius.pill,
  },
  listContent: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 24,
  },
  postCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 15,
    gap: 9,
    marginBottom: 12,
  },
  authorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  author: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.text,
  },
  meta: {
    fontSize: 11.5,
    color: colors.textSecondary,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  postTitle: {
    fontWeight: '700',
    color: colors.text,
    lineHeight: 22,
  },
  postBody: {
    color: colors.textSecondary,
    lineHeight: 21,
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
    backgroundColor: colors.surfaceMuted,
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
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  videoPlayCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textOnPrimary,
  },
  voiceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  voiceText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    marginTop: 4,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  actionText: {
    fontSize: 12.5,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  ownRow: {
    marginLeft: 'auto',
    flexDirection: 'row',
    gap: 14,
  },
  ownLink: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.primary,
  },
  ownDelete: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.danger,
  },
  thread: {
    marginTop: 6,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 10,
  },
  replyItem: {
    backgroundColor: colors.surfaceMuted,
    padding: 11,
    borderRadius: radius.sm,
    gap: 4,
  },
  proReplyItem: {
    backgroundColor: colors.primaryLight,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
  replyMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 5,
  },
  replyAuthor: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.text,
  },
  replyText: {
    fontSize: 13,
    color: colors.text,
    lineHeight: 19,
  },
  replyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  replyInput: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 9,
    fontSize: 13.5,
    color: colors.text,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 8,
  },
  emptyText: {
    fontSize: 13.5,
    color: colors.textSecondary,
  },
  viewerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.94)',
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
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: 28,
    alignItems: 'center',
    gap: 10,
  },
  mobileVideoTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  mobileVideoSub: {
    fontSize: 13,
    color: colors.textSecondary,
  },
});

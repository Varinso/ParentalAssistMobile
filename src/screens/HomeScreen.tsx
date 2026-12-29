import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ProgressBar } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { colors, radius, shadow } from '../theme/tokens';
import { SectionHeader } from '../components/SectionHeader';
import { StatusChip } from '../components/StatusChip';
import { BrandMark } from '../components/BrandMark';

const DOMAIN_ICON: Record<string, keyof typeof Ionicons.glyphMap> = {
  speech: 'chatbubble-ellipses-outline',
  social: 'people-outline',
  motor: 'fitness-outline',
  nutrition: 'moon-outline',
  checkups: 'shield-checkmark-outline',
};

export function HomeScreen() {
  const {
    language,
    toggleLanguage,
    textScale,
    parentProfile,
    childrenProfiles,
    activeChildId,
    setActiveChildId,
    childProfile,
    domains,
    bookings,
    videos,
    guides,
    setActiveTab,
    setCareSubTab,
    setDiscoverSubTab,
    setModal,
  } = useApp();
  const insets = useSafeAreaInsets();

  const nextBooking = useMemo(
    () => bookings.find((b) => b.status === 'confirmed' || b.status === 'pending'),
    [bookings]
  );

  const avgProgress = useMemo(() => {
    const sum = domains.reduce((acc, d) => acc + d.score, 0);
    return sum / (domains.length * 10);
  }, [domains]);

  const firstName = parentProfile.name.split(' ')[0];
  const featuredVideo = videos[1] || videos[0];
  const featuredGuide = guides[0];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: Math.max(insets.top + 14, 22), paddingBottom: 28 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Greeting Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.brandRow}>
            <BrandMark size={24} />
            <Text style={styles.dateText}>
              {language === 'bn' ? 'প্যারেন্টাল অ্যাসিস্ট' : 'Parental Assist'}
            </Text>
          </View>
          <Text style={[styles.greeting, { fontSize: 25 * textScale }]}>
            {language === 'bn' ? `স্বাগতম, ${firstName}` : `Hello, ${firstName}`}
          </Text>
        </View>

        <Pressable onPress={toggleLanguage} style={styles.langPill} hitSlop={8}>
          <Ionicons name="language-outline" size={14} color={colors.primaryDark} />
          <Text style={styles.langText}>{language === 'en' ? 'বাংলা' : 'EN'}</Text>
        </Pressable>
      </View>

      {/* Child Profile Card with smooth sibling switcher */}
      <View style={[styles.childCard, shadow.card]}>
        <View style={styles.childTop}>
          <View style={[styles.childAvatar, { backgroundColor: childProfile.avatarBg }]}>
            <Text style={styles.childInitials}>{childProfile.avatarInitials}</Text>
          </View>
          <View style={styles.childInfo}>
            <Text style={[styles.childName, { fontSize: 17 * textScale }]}>{childProfile.name}</Text>
            <Text style={styles.childMeta}>
              {childProfile.ageLabel} · {childProfile.dobLabel}
            </Text>
          </View>
          <Pressable
            onPress={() => setActiveTab('profile')}
            style={styles.manageBtn}
            hitSlop={6}
          >
            <Ionicons name="chevron-forward" size={18} color={colors.primaryDark} />
          </Pressable>
        </View>

        {childProfile.focusAreas.length > 0 ? (
          <View style={styles.focusRow}>
            {childProfile.focusAreas.map((area) => (
              <StatusChip key={area} label={area} tone="info" />
            ))}
          </View>
        ) : null}

        {childrenProfiles.length > 1 ? (
          <View style={styles.switcherRow}>
            {childrenProfiles.map((ch) => {
              const active = ch.id === activeChildId;
              return (
                <Pressable
                  key={ch.id}
                  onPress={() => setActiveChildId(ch.id)}
                  style={[styles.switchPill, active && styles.switchPillActive]}
                >
                  <Text style={[styles.switchText, active && styles.switchTextActive]}>
                    {ch.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </View>

      {/* Quick Actions */}
      <View style={styles.quickRow}>
        {[
          {
            label: language === 'bn' ? 'ডাক্তার' : 'Book',
            icon: 'medkit-outline' as const,
            onPress: () => {
              setCareSubTab('professionals');
              setActiveTab('care');
            },
          },
          {
            label: language === 'bn' ? 'স্কুল' : 'Schools',
            icon: 'map-outline' as const,
            onPress: () => {
              setDiscoverSubTab('schools');
              setActiveTab('discover');
            },
          },
          {
            label: language === 'bn' ? 'প্রশ্ন' : 'Post',
            icon: 'create-outline' as const,
            onPress: () => setModal({ type: 'composer' }),
          },
          {
            label: language === 'bn' ? 'ভিডিও' : 'Videos',
            icon: 'play-circle-outline' as const,
            onPress: () => {
              setDiscoverSubTab('videos');
              setActiveTab('discover');
            },
          },
        ].map((item) => (
          <Pressable key={item.label} onPress={item.onPress} style={styles.quickBtn}>
            <View style={[styles.quickIcon, shadow.card]}>
              <Ionicons name={item.icon} size={20} color={colors.primary} />
            </View>
            <Text style={styles.quickLabel} numberOfLines={1}>{item.label}</Text>
          </Pressable>
        ))}
      </View>

      {/* Development Progress Overview (Non-diagnostic disclaimer included!) */}
      <View style={styles.section}>
        <SectionHeader
          title={language === 'bn' ? 'বিকাশ পর্যবেক্ষণ' : 'Development overview'}
          subtitle={
            language === 'bn'
              ? 'দৈনন্দিন নোট — কোনো চিকিৎসা নির্ণয় নয়'
              : 'Parent check-in notes · not a medical diagnosis'
          }
        />

        <View style={[styles.overviewCard, shadow.card]}>
          <View style={styles.overviewTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.overviewTitle}>
                {language === 'bn' ? `${childProfile.name}-এর সাপ্তাহিক রুটিন` : `${childProfile.name}’s routine progress`}
              </Text>
              <Text style={styles.overviewSub}>
                {language === 'bn'
                  ? '৫টি ক্ষেত্র নিয়মিত অনুসরণ করা হচ্ছে'
                  : 'Tracking 5 everyday growth areas calmly'}
              </Text>
            </View>
            <View style={styles.pctBadge}>
              <Text style={styles.pctText}>{Math.round(avgProgress * 100)}%</Text>
            </View>
          </View>
          <ProgressBar progress={avgProgress} color={colors.primary} style={styles.mainBar} />
        </View>

        {/* Individual Category Cards */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryStrip}
        >
          {domains.map((dom) => (
            <Pressable
              key={dom.id}
              onPress={() => setModal({ type: 'domainTip', domainId: dom.id })}
              style={[styles.catCard, shadow.card]}
            >
              <View style={[styles.catIconBox, { backgroundColor: dom.softColor }]}>
                <Ionicons name={DOMAIN_ICON[dom.id] || 'sparkles-outline'} size={19} color={dom.color} />
              </View>
              <Text style={styles.catTitle} numberOfLines={2}>
                {language === 'bn' ? dom.labelBn : dom.labelEn}
              </Text>
              <Text style={styles.catStatus} numberOfLines={1}>
                {language === 'bn' ? dom.statusBn : dom.statusEn}
              </Text>
              <ProgressBar progress={dom.score / 10} color={dom.color} style={styles.catBar} />
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Upcoming Appointment */}
      <View style={styles.section}>
        <SectionHeader
          title={language === 'bn' ? 'আসন্ন অ্যাপয়েন্টমেন্ট' : 'Upcoming appointment'}
          actionLabel={language === 'bn' ? 'সব দেখুন' : 'See all'}
          onAction={() => {
            setCareSubTab('bookings');
            setActiveTab('care');
          }}
        />

        {nextBooking ? (
          <Pressable
            onPress={() => {
              setCareSubTab('bookings');
              setActiveTab('care');
            }}
            style={[styles.apptCard, shadow.card]}
          >
            <View style={styles.apptAccent} />
            <View style={styles.apptBody}>
              <View style={styles.apptMetaRow}>
                <Text style={styles.apptSlot}>{nextBooking.slotLabel}</Text>
                <StatusChip
                  label={nextBooking.status === 'confirmed' ? 'Confirmed' : 'Pending'}
                  tone={nextBooking.status === 'confirmed' ? 'confirmed' : 'pending'}
                />
              </View>
              <Text style={[styles.apptProvider, { fontSize: 15.5 * textScale }]}>
                {nextBooking.providerName}
              </Text>
              <Text style={styles.apptSub} numberOfLines={1}>
                {nextBooking.mode} · {nextBooking.subtitle}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
          </Pressable>
        ) : (
          <Pressable
            onPress={() => {
              setCareSubTab('professionals');
              setActiveTab('care');
            }}
            style={[styles.apptEmpty, shadow.card]}
          >
            <Ionicons name="calendar-outline" size={22} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.apptProvider}>No upcoming visits</Text>
              <Text style={styles.apptSub}>Tap to browse verified doctors & therapists.</Text>
            </View>
          </Pressable>
        )}
      </View>

      {/* Recommended Resources */}
      <View style={styles.section}>
        <SectionHeader
          title={language === 'bn' ? 'প্রস্তাবিত রিসোর্স' : 'Recommended for you'}
          actionLabel={language === 'bn' ? 'ডিসকভার' : 'Discover'}
          onAction={() => {
            setDiscoverSubTab('resources');
            setActiveTab('discover');
          }}
        />

        <Pressable
          onPress={() => setModal({ type: 'videoPlayer', videoId: featuredVideo.id })}
          style={[styles.resourceCard, shadow.card]}
        >
          <View style={[styles.resIcon, { backgroundColor: featuredVideo.softColor }]}>
            <Ionicons name="play" size={18} color={featuredVideo.accentColor} style={{ marginLeft: 2 }} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.resTitle} numberOfLines={1}>
              {language === 'bn' ? featuredVideo.titleBn : featuredVideo.titleEn}
            </Text>
            <Text style={styles.resMeta}>
              Video · {featuredVideo.speaker} · {featuredVideo.duration}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={17} color={colors.textTertiary} />
        </Pressable>

        {featuredGuide ? (
          <Pressable
            onPress={() => setModal({ type: 'resourceDetail', resourceId: featuredGuide.id })}
            style={[styles.resourceCard, shadow.card]}
          >
            <View style={[styles.resIcon, { backgroundColor: featuredGuide.softColor }]}>
              <Ionicons name="document-text-outline" size={18} color={featuredGuide.accentColor} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.resTitle} numberOfLines={1}>
                {language === 'bn' ? featuredGuide.titleBn : featuredGuide.titleEn}
              </Text>
              <Text style={styles.resMeta}>
                Guide · {featuredGuide.category} · {featuredGuide.readTime}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={17} color={colors.textTertiary} />
          </Pressable>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 18,
    gap: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerLeft: {
    flex: 1,
    gap: 4,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  dateText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  greeting: {
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.5,
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primaryMuted,
    marginTop: 4,
  },
  langText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  childCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 12,
  },
  childTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  childAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  childInitials: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  childInfo: {
    flex: 1,
    gap: 2,
  },
  childName: {
    fontWeight: '700',
    color: colors.text,
  },
  childMeta: {
    fontSize: 12.5,
    color: colors.textSecondary,
  },
  manageBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  focusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  switcherRow: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  switchPill: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
  },
  switchPillActive: {
    backgroundColor: colors.primary,
  },
  switchText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  switchTextActive: {
    color: colors.textOnPrimary,
  },
  quickRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  quickBtn: {
    flex: 1,
    alignItems: 'center',
    gap: 7,
  },
  quickIcon: {
    width: '100%',
    height: 54,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
  section: {
    gap: 12,
  },
  overviewCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 15,
    gap: 12,
  },
  overviewTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  overviewTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.text,
  },
  overviewSub: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  pctBadge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  pctText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  mainBar: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surfaceMuted,
  },
  categoryStrip: {
    gap: 10,
    paddingRight: 4,
  },
  catCard: {
    width: 148,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 8,
  },
  catIconBox: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.text,
    lineHeight: 18,
    minHeight: 36,
  },
  catStatus: {
    fontSize: 11.5,
    color: colors.textSecondary,
  },
  catBar: {
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.surfaceMuted,
    marginTop: 2,
  },
  apptCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 15,
    gap: 12,
  },
  apptAccent: {
    width: 4,
    height: 52,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
  apptBody: {
    flex: 1,
    gap: 3,
  },
  apptMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  apptSlot: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  apptProvider: {
    fontWeight: '700',
    color: colors.text,
  },
  apptSub: {
    fontSize: 12.5,
    color: colors.textSecondary,
  },
  apptEmpty: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 12,
  },
  resourceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 13,
    gap: 12,
  },
  resIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  resMeta: {
    fontSize: 12,
    color: colors.textSecondary,
  },
});

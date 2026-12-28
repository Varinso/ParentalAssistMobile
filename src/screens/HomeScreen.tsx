import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { HEALTH_CAMPS } from '../data/mockData';
import { colors, radius, shadow } from '../theme/tokens';

export function HomeScreen() {
  const {
    language,
    toggleLanguage,
    textScale,
    childProfile,
    bookings,
    setActiveTab,
    setCareSubTab,
    setModal,
  } = useApp();
  const insets = useSafeAreaInsets();

  const nextBooking = useMemo(
    () => bookings.find((b) => b.status === 'confirmed' || b.status === 'pending'),
    [bookings]
  );

  const nextCamp = HEALTH_CAMPS[0];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: Math.max(insets.top + 18, 28), paddingBottom: 32 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Calm, minimal top bar */}
      <View style={styles.header}>
        <View>
          <Text style={styles.dateText}>Friday, 25 Dec</Text>
          <Text style={[styles.greeting, { fontSize: 28 * textScale }]}>
            {language === 'bn'
              ? `স্বাগতম, ${childProfile.parentName.split(' ')[0]}`
              : `Good morning, ${childProfile.parentName.split(' ')[0]}`}
          </Text>
        </View>

        <Pressable onPress={toggleLanguage} style={styles.langToggle} hitSlop={8}>
          <Text style={styles.langText}>{language === 'en' ? 'বাংলা' : 'EN'}</Text>
        </Pressable>
      </View>

      {/* Primary Focus: Single Next Appointment Card */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>
          {language === 'bn' ? 'পরবর্তী অ্যাপয়েন্টমেন্ট' : 'Up next'}
        </Text>

        {nextBooking ? (
          <Pressable
            onPress={() => {
              setCareSubTab('bookings');
              setActiveTab('care');
            }}
            style={[styles.nextCard, shadow.card]}
          >
            <View style={styles.accentBar} />
            <View style={styles.nextCardBody}>
              <Text style={styles.nextTime}>{nextBooking.slotLabel} · {nextBooking.mode}</Text>
              <Text style={[styles.nextTitle, { fontSize: 17 * textScale }]}>
                {nextBooking.providerName}
              </Text>
              <Text style={styles.nextSub}>{nextBooking.subtitle}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.inkMuted} />
          </Pressable>
        ) : (
          <Pressable
            onPress={() => {
              setCareSubTab('professionals');
              setActiveTab('care');
            }}
            style={[styles.emptyCard, shadow.card]}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.nextTitle}>No upcoming visits</Text>
              <Text style={styles.nextSub}>Book a verified doctor or therapist anytime.</Text>
            </View>
            <Text style={styles.emptyAction}>Book</Text>
          </Pressable>
        )}
      </View>

      {/* Clean 2x2 Directory (simple, spacious, zero badge clutter) */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>
          {language === 'bn' ? 'কী খুঁজছেন?' : 'What do you need?'}
        </Text>

        <View style={styles.grid}>
          <Pressable
            onPress={() => {
              setCareSubTab('professionals');
              setActiveTab('care');
            }}
            style={[styles.tile, shadow.card]}
          >
            <Ionicons name="medkit-outline" size={22} color={colors.ink} />
            <Text style={styles.tileTitle}>
              {language === 'bn' ? 'ডাক্তার বুকিং' : 'Book a doctor'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setActiveTab('discover')}
            style={[styles.tile, shadow.card]}
          >
            <Ionicons name="map-outline" size={22} color={colors.ink} />
            <Text style={styles.tileTitle}>
              {language === 'bn' ? 'স্কুল ও ক্লিনিক' : 'Find a school'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setCareSubTab('educators');
              setActiveTab('care');
            }}
            style={[styles.tile, shadow.card]}
          >
            <Ionicons name="school-outline" size={22} color={colors.ink} />
            <Text style={styles.tileTitle}>
              {language === 'bn' ? 'শিক্ষক ও কেয়ার' : 'Hire an educator'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setModal({ type: 'composer' })}
            style={[styles.tile, shadow.card]}
          >
            <Ionicons name="chatbubble-outline" size={22} color={colors.ink} />
            <Text style={styles.tileTitle}>
              {language === 'bn' ? 'প্রশ্ন করুন' : 'Ask community'}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Quiet Community Checkup Camp Row */}
      <View style={styles.section}>
        <View style={styles.sectionRow}>
          <Text style={styles.sectionLabel}>
            {language === 'bn' ? 'আসন্ন স্বাস্থ্য ক্যাম্প' : 'Nearby health camp'}
          </Text>
          <Pressable
            onPress={() => {
              setCareSubTab('camps');
              setActiveTab('care');
            }}
            hitSlop={8}
          >
            <Text style={styles.seeAll}>See all</Text>
          </Pressable>
        </View>

        <Pressable
          onPress={() => {
            setCareSubTab('camps');
            setActiveTab('care');
          }}
          style={[styles.campRow, shadow.card]}
        >
          <View style={styles.campDateBox}>
            <Text style={styles.campDay}>02</Text>
            <Text style={styles.campMonth}>JAN</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.campTitle} numberOfLines={1}>
              {language === 'bn' ? nextCamp.titleBn : nextCamp.titleEn}
            </Text>
            <Text style={styles.campMeta}>
              {nextCamp.venue} · ৳{nextCamp.feeBdt}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.inkMuted} />
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  content: {
    paddingHorizontal: 22,
    gap: 28,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  dateText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.inkMuted,
    marginBottom: 4,
  },
  greeting: {
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.6,
  },
  langToggle: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.xs,
    backgroundColor: colors.canvasAlt,
  },
  langText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.ink,
  },
  section: {
    gap: 12,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.inkMuted,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.accentText,
  },
  nextCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    gap: 14,
  },
  accentBar: {
    width: 4,
    height: 46,
    borderRadius: 2,
    backgroundColor: colors.accent,
  },
  nextCardBody: {
    flex: 1,
    gap: 2,
  },
  nextTime: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.accentText,
  },
  nextTitle: {
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.2,
  },
  nextSub: {
    fontSize: 13,
    color: colors.inkMuted,
  },
  emptyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    gap: 12,
  },
  emptyAction: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.accent,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  tile: {
    width: '48%',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 22,
    paddingHorizontal: 18,
    gap: 14,
  },
  tileTitle: {
    fontSize: 14.5,
    fontWeight: '600',
    color: colors.ink,
  },
  campRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 14,
  },
  campDateBox: {
    width: 46,
    height: 46,
    borderRadius: radius.sm,
    backgroundColor: colors.canvasAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  campDay: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
    lineHeight: 18,
  },
  campMonth: {
    fontSize: 9.5,
    fontWeight: '700',
    color: colors.inkMuted,
    letterSpacing: 0.5,
  },
  campTitle: {
    fontSize: 14.5,
    fontWeight: '600',
    color: colors.ink,
  },
  campMeta: {
    fontSize: 12.5,
    color: colors.inkMuted,
    marginTop: 2,
  },
});

import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CONDITION_TAGS, SCHOOLS_CLINICS } from '../data/mockData';
import { ConditionTag, VideoStage } from '../data/types';
import { colors, radius, shadow } from '../theme/tokens';
import { useApp } from '../context/AppContext';
import { SchoolMapCanvas } from '../components/SchoolMapCanvas';
import { UnderlineTabs } from '../components/UnderlineTabs';
import { FadeSlideView } from '../components/FadeSlideView';

export function DiscoverScreen() {
  const { language, videos, setModal, toggleSaveVideo, saveSchoolSearch } = useApp();
  const insets = useSafeAreaInsets();
  const [section, setSection] = useState<'schools' | 'videos'>('schools');

  // Schools state
  const [query, setQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<ConditionTag[]>([]);
  const [selectedPinId, setSelectedPinId] = useState<string | null>('s1');

  // Videos state
  const [stage, setStage] = useState<'all' | VideoStage>('all');

  const filteredSchools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SCHOOLS_CLINICS.filter((s) => {
      if (q && !`${s.area} ${s.city} ${s.name}`.toLowerCase().includes(q)) return false;
      if (selectedTags.length > 0 && !selectedTags.some((tag) => s.conditions.includes(tag))) return false;
      return true;
    });
  }, [query, selectedTags]);

  const visibleVideos = useMemo(
    () => (stage === 'all' ? videos : videos.filter((v) => v.stage === stage)),
    [videos, stage]
  );

  const toggleTag = (tag: ConditionTag) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]));
  };

  return (
    <View style={[styles.screen, { paddingTop: Math.max(insets.top + 16, 24) }]}>
      <View style={styles.top}>
        <Text style={styles.title}>{language === 'bn' ? 'অন্বেষণ করুন' : 'Explore'}</Text>

        {/* Sliding underline tab bar */}
        <UnderlineTabs
          activeKey={section}
          onChange={setSection}
          tabs={[
            { key: 'schools', label: language === 'bn' ? 'স্কুল ও ক্লিনিক' : 'Schools & Clinics' },
            { key: 'videos', label: language === 'bn' ? 'ভিডিও গাইড' : 'Video Guides' },
          ]}
        />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <FadeSlideView transitionKey={section} distance={10} duration={200}>
        {section === 'schools' ? (
          <View style={styles.stack}>
            <View style={styles.searchRow}>
              <View style={styles.searchBox}>
                <Ionicons name="search-outline" size={17} color={colors.inkMuted} />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Area or city (e.g. Dhanmondi)"
                  placeholderTextColor={colors.inkMuted}
                  style={styles.searchInput}
                />
              </View>
              <Pressable
                onPress={() => saveSchoolSearch(query, selectedTags)}
                style={styles.saveIcon}
                accessibilityLabel="Save search"
              >
                <Ionicons name="bookmark-outline" size={18} color={colors.ink} />
              </Pressable>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
              {CONDITION_TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <Pressable
                    key={tag}
                    onPress={() => toggleTag(tag)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && { color: colors.surface }]}>{tag}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <SchoolMapCanvas
              items={filteredSchools}
              selectedId={selectedPinId}
              onSelect={setSelectedPinId}
            />

            <View style={styles.list}>
              {filteredSchools.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => setModal({ type: 'schoolDetail', schoolId: item.id })}
                  style={[styles.rowCard, shadow.card]}
                >
                  <View style={{ flex: 1, gap: 3 }}>
                    <View style={styles.titleLine}>
                      <Text style={styles.rowTitle} numberOfLines={1}>{item.name}</Text>
                      {item.verified ? (
                        <Ionicons name="checkmark-circle" size={15} color={colors.verified} />
                      ) : null}
                    </View>
                    <Text style={styles.rowMeta}>
                      {item.type} · {item.area}, {item.city}
                    </Text>
                    <Text style={styles.rowSub}>
                      {item.conditions.slice(0, 2).join(', ')} · {item.rating.toFixed(1)}★
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.inkMuted} />
                </Pressable>
              ))}
            </View>
          </View>
        ) : (
          <View style={styles.stack}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
              {[
                { key: 'all' as const, label: 'All ages' },
                { key: 'pregnancy' as const, label: 'Pregnancy' },
                { key: '0-4' as const, label: '0–4 yrs' },
                { key: '4-10' as const, label: '4–10 yrs' },
                { key: 'teen' as const, label: 'Teens' },
              ].map((s) => {
                const active = stage === s.key;
                return (
                  <Pressable
                    key={s.key}
                    onPress={() => setStage(s.key)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && { color: colors.surface }]}>{s.label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.list}>
              {visibleVideos.map((v) => (
                <Pressable
                  key={v.id}
                  onPress={() => setModal({ type: 'videoPlayer', videoId: v.id })}
                  style={[styles.videoCard, shadow.card]}
                >
                  <View style={styles.videoThumb}>
                    <Ionicons name="play" size={18} color={colors.surface} style={{ marginLeft: 2 }} />
                  </View>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={styles.rowTitle} numberOfLines={2}>
                      {language === 'bn' ? v.titleBn : v.titleEn}
                    </Text>
                    <Text style={styles.rowMeta}>
                      {v.speaker} · {v.duration}
                    </Text>
                  </View>
                  <Pressable onPress={() => toggleSaveVideo(v.id)} hitSlop={8}>
                    <Ionicons
                      name={v.saved ? 'bookmark' : 'bookmark-outline'}
                      size={18}
                      color={v.saved ? colors.accent : colors.inkMuted}
                    />
                  </Pressable>
                </Pressable>
              ))}
            </View>
          </View>
        )}
        </FadeSlideView>
      </ScrollView>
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
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.6,
    marginBottom: 14,
  },
  tabs: {
    flexDirection: 'row',
    gap: 24,
  },
  tabItem: {
    gap: 9,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.inkMuted,
  },
  tabTextActive: {
    fontWeight: '700',
    color: colors.ink,
  },
  underline: {
    height: 2,
    backgroundColor: colors.ink,
    borderRadius: 1,
  },
  underlineSpace: {
    height: 2,
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 28,
  },
  stack: {
    gap: 16,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 13,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 11,
    fontSize: 14,
    color: colors.ink,
  },
  saveIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipsRow: {
    gap: 8,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.canvasAlt,
  },
  chipActive: {
    backgroundColor: colors.obsidian,
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.inkSoft,
  },
  list: {
    gap: 10,
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 12,
  },
  titleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.ink,
    flexShrink: 1,
  },
  rowMeta: {
    fontSize: 12.5,
    color: colors.inkMuted,
  },
  rowSub: {
    fontSize: 12,
    color: colors.inkSoft,
    marginTop: 2,
  },
  videoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 14,
  },
  videoThumb: {
    width: 56,
    height: 56,
    borderRadius: radius.sm,
    backgroundColor: colors.obsidian,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

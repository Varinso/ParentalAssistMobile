import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { colors, radius } from '../theme/tokens';
import { AppBottomSheet } from './AppBottomSheet';
import { StatusChip } from './StatusChip';

export function ResourceDetailSheet() {
  const { modal, setModal, guides, language, toggleSaveGuide } = useApp();
  if (modal.type !== 'resourceDetail') return null;

  const guide = guides.find((g) => g.id === modal.resourceId);
  if (!guide) return null;

  const close = () => setModal({ type: 'none' });
  const checklist = language === 'bn' ? guide.checklistBn : guide.checklistEn;

  return (
    <AppBottomSheet
      visible
      onClose={close}
      title={language === 'bn' ? guide.titleBn : guide.titleEn}
      subtitle={`${guide.category} · ${guide.readTime}`}
      headerRight={
        <Pressable onPress={() => toggleSaveGuide(guide.id)} hitSlop={8} style={styles.saveBtn}>
          <Ionicons
            name={guide.saved ? 'bookmark' : 'bookmark-outline'}
            size={18}
            color={guide.saved ? colors.primary : colors.textSecondary}
          />
        </Pressable>
      }
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
        <StatusChip label={guide.category} tone="info" />
        <Text style={styles.summary}>{language === 'bn' ? guide.summaryBn : guide.summaryEn}</Text>

        <Text style={styles.sectionTitle}>
          {language === 'bn' ? 'সহজ চেকলিস্ট' : 'Practical checklist'}
        </Text>
        <View style={styles.list}>
          {checklist.map((item, idx) => (
            <View key={idx} style={styles.item}>
              <View style={[styles.num, { backgroundColor: guide.softColor }]}>
                <Text style={[styles.numText, { color: guide.accentColor }]}>{idx + 1}</Text>
              </View>
              <Text style={styles.itemText}>{item}</Text>
            </View>
          ))}
        </View>

        <Button mode="contained" onPress={close} style={styles.btn}>
          {language === 'bn' ? 'সম্পন্ন' : 'Done reading'}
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
    paddingBottom: 8,
  },
  summary: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 21,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    marginTop: 4,
  },
  list: {
    gap: 8,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.surfaceMuted,
    padding: 12,
    borderRadius: radius.sm,
  },
  num: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numText: {
    fontSize: 12,
    fontWeight: '700',
  },
  itemText: {
    flex: 1,
    fontSize: 13.5,
    color: colors.text,
    lineHeight: 19,
  },
  btn: {
    marginTop: 6,
    borderRadius: radius.sm,
  },
});

import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, ProgressBar } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { colors, radius } from '../theme/tokens';
import { AppBottomSheet } from './AppBottomSheet';
import { StatusChip } from './StatusChip';

export function DomainTipSheet() {
  const { modal, setModal, domains, language, setActiveTab, setCareSubTab, setDiscoverSubTab } = useApp();
  if (modal.type !== 'domainTip') return null;

  const dom = domains.find((d) => d.id === modal.domainId);
  if (!dom) return null;

  const close = () => setModal({ type: 'none' });

  const handleAction = () => {
    close();
    if (dom.id === 'speech') {
      setDiscoverSubTab('videos');
      setActiveTab('discover');
    } else if (dom.id === 'motor') {
      setDiscoverSubTab('schools');
      setActiveTab('discover');
    } else if (dom.id === 'social') {
      setActiveTab('community');
    } else if (dom.id === 'nutrition') {
      setDiscoverSubTab('resources');
      setActiveTab('discover');
    } else {
      setCareSubTab('camps');
      setActiveTab('care');
    }
  };

  return (
    <AppBottomSheet
      visible
      onClose={close}
      title={language === 'bn' ? dom.labelBn : dom.labelEn}
      subtitle={language === 'bn' ? dom.statusBn : dom.statusEn}
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
        <View style={styles.progressCard}>
          <View style={styles.rowBetween}>
            <Text style={styles.metricLabel}>
              {language === 'bn' ? 'অভিভাবকের সাপ্তাহিক পর্যবেক্ষণ' : 'Routine check-in indicator'}
            </Text>
            <StatusChip label={`${Math.round(dom.score * 10)}%`} tone="info" />
          </View>
          <ProgressBar progress={dom.score / 10} color={dom.color} style={styles.bar} />
          <Text style={styles.disclaimer}>
            {language === 'bn'
              ? 'এটি কেবল দৈনন্দিন অগ্রগতি দেখার নোট, কোনো চিকিৎসা নির্ণয় নয়।'
              : 'For everyday parenting reflection only — not a medical diagnosis.'}
          </Text>
        </View>

        <Text style={styles.tip}>{language === 'bn' ? dom.tipBn : dom.tipEn}</Text>

        <View style={[styles.actionBox, { backgroundColor: dom.softColor }]}>
          <Ionicons name="bulb-outline" size={18} color={dom.color} />
          <Text style={styles.actionText}>
            {language === 'bn' ? dom.recommendedActionBn : dom.recommendedActionEn}
          </Text>
        </View>

        <View style={styles.btnRow}>
          <Button mode="outlined" onPress={close} style={styles.flexBtn} textColor={colors.text}>
            {language === 'bn' ? 'বন্ধ' : 'Close'}
          </Button>
          <Button mode="contained" onPress={handleAction} style={styles.flexBtn}>
            {language === 'bn' ? 'পরবর্তী ধাপ' : 'Explore tip'}
          </Button>
        </View>
      </ScrollView>
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: 14,
    paddingBottom: 6,
  },
  progressCard: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    padding: 14,
    gap: 8,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  metricLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
  },
  bar: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border,
  },
  disclaimer: {
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 15,
  },
  tip: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 21,
  },
  actionBox: {
    flexDirection: 'row',
    gap: 10,
    padding: 13,
    borderRadius: radius.sm,
    alignItems: 'flex-start',
  },
  actionText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    color: colors.text,
    lineHeight: 19,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  flexBtn: {
    flex: 1,
    borderRadius: radius.sm,
  },
});

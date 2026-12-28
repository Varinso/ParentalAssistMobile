import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { colors, radius } from '../theme/tokens';

export function ProfileScreen() {
  const {
    language,
    setLanguage,
    largeText,
    toggleLargeText,
    childProfile,
    posts,
    videos,
    savedSearches,
    bookings,
    setActiveTab,
    setCareSubTab,
    showToast,
  } = useApp();
  const insets = useSafeAreaInsets();

  const savedCount = posts.filter((p) => p.saved).length + videos.filter((v) => v.saved).length;

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: Math.max(insets.top + 20, 30), paddingBottom: 36 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>{language === 'bn' ? 'সেটিংস' : 'Settings'}</Text>
        <Text style={styles.subtitle}>
          {childProfile.parentName} · {childProfile.name} ({childProfile.ageLabel})
        </Text>

        <View style={styles.rows}>
          <Pressable
            onPress={() => {
              setCareSubTab('bookings');
              setActiveTab('care');
            }}
            style={styles.row}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>My bookings</Text>
              <Text style={styles.rowSub}>{bookings.length} active or past</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.inkOnDarkMuted} />
          </Pressable>

          <View style={styles.hairline} />

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Language</Text>
              <Text style={styles.rowSub}>English or বাংলা</Text>
            </View>
            <View style={styles.langToggle}>
              <Pressable
                onPress={() => setLanguage('en')}
                style={[styles.langBtn, language === 'en' && styles.langBtnActive]}
              >
                <Text style={[styles.langText, language === 'en' && { color: colors.inkOnDark }]}>EN</Text>
              </Pressable>
              <Pressable
                onPress={() => setLanguage('bn')}
                style={[styles.langBtn, language === 'bn' && styles.langBtnActive]}
              >
                <Text style={[styles.langText, language === 'bn' && { color: colors.inkOnDark }]}>বাংলা</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.hairline} />

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Larger text</Text>
              <Text style={styles.rowSub}>Easier reading across screens</Text>
            </View>
            <Switch
              value={largeText}
              onValueChange={toggleLargeText}
              trackColor={{ false: colors.obsidianSoft, true: colors.accent }}
              thumbColor={colors.inkOnDark}
            />
          </View>

          <View style={styles.hairline} />

          <Pressable onPress={() => setActiveTab('discover')} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Saved items</Text>
              <Text style={styles.rowSub}>
                {savedCount} posts & videos · {savedSearches.length} map filters
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.inkOnDarkMuted} />
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Pressable
            onPress={() => showToast('Helpline: +880 9612-000111 (demo)', 'info')}
            style={styles.supportBtn}
          >
            <Text style={styles.supportBtnText}>Contact support</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.obsidian,
  },
  content: {
    paddingHorizontal: 22,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: colors.inkOnDark,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 13.5,
    color: colors.inkOnDarkMuted,
    marginTop: 6,
    marginBottom: 28,
  },
  rows: {
    borderTopWidth: 1,
    borderTopColor: colors.obsidianLine,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 18,
    gap: 12,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.inkOnDark,
  },
  rowSub: {
    fontSize: 12.5,
    color: colors.inkOnDarkMuted,
    marginTop: 3,
  },
  hairline: {
    height: 1,
    backgroundColor: colors.obsidianLine,
  },
  langToggle: {
    flexDirection: 'row',
    backgroundColor: colors.obsidianSoft,
    borderRadius: radius.xs,
    padding: 3,
  },
  langBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  langBtnActive: {
    backgroundColor: colors.accent,
  },
  langText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.inkOnDarkMuted,
  },
  footer: {
    marginTop: 40,
  },
  supportBtn: {
    backgroundColor: colors.accent,
    borderRadius: radius.sm,
    paddingVertical: 15,
    alignItems: 'center',
  },
  supportBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.inkOnDark,
  },
});

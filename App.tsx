import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useApp } from './src/context/AppContext';
import { colors } from './src/theme/tokens';
import { HomeScreen } from './src/screens/HomeScreen';
import { DiscoverScreen } from './src/screens/DiscoverScreen';
import { CareScreen } from './src/screens/CareScreen';
import { CommunityScreen } from './src/screens/CommunityScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { FloatingNavBar } from './src/components/FloatingNavBar';
import { FadeSlideView } from './src/components/FadeSlideView';
import { ToastBanner } from './src/components/ToastBanner';
import { PostComposerModal } from './src/components/PostComposerModal';
import { BookingWizardModal } from './src/components/BookingWizardModal';
import { HireWizardModal } from './src/components/HireWizardModal';
import { VideoPlayerModal } from './src/components/VideoPlayerModal';
import { SchoolDetailModal } from './src/components/SchoolDetailModal';

function AppShell() {
  const { activeTab, setActiveTab } = useApp();

  return (
    <View style={styles.root}>
      <StatusBar style={activeTab === 'profile' ? 'light' : 'dark'} />
      <View style={[styles.frame, { backgroundColor: activeTab === 'profile' ? colors.obsidian : colors.canvas }]}>
        <FadeSlideView transitionKey={activeTab} style={styles.body} distance={8} duration={210}>
          {activeTab === 'home' ? <HomeScreen /> : null}
          {activeTab === 'discover' ? <DiscoverScreen /> : null}
          {activeTab === 'care' ? <CareScreen /> : null}
          {activeTab === 'community' ? <CommunityScreen /> : null}
          {activeTab === 'profile' ? <ProfileScreen /> : null}
        </FadeSlideView>

        <FloatingNavBar activeTab={activeTab} onSelectTab={setActiveTab} />
        <ToastBanner />
      </View>

      <PostComposerModal />
      <BookingWizardModal />
      <HireWizardModal />
      <SchoolDetailModal />
      <VideoPlayerModal />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? '#E5E4DC' : colors.canvas,
    alignItems: 'center',
  },
  frame: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 430 : undefined,
    backgroundColor: colors.canvas,
    position: 'relative',
    overflow: 'hidden',
  },
  body: {
    flex: 1,
  },
});

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  BookingRecord,
  CareSubTab,
  CommunityPost,
  ConditionTag,
  DevelopmentDomain,
  Language,
  ModalRoute,
  PaymentMethod,
  PostMedia,
  PrivacyLevel,
  SavedSchoolSearch,
  TabKey,
  VideoResource,
} from '../data/types';
import {
  INITIAL_BOOKINGS,
  INITIAL_DOMAINS,
  INITIAL_POSTS,
  INITIAL_SAVED_SEARCHES,
  INITIAL_VIDEOS,
} from '../data/mockData';

const STORAGE_KEY = 'parental_assist_state_v1';

interface ChildProfile {
  name: string;
  ageLabel: string;
  city: string;
  parentName: string;
}

interface ToastState {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'warning';
}

interface AppContextValue {
  hydrated: boolean;
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  largeText: boolean;
  toggleLargeText: () => void;
  textScale: number;

  childProfile: ChildProfile;
  setChildProfile: (profile: ChildProfile) => void;

  activeTab: TabKey;
  setActiveTab: (tab: TabKey) => void;
  careSubTab: CareSubTab;
  setCareSubTab: (sub: CareSubTab) => void;
  modal: ModalRoute;
  setModal: (route: ModalRoute) => void;

  domains: DevelopmentDomain[];
  posts: CommunityPost[];
  bookings: BookingRecord[];
  videos: VideoResource[];
  savedSearches: SavedSchoolSearch[];
  toast: ToastState | null;
  showToast: (message: string, tone?: 'success' | 'info' | 'warning') => void;
  dismissToast: () => void;

  // Community actions
  addPost: (input: {
    title: string;
    body: string;
    tag: string;
    privacy: PrivacyLevel;
    hasVoiceNote?: boolean;
    voiceDurationSec?: number;
    media?: PostMedia[];
  }) => void;
  updatePost: (
    postId: string,
    input: { title: string; body: string; tag: string; privacy: PrivacyLevel; media?: PostMedia[] }
  ) => void;
  deletePost: (postId: string) => void;
  toggleLikePost: (postId: string) => void;
  toggleSavePost: (postId: string) => void;
  addReply: (postId: string, text: string) => void;

  // Booking & Hiring actions
  createBooking: (input: {
    kind: 'consultation' | 'hire' | 'camp';
    providerId: string;
    providerName: string;
    subtitle: string;
    mode: BookingRecord['mode'];
    slotLabel: string;
    amountBdt: number;
    paymentMethod: PaymentMethod | 'Camp Subsidized';
  }) => BookingRecord;
  rescheduleBooking: (bookingId: string, newSlot: string) => void;
  cancelBooking: (bookingId: string) => void;

  // Videos
  toggleSaveVideo: (videoId: string) => void;
  markVideoProgress: (videoId: string, progress: number) => void;

  // Saved school searches
  saveSchoolSearch: (area: string, tags: ConditionTag[]) => void;
  removeSavedSearch: (id: string) => void;
}

const DEFAULT_CHILD: ChildProfile = {
  name: 'Ayan',
  ageLabel: '4 yrs · Early Learning',
  city: 'Dhanmondi, Dhaka',
  parentName: 'Tasnia Rahman',
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [language, setLanguageState] = useState<Language>('en');
  const [largeText, setLargeText] = useState(false);
  const [childProfile, setChildProfileState] = useState<ChildProfile>(DEFAULT_CHILD);
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [careSubTab, setCareSubTab] = useState<CareSubTab>('professionals');
  const [modal, setModal] = useState<ModalRoute>({ type: 'none' });

  const [domains] = useState<DevelopmentDomain[]>(INITIAL_DOMAINS);
  const [posts, setPosts] = useState<CommunityPost[]>(INITIAL_POSTS);
  const [bookings, setBookings] = useState<BookingRecord[]>(INITIAL_BOOKINGS);
  const [videos, setVideos] = useState<VideoResource[]>(INITIAL_VIDEOS);
  const [savedSearches, setSavedSearches] = useState<SavedSchoolSearch[]>(INITIAL_SAVED_SEARCHES);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.language === 'en' || parsed.language === 'bn') setLanguageState(parsed.language);
          if (typeof parsed.largeText === 'boolean') setLargeText(parsed.largeText);
          if (parsed.childProfile) setChildProfileState(parsed.childProfile);
          if (Array.isArray(parsed.posts)) setPosts(parsed.posts);
          if (Array.isArray(parsed.bookings)) setBookings(parsed.bookings);
          if (Array.isArray(parsed.videos)) setVideos(parsed.videos);
          if (Array.isArray(parsed.savedSearches)) setSavedSearches(parsed.savedSearches);
        }
      } catch {
        // Fallback to initial mock data cleanly
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const payload = JSON.stringify({
      language,
      largeText,
      childProfile,
      posts,
      bookings,
      videos,
      savedSearches,
    });
    AsyncStorage.setItem(STORAGE_KEY, payload).catch(() => {});
  }, [hydrated, language, largeText, childProfile, posts, bookings, videos, savedSearches]);

  const showToast = useCallback((message: string, tone: 'success' | 'info' | 'warning' = 'success') => {
    const id = Date.now();
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 2800);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const setLanguage = useCallback(
    (lang: Language) => {
      setLanguageState(lang);
      showToast(lang === 'bn' ? 'ভাষা বাংলায় পরিবর্তন করা হয়েছে' : 'Switched language to English', 'info');
    },
    [showToast]
  );

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => {
      const next = prev === 'en' ? 'bn' : 'en';
      showToast(next === 'bn' ? 'ভাষা বাংলায় পরিবর্তন করা হয়েছে' : 'Switched language to English', 'info');
      return next;
    });
  }, [showToast]);

  const toggleLargeText = useCallback(() => {
    setLargeText((prev) => {
      const next = !prev;
      showToast(next ? 'Large text enabled for easier reading' : 'Standard text size restored', 'info');
      return next;
    });
  }, [showToast]);

  const setChildProfile = useCallback(
    (profile: ChildProfile) => {
      setChildProfileState(profile);
      showToast('Profile updated', 'success');
    },
    [showToast]
  );

  const addPost = useCallback(
    (input: {
      title: string;
      body: string;
      tag: string;
      privacy: PrivacyLevel;
      hasVoiceNote?: boolean;
      voiceDurationSec?: number;
      media?: PostMedia[];
    }) => {
      const newPost: CommunityPost = {
        id: `p_${Date.now()}`,
        authorName: input.privacy === 'anonymous' ? 'Anonymous Parent' : childProfile.parentName,
        authorBadge: 'You',
        isOwn: true,
        privacy: input.privacy,
        status: 'posted',
        tag: input.tag || 'General',
        title: input.title.trim(),
        body: input.body.trim(),
        hasVoiceNote: input.hasVoiceNote,
        voiceDurationSec: input.voiceDurationSec,
        media: input.media && input.media.length > 0 ? input.media : undefined,
        likes: 0,
        likedByMe: false,
        saved: false,
        createdAt: 'Just now',
        replies: [],
      };
      setPosts((prev) => [newPost, ...prev]);
      showToast('Post shared', 'success');
    },
    [childProfile.parentName, showToast]
  );

  const updatePost = useCallback(
    (
      postId: string,
      input: { title: string; body: string; tag: string; privacy: PrivacyLevel; media?: PostMedia[] }
    ) => {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                title: input.title.trim(),
                body: input.body.trim(),
                tag: input.tag,
                privacy: input.privacy,
                media: input.media && input.media.length > 0 ? input.media : undefined,
                authorName: input.privacy === 'anonymous' ? 'Anonymous Parent' : childProfile.parentName,
              }
            : p
        )
      );
      showToast('Post updated', 'success');
    },
    [childProfile.parentName, showToast]
  );

  const deletePost = useCallback(
    (postId: string) => {
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      showToast('Post deleted', 'warning');
    },
    [showToast]
  );

  const toggleLikePost = useCallback((postId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              likedByMe: !p.likedByMe,
              likes: p.likedByMe ? Math.max(0, p.likes - 1) : p.likes + 1,
            }
          : p
      )
    );
  }, []);

  const toggleSavePost = useCallback(
    (postId: string) => {
      setPosts((prev) =>
        prev.map((p) => {
          if (p.id !== postId) return p;
          const next = !p.saved;
          showToast(next ? 'Saved to bookmarks' : 'Removed from bookmarks', 'info');
          return { ...p, saved: next };
        })
      );
    },
    [showToast]
  );

  const addReply = useCallback(
    (postId: string, text: string) => {
      if (!text.trim()) return;
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                status: p.status === 'posted' ? 'answered' : p.status,
                replies: [
                  ...p.replies,
                  {
                    id: `r_${Date.now()}`,
                    authorName: childProfile.parentName,
                    authorRole: 'parent',
                    text: text.trim(),
                    createdAt: 'Just now',
                  },
                ],
              }
            : p
        )
      );
      showToast('Reply added to thread', 'success');
    },
    [childProfile.parentName, showToast]
  );

  const createBooking = useCallback(
    (input: {
      kind: 'consultation' | 'hire' | 'camp';
      providerId: string;
      providerName: string;
      subtitle: string;
      mode: BookingRecord['mode'];
      slotLabel: string;
      amountBdt: number;
      paymentMethod: PaymentMethod | 'Camp Subsidized';
    }): BookingRecord => {
      const codePrefix = input.kind === 'consultation' ? 'BK' : input.kind === 'hire' ? 'HR' : 'CP';
      const record: BookingRecord = {
        id: `${codePrefix}-${Math.floor(3000 + Math.random() * 6999)}`,
        ...input,
        status: input.kind === 'hire' ? 'pending' : 'confirmed',
        createdAt: 'Today',
      };
      setBookings((prev) => [record, ...prev]);
      showToast(
        input.kind === 'hire'
          ? `Hiring request sent · ${record.id}`
          : `Confirmed · Receipt ${record.id}`,
        'success'
      );
      return record;
    },
    [showToast]
  );

  const rescheduleBooking = useCallback(
    (bookingId: string, newSlot: string) => {
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, slotLabel: newSlot, status: 'confirmed' } : b))
      );
      showToast(`Rescheduled to ${newSlot}`, 'success');
    },
    [showToast]
  );

  const cancelBooking = useCallback(
    (bookingId: string) => {
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b))
      );
      showToast('Booking cancelled (refundable per window)', 'warning');
    },
    [showToast]
  );

  const toggleSaveVideo = useCallback(
    (videoId: string) => {
      setVideos((prev) =>
        prev.map((v) => {
          if (v.id !== videoId) return v;
          const next = !v.saved;
          showToast(next ? 'Video bookmarked' : 'Bookmark removed', 'info');
          return { ...v, saved: next };
        })
      );
    },
    [showToast]
  );

  const markVideoProgress = useCallback((videoId: string, progress: number) => {
    setVideos((prev) =>
      prev.map((v) => (v.id === videoId ? { ...v, progress: Math.max(v.progress, progress) } : v))
    );
  }, []);

  const saveSchoolSearch = useCallback(
    (area: string, tags: ConditionTag[]) => {
      const cleanArea = area.trim() || 'All Bangladesh';
      const label = tags.length > 0 ? `${cleanArea} · ${tags.join(', ')}` : cleanArea;
      const item: SavedSchoolSearch = {
        id: `ss_${Date.now()}`,
        label,
        area: area.trim(),
        tags,
        createdAt: 'Just now',
      };
      setSavedSearches((prev) => [item, ...prev.slice(0, 7)]);
      showToast('Search filter saved', 'success');
    },
    [showToast]
  );

  const removeSavedSearch = useCallback(
    (id: string) => {
      setSavedSearches((prev) => prev.filter((s) => s.id !== id));
      showToast('Saved search removed', 'info');
    },
    [showToast]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      hydrated,
      language,
      setLanguage,
      toggleLanguage,
      largeText,
      toggleLargeText,
      textScale: largeText ? 1.14 : 1,
      childProfile,
      setChildProfile,
      activeTab,
      setActiveTab,
      careSubTab,
      setCareSubTab,
      modal,
      setModal,
      domains,
      posts,
      bookings,
      videos,
      savedSearches,
      toast,
      showToast,
      dismissToast,
      addPost,
      updatePost,
      deletePost,
      toggleLikePost,
      toggleSavePost,
      addReply,
      createBooking,
      rescheduleBooking,
      cancelBooking,
      toggleSaveVideo,
      markVideoProgress,
      saveSchoolSearch,
      removeSavedSearch,
    }),
    [
      hydrated,
      language,
      setLanguage,
      toggleLanguage,
      largeText,
      toggleLargeText,
      childProfile,
      setChildProfile,
      activeTab,
      careSubTab,
      modal,
      domains,
      posts,
      bookings,
      videos,
      savedSearches,
      toast,
      showToast,
      dismissToast,
      addPost,
      updatePost,
      deletePost,
      toggleLikePost,
      toggleSavePost,
      addReply,
      createBooking,
      rescheduleBooking,
      cancelBooking,
      toggleSaveVideo,
      markVideoProgress,
      saveSchoolSearch,
      removeSavedSearch,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

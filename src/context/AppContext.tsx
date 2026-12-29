import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  BookingRecord,
  CareSubTab,
  ChildProfile,
  CommunityPost,
  ConditionTag,
  DevelopmentDomain,
  DevelopmentGuide,
  DiscoverSubTab,
  Language,
  ModalRoute,
  NotificationPrefs,
  ParentProfile,
  PaymentMethod,
  PlannedEvent,
  PostMedia,
  PrivacyLevel,
  PrivacyPrefs,
  SavedSchoolSearch,
  TabKey,
  VideoResource,
} from '../data/types';
import {
  INITIAL_BOOKINGS,
  INITIAL_CHILDREN,
  INITIAL_DOMAINS,
  INITIAL_EVENTS,
  INITIAL_GUIDES,
  INITIAL_PARENT,
  INITIAL_POSTS,
  INITIAL_SAVED_SEARCHES,
  INITIAL_VIDEOS,
} from '../data/mockData';

const STORAGE_KEY = 'parental_assist_state_v2';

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

  parentProfile: ParentProfile;
  updateParentProfile: (patch: Partial<ParentProfile>) => void;
  childrenProfiles: ChildProfile[];
  activeChildId: string;
  setActiveChildId: (id: string) => void;
  childProfile: ChildProfile;
  addChildProfile: (input: { name: string; ageLabel: string; focus: string }) => void;

  notificationPrefs: NotificationPrefs;
  toggleNotificationPref: (key: keyof NotificationPrefs) => void;
  privacyPrefs: PrivacyPrefs;
  updatePrivacyPrefs: (patch: Partial<PrivacyPrefs>) => void;

  activeTab: TabKey;
  setActiveTab: (tab: TabKey) => void;
  discoverSubTab: DiscoverSubTab;
  setDiscoverSubTab: (sub: DiscoverSubTab) => void;
  careSubTab: CareSubTab;
  setCareSubTab: (sub: CareSubTab) => void;
  modal: ModalRoute;
  setModal: (route: ModalRoute) => void;

  domains: DevelopmentDomain[];
  guides: DevelopmentGuide[];
  events: PlannedEvent[];
  posts: CommunityPost[];
  bookings: BookingRecord[];
  videos: VideoResource[];
  savedSearches: SavedSchoolSearch[];
  savedSchoolIds: string[];
  toggleSaveSchool: (schoolId: string) => void;
  toggleSaveGuide: (guideId: string) => void;
  toggleRsvpEvent: (eventId: string) => void;

  toast: ToastState | null;
  showToast: (message: string, tone?: 'success' | 'info' | 'warning') => void;
  dismissToast: () => void;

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

  toggleSaveVideo: (videoId: string) => void;
  markVideoProgress: (videoId: string, progress: number) => void;

  saveSchoolSearch: (area: string, tags: ConditionTag[]) => void;
  removeSavedSearch: (id: string) => void;
}

const DEFAULT_NOTIF_PREFS: NotificationPrefs = {
  appointments: true,
  communityReplies: true,
  healthCamps: true,
  weeklyTips: false,
};

const DEFAULT_PRIVACY_PREFS: PrivacyPrefs = {
  defaultPostPrivacy: 'public',
  hidePhoneFromProviders: true,
  allowCommunityMessages: true,
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [language, setLanguageState] = useState<Language>('en');
  const [largeText, setLargeText] = useState(false);

  const [parentProfile, setParentProfile] = useState<ParentProfile>(INITIAL_PARENT);
  const [childrenProfiles, setChildrenProfiles] = useState<ChildProfile[]>(INITIAL_CHILDREN);
  const [activeChildId, setActiveChildId] = useState<string>(INITIAL_CHILDREN[0].id);

  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPrefs>(DEFAULT_NOTIF_PREFS);
  const [privacyPrefs, setPrivacyPrefs] = useState<PrivacyPrefs>(DEFAULT_PRIVACY_PREFS);

  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [discoverSubTab, setDiscoverSubTab] = useState<DiscoverSubTab>('schools');
  const [careSubTab, setCareSubTab] = useState<CareSubTab>('professionals');
  const [modal, setModal] = useState<ModalRoute>({ type: 'none' });

  const [domains] = useState<DevelopmentDomain[]>(INITIAL_DOMAINS);
  const [guides, setGuides] = useState<DevelopmentGuide[]>(INITIAL_GUIDES);
  const [events, setEvents] = useState<PlannedEvent[]>(INITIAL_EVENTS);
  const [posts, setPosts] = useState<CommunityPost[]>(INITIAL_POSTS);
  const [bookings, setBookings] = useState<BookingRecord[]>(INITIAL_BOOKINGS);
  const [videos, setVideos] = useState<VideoResource[]>(INITIAL_VIDEOS);
  const [savedSearches, setSavedSearches] = useState<SavedSchoolSearch[]>(INITIAL_SAVED_SEARCHES);
  const [savedSchoolIds, setSavedSchoolIds] = useState<string[]>(['s1']);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.language === 'en' || parsed.language === 'bn') setLanguageState(parsed.language);
          if (typeof parsed.largeText === 'boolean') setLargeText(parsed.largeText);
          if (parsed.parentProfile) setParentProfile(parsed.parentProfile);
          if (Array.isArray(parsed.childrenProfiles) && parsed.childrenProfiles.length > 0) {
            setChildrenProfiles(parsed.childrenProfiles);
          }
          if (typeof parsed.activeChildId === 'string') setActiveChildId(parsed.activeChildId);
          if (parsed.notificationPrefs) setNotificationPrefs(parsed.notificationPrefs);
          if (parsed.privacyPrefs) setPrivacyPrefs(parsed.privacyPrefs);
          if (Array.isArray(parsed.posts)) setPosts(parsed.posts);
          if (Array.isArray(parsed.bookings)) setBookings(parsed.bookings);
          if (Array.isArray(parsed.videos)) setVideos(parsed.videos);
          if (Array.isArray(parsed.guides)) setGuides(parsed.guides);
          if (Array.isArray(parsed.events)) setEvents(parsed.events);
          if (Array.isArray(parsed.savedSearches)) setSavedSearches(parsed.savedSearches);
          if (Array.isArray(parsed.savedSchoolIds)) setSavedSchoolIds(parsed.savedSchoolIds);
        }
      } catch {
        // Fallback silently to initial mock data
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
      parentProfile,
      childrenProfiles,
      activeChildId,
      notificationPrefs,
      privacyPrefs,
      posts,
      bookings,
      videos,
      guides,
      events,
      savedSearches,
      savedSchoolIds,
    });
    AsyncStorage.setItem(STORAGE_KEY, payload).catch(() => {});
  }, [
    hydrated,
    language,
    largeText,
    parentProfile,
    childrenProfiles,
    activeChildId,
    notificationPrefs,
    privacyPrefs,
    posts,
    bookings,
    videos,
    guides,
    events,
    savedSearches,
    savedSchoolIds,
  ]);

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
      showToast(next ? 'Larger text enabled' : 'Standard text size restored', 'info');
      return next;
    });
  }, [showToast]);

  const updateParentProfile = useCallback(
    (patch: Partial<ParentProfile>) => {
      setParentProfile((prev) => ({ ...prev, ...patch }));
      showToast('Profile saved locally', 'success');
    },
    [showToast]
  );

  const addChildProfile = useCallback(
    (input: { name: string; ageLabel: string; focus: string }) => {
      const cleanName = input.name.trim();
      if (!cleanName) return;
      const newChild: ChildProfile = {
        id: `ch_${Date.now()}`,
        name: cleanName,
        ageLabel: input.ageLabel.trim() || 'Early Learning',
        dobLabel: 'Added locally',
        focusAreas: input.focus
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        city: parentProfile.city,
        avatarInitials: cleanName.slice(0, 2).toUpperCase(),
        avatarBg: '#E2E6FA',
      };
      setChildrenProfiles((prev) => [...prev, newChild]);
      setActiveChildId(newChild.id);
      showToast(`Added ${cleanName}'s profile`, 'success');
    },
    [parentProfile.city, showToast]
  );

  const toggleNotificationPref = useCallback((key: keyof NotificationPrefs) => {
    setNotificationPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const updatePrivacyPrefs = useCallback(
    (patch: Partial<PrivacyPrefs>) => {
      setPrivacyPrefs((prev) => ({ ...prev, ...patch }));
      showToast('Privacy settings updated', 'info');
    },
    [showToast]
  );

  const childProfile = useMemo(
    () => childrenProfiles.find((c) => c.id === activeChildId) || childrenProfiles[0],
    [childrenProfiles, activeChildId]
  );

  const toggleSaveSchool = useCallback(
    (schoolId: string) => {
      setSavedSchoolIds((prev) => {
        const exists = prev.includes(schoolId);
        showToast(exists ? 'Removed from saved places' : 'School saved', 'info');
        return exists ? prev.filter((id) => id !== schoolId) : [schoolId, ...prev];
      });
    },
    [showToast]
  );

  const toggleSaveGuide = useCallback(
    (guideId: string) => {
      setGuides((prev) =>
        prev.map((g) => {
          if (g.id !== guideId) return g;
          const next = !g.saved;
          showToast(next ? 'Guide saved' : 'Guide removed', 'info');
          return { ...g, saved: next };
        })
      );
    },
    [showToast]
  );

  const toggleRsvpEvent = useCallback(
    (eventId: string) => {
      setEvents((prev) =>
        prev.map((ev) => {
          if (ev.id !== eventId) return ev;
          const next = !ev.rsvped;
          showToast(next ? `RSVP confirmed for ${ev.titleEn}` : 'RSVP cancelled', next ? 'success' : 'warning');
          return { ...ev, rsvped: next };
        })
      );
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
        authorName: input.privacy === 'anonymous' ? 'Anonymous Parent' : parentProfile.name,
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
    [parentProfile.name, showToast]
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
                authorName: input.privacy === 'anonymous' ? 'Anonymous Parent' : parentProfile.name,
              }
            : p
        )
      );
      showToast('Post updated', 'success');
    },
    [parentProfile.name, showToast]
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
          showToast(next ? 'Post saved' : 'Removed from saved', 'info');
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
                    authorName: parentProfile.name,
                    authorRole: 'parent',
                    text: text.trim(),
                    createdAt: 'Just now',
                  },
                ],
              }
            : p
        )
      );
      showToast('Reply posted', 'success');
    },
    [parentProfile.name, showToast]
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
        input.kind === 'hire' ? `Request sent · ${record.id}` : `Confirmed · ${record.id}`,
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
      showToast('Booking cancelled', 'warning');
    },
    [showToast]
  );

  const toggleSaveVideo = useCallback(
    (videoId: string) => {
      setVideos((prev) =>
        prev.map((v) => {
          if (v.id !== videoId) return v;
          const next = !v.saved;
          showToast(next ? 'Video saved' : 'Removed from saved', 'info');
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
      textScale: largeText ? 1.13 : 1,
      parentProfile,
      updateParentProfile,
      childrenProfiles,
      activeChildId,
      setActiveChildId,
      childProfile,
      addChildProfile,
      notificationPrefs,
      toggleNotificationPref,
      privacyPrefs,
      updatePrivacyPrefs,
      activeTab,
      setActiveTab,
      discoverSubTab,
      setDiscoverSubTab,
      careSubTab,
      setCareSubTab,
      modal,
      setModal,
      domains,
      guides,
      events,
      posts,
      bookings,
      videos,
      savedSearches,
      savedSchoolIds,
      toggleSaveSchool,
      toggleSaveGuide,
      toggleRsvpEvent,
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
      parentProfile,
      updateParentProfile,
      childrenProfiles,
      activeChildId,
      childProfile,
      addChildProfile,
      notificationPrefs,
      toggleNotificationPref,
      privacyPrefs,
      updatePrivacyPrefs,
      activeTab,
      discoverSubTab,
      careSubTab,
      modal,
      domains,
      guides,
      events,
      posts,
      bookings,
      videos,
      savedSearches,
      savedSchoolIds,
      toggleSaveSchool,
      toggleSaveGuide,
      toggleRsvpEvent,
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

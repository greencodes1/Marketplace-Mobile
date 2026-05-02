import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IntentBadge } from "@/components/IntentBadge";
import { VerificationBadge } from "@/components/VerificationBadge";
import { MOCK_PROFILES, MockProfile } from "@/data/mockProfiles";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const { width: SW } = Dimensions.get("window");
const SWIPE_THRESHOLD = SW * 0.3;
const TUTORIAL_KEY = "abroad_swipe_tutorial_v1";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "marriage", label: "Marriage" },
  { value: "long-term", label: "Long-term" },
  { value: "dating", label: "Dating" },
  { value: "friendship", label: "Friendship" },
];

// ─────────────────────────────────────────────
//  Swipe Tutorial Overlay
// ─────────────────────────────────────────────
function SwipeTutorialOverlay({ onDismiss }: { onDismiss: () => void }) {
  const colors = useColors();
  const handX = useRef(new Animated.Value(0)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.94)).current;

  const likeOpacity = handX.interpolate({
    inputRange: [10, 55],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });
  const passOpacity = handX.interpolate({
    inputRange: [-55, -10],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });
  const cardTilt = handX.interpolate({
    inputRange: [-70, 0, 70],
    outputRange: ["-4deg", "0deg", "4deg"],
    extrapolate: "clamp",
  });

  useEffect(() => {
    // Fade + scale in
    Animated.parallel([
      Animated.timing(overlayOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(cardScale, {
        toValue: 1,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start();

    // Hand gesture loop: right → back → left → back
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(600),
        // slide right (like)
        Animated.timing(handX, {
          toValue: 70,
          duration: 550,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(handX, {
          toValue: 0,
          duration: 350,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.delay(500),
        // slide left (pass)
        Animated.timing(handX, {
          toValue: -70,
          duration: 550,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(handX, {
          toValue: 0,
          duration: 350,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.delay(300),
      ])
    );
    loop.start();

    // Auto-dismiss after 6 s
    const t = setTimeout(onDismiss, 6000);
    return () => {
      loop.stop();
      clearTimeout(t);
    };
  }, []);

  return (
    <Animated.View
      style={[styles.tutorialWrap, { opacity: overlayOpacity }]}
    >
      {/* Tap-anywhere backdrop to dismiss */}
      <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss} />

      {/* Tutorial card */}
      <Animated.View
        style={[
          styles.tutorialPanel,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            transform: [{ scale: cardScale }],
          },
        ]}
      >
        {/* Mock card that tilts with the hand */}
        <Animated.View
          style={[
            styles.mockCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              transform: [{ rotate: cardTilt }, { translateX: handX }],
            },
          ]}
        >
          {/* PASS label */}
          <Animated.View style={[styles.mockLabel, styles.mockLabelLeft, { opacity: passOpacity }]}>
            <Text style={styles.mockLabelTextPass}>PASS</Text>
          </Animated.View>

          {/* Mock card content — matches new card layout */}
          <View style={styles.mockCardInner}>
            <View style={[styles.mockAvatar, { backgroundColor: "#A03060" }]}>
              <Text style={styles.mockAvatarText}>AM</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.mockName, { color: colors.foreground }]}>Amara, 27</Text>
              <Text style={[styles.mockOcc, { color: colors.mutedForeground }]}>Software Engineer</Text>
              <View style={[styles.mockCorridorRow, { backgroundColor: colors.secondary }]}>
                <Text style={[styles.mockCorridorText, { color: colors.foreground }]}>Lagos → New York</Text>
              </View>
            </View>
          </View>

          {/* LIKE label */}
          <Animated.View style={[styles.mockLabel, styles.mockLabelRight, { opacity: likeOpacity }]}>
            <Text style={styles.mockLabelTextLike}>LIKE</Text>
          </Animated.View>
        </Animated.View>

        {/* Animated hand */}
        <Animated.View
          style={[styles.handWrap, { transform: [{ translateX: handX }] }]}
        >
          <Text style={styles.handEmoji}>👆</Text>
        </Animated.View>

        {/* Instruction text */}
        <View style={styles.tutorialTextBlock}>
          <Text style={[styles.tutorialTitle, { color: colors.foreground }]}>
            Swipe to browse profiles
          </Text>
          <View style={styles.tutorialRows}>
            <View style={styles.tutorialRow}>
              <View style={[styles.tutorialDot, { backgroundColor: "#C4526A" }]} />
              <Text style={[styles.tutorialRowText, { color: colors.mutedForeground }]}>
                <Text style={{ color: "#C4526A", fontFamily: "Nunito_600SemiBold" }}>
                  Swipe right{" "}
                </Text>
                to like — completely free
              </Text>
            </View>
            <View style={styles.tutorialRow}>
              <View style={[styles.tutorialDot, { backgroundColor: "#999" }]} />
              <Text style={[styles.tutorialRowText, { color: colors.mutedForeground }]}>
                <Text style={{ color: colors.foreground, fontFamily: "Nunito_600SemiBold" }}>
                  Swipe left{" "}
                </Text>
                to pass — also free
              </Text>
            </View>
            <View style={styles.tutorialRow}>
              <View style={[styles.tutorialDot, { backgroundColor: "#D4A040" }]} />
              <Text style={[styles.tutorialRowText, { color: colors.mutedForeground }]}>
                <Text style={{ color: "#D4A040", fontFamily: "Nunito_600SemiBold" }}>
                  Tap a card{" "}
                </Text>
                to view their full profile
              </Text>
            </View>
            <View style={styles.tutorialRow}>
              <View style={[styles.tutorialDot, { backgroundColor: "#D4A040" }]} />
              <Text style={[styles.tutorialRowText, { color: colors.mutedForeground }]}>
                <Text style={{ color: "#D4A040", fontFamily: "Nunito_600SemiBold" }}>
                  ⚡ Zap{" "}
                </Text>
                sends a priority request with credits
              </Text>
            </View>
          </View>
        </View>

        {/* Dismiss button */}
        <Pressable
          onPress={onDismiss}
          style={[styles.tutorialBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.tutorialBtnText, { color: colors.primaryForeground }]}>
            Got it, let me browse
          </Text>
          <Feather name="arrow-right" size={15} color={colors.primaryForeground} />
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

// ─────────────────────────────────────────────
//  Feed card — bulletproof swipe implementation
// ─────────────────────────────────────────────
interface FeedCardProps {
  profile: MockProfile;
  onLike: () => void;
  onPass: () => void;
  onPress: () => void;
}

function FeedCard({ profile, onLike, onPass, onPress }: FeedCardProps) {
  const colors = useColors();
  const pan = useRef(new Animated.Value(0)).current;
  const touchStartRef = useRef({ x: 0, y: 0, t: 0 });

  // FIX 1 — Callback refs: PanResponder is created once but these always
  // point to the latest props, eliminating the stale-closure bug entirely.
  const onLikeRef = useRef(onLike);
  const onPassRef = useRef(onPass);
  const onPressRef = useRef(onPress);
  useEffect(() => { onLikeRef.current = onLike; }, [onLike]);
  useEffect(() => { onPassRef.current = onPass; }, [onPass]);
  useEffect(() => { onPressRef.current = onPress; }, [onPress]);

  // FIX 2 — Animation lock: prevents the button tap and the gesture from
  // both firing the same callback, and blocks new gestures mid-animation.
  const isAnimatingRef = useRef(false);

  // FIX 3 — Cleanup on unmount: stops any in-flight animation so it can't
  // call setState on an unmounted card.
  useEffect(() => {
    return () => {
      pan.stopAnimation();
    };
  }, [pan]);

  // Shared spring-back used by both release and terminate handlers.
  const springBack = useRef(() => {
    Animated.spring(pan, {
      toValue: 0,
      useNativeDriver: false,
      friction: 7,
      tension: 85,
    }).start(() => {
      isAnimatingRef.current = false;
    });
  }).current;

  // Shared outward-swipe logic called from both gesture and buttons.
  const commitLike = useRef(() => {
    if (isAnimatingRef.current) return;
    isAnimatingRef.current = true;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Animated.timing(pan, {
      toValue: SW * 1.5,
      duration: 200,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        onLikeRef.current();
      } else {
        // Interrupted (e.g. fast unmount) — reset cleanly.
        pan.setValue(0);
        isAnimatingRef.current = false;
      }
    });
  }).current;

  const commitPass = useRef(() => {
    if (isAnimatingRef.current) return;
    isAnimatingRef.current = true;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.timing(pan, {
      toValue: -SW * 1.5,
      duration: 200,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        onPassRef.current();
      } else {
        pan.setValue(0);
        isAnimatingRef.current = false;
      }
    });
  }).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,

      // Only capture clearly horizontal moves; never block vertical scroll.
      onMoveShouldSetPanResponder: (_, g) => {
        if (isAnimatingRef.current) return false;
        return Math.abs(g.dx) > Math.abs(g.dy) * 1.5 && Math.abs(g.dx) > 10;
      },

      onPanResponderGrant: (e) => {
        // Stop any spring-back already in progress before starting new drag.
        pan.stopAnimation();
        isAnimatingRef.current = false;
        touchStartRef.current = {
          x: e.nativeEvent.pageX,
          y: e.nativeEvent.pageY,
          t: Date.now(),
        };
      },

      onPanResponderMove: Animated.event([null, { dx: pan }], {
        useNativeDriver: false,
      }),

      onPanResponderRelease: (_, g) => {
        if (isAnimatingRef.current) return;

        const elapsed = Date.now() - touchStartRef.current.t;
        // Tight tap window: tiny movement, short time.
        const isTap = Math.abs(g.dx) < 6 && Math.abs(g.dy) < 6 && elapsed < 220;

        if (isTap) {
          pan.setValue(0);
          onPressRef.current();
          return;
        }

        // FIX 4 — Velocity threshold: a fast flick registers even if the
        // finger didn't travel the full SWIPE_THRESHOLD distance.
        const isFlickRight = g.vx > 0.6 && g.dx > 30;
        const isFlickLeft  = g.vx < -0.6 && g.dx < -30;

        if (g.dx > SWIPE_THRESHOLD || isFlickRight) {
          commitLike();
        } else if (g.dx < -SWIPE_THRESHOLD || isFlickLeft) {
          commitPass();
        } else {
          springBack();
        }
      },

      // FIX 5 — Terminate handler: if the ScrollView or another responder
      // steals the gesture mid-swipe, snap the card back instead of freezing.
      onPanResponderTerminate: () => {
        if (!isAnimatingRef.current) {
          springBack();
        }
      },

      // Don't yield the gesture once we've claimed it.
      onPanResponderTerminationRequest: () => false,
    })
  ).current;

  const rotate = pan.interpolate({
    inputRange: [-SW / 2, 0, SW / 2],
    outputRange: ["-3deg", "0deg", "3deg"],
    extrapolate: "clamp",
  });

  const likeOpacity = pan.interpolate({
    inputRange: [16, SWIPE_THRESHOLD * 0.55],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  const passOpacity = pan.interpolate({
    inputRange: [-SWIPE_THRESHOLD * 0.55, -16],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });

  const [originCity] = profile.corridor.split("→");
  const destCity = profile.corridor.split("→")[1]?.trim() ?? "";

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          shadowColor: "#000",
          transform: [{ translateX: pan }, { rotate }],
        },
      ]}
    >
      {/* Top: avatar + name + verification */}
      <View style={styles.cardTop}>
        <View style={[styles.avatarCircle, { backgroundColor: profile.avatarColor }]}>
          <Text style={styles.avatarInitials}>{profile.initials}</Text>
        </View>
        <View style={styles.cardTopMeta}>
          <View style={styles.nameRow}>
            <Text style={[styles.cardName, { color: colors.foreground }]} numberOfLines={1}>
              {profile.name}, {profile.age}
            </Text>
            <VerificationBadge level={profile.verificationLevel} compact />
          </View>
          <Text style={[styles.cardOccupation, { color: colors.mutedForeground }]} numberOfLines={1}>
            {profile.occupation}
          </Text>
        </View>
      </View>

      {/* Corridor path */}
      <View style={[styles.corridorRow, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
        <Text style={[styles.corridorCity, { color: colors.foreground }]} numberOfLines={1}>
          {originCity.trim()}
        </Text>
        <Feather name="arrow-right" size={13} color={colors.primary} />
        <Text style={[styles.corridorCity, { color: colors.foreground }]} numberOfLines={1}>
          {destCity}
        </Text>
      </View>

      {/* Badges */}
      <View style={styles.badgeRow}>
        <IntentBadge intent={profile.intent} />
        {profile.religion ? (
          <View style={[styles.chip, { backgroundColor: colors.muted }]}>
            <Text style={[styles.chipText, { color: colors.mutedForeground }]}>
              {profile.religion}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Bio */}
      <Text style={[styles.cardBio, { color: colors.mutedForeground }]} numberOfLines={2}>
        {profile.bio}
      </Text>

      {/* Divider */}
      <View style={[styles.cardDivider, { backgroundColor: colors.border }]} />

      {/* Actions */}
      <View style={styles.cardActions}>
        <Pressable
          onPress={(e) => { e.stopPropagation?.(); commitPass(); }}
          style={[styles.passBtn, { borderColor: colors.border }]}
        >
          <Feather name="x" size={18} color={colors.mutedForeground} />
        </Pressable>
        <Pressable
          onPress={(e) => { e.stopPropagation?.(); commitLike(); }}
          style={[styles.likeBtn, { backgroundColor: colors.primary }]}
        >
          <Feather name="heart" size={16} color="#FFFFFF" />
          <Text style={styles.likeBtnText}>Like — Free</Text>
        </Pressable>
        <Pressable
          onPress={(e) => { e.stopPropagation?.(); router.push(`/request/${profile.id}`); }}
          style={[styles.zapBtn, { backgroundColor: "#FFF8EC", borderColor: "#F0D88A" }]}
        >
          <Feather name="zap" size={16} color="#D4A040" />
        </Pressable>
      </View>

      {/* Swipe overlays */}
      <Animated.View
        pointerEvents="none"
        style={[styles.swipeOverlay, { backgroundColor: "rgba(196,82,106,0.08)", opacity: likeOpacity }]}
      >
        <View style={[styles.swipeLabelBox, { borderColor: "#C4526A" }]}>
          <Text style={[styles.swipeLabelText, { color: "#C4526A" }]}>LIKE</Text>
        </View>
      </Animated.View>
      <Animated.View
        pointerEvents="none"
        style={[styles.swipeOverlay, styles.swipeOverlayRight, { backgroundColor: "rgba(80,80,80,0.06)", opacity: passOpacity }]}
      >
        <View style={[styles.swipeLabelBox, { borderColor: "#888" }]}>
          <Text style={[styles.swipeLabelText, { color: "#888" }]}>PASS</Text>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

// ─────────────────────────────────────────────
//  Discover screen
// ─────────────────────────────────────────────
export default function DiscoverScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useApp();
  const [filter, setFilter] = useState("all");
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [likedSet, setLikedSet] = useState<Set<string>>(new Set());
  const [showTutorial, setShowTutorial] = useState(false);

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const bottomPad = insets.bottom + (Platform.OS === "web" ? 34 : 84);

  useEffect(() => {
    AsyncStorage.getItem(TUTORIAL_KEY).then((val) => {
      if (!val) setShowTutorial(true);
    });
  }, []);

  async function dismissTutorial() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShowTutorial(false);
    await AsyncStorage.setItem(TUTORIAL_KEY, "1");
  }

  const displayed = MOCK_PROFILES.filter((p) => {
    if (dismissed.has(p.id)) return false;
    if (filter === "all") return true;
    return p.intent === filter;
  });

  function handleLike(id: string) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setLikedSet((s) => new Set([...s, id]));
    setDismissed((s) => new Set([...s, id]));
  }

  function handlePass(id: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setDismissed((s) => new Set([...s, id]));
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 14,
            borderBottomColor: colors.border,
            backgroundColor: colors.background,
          },
        ]}
      >
        <View>
          <Text style={[styles.wordmark, { color: colors.primary }]}>Abroad</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {displayed.length} verified{" "}
            {filter === "all" ? "profiles" : filter} near your corridor
          </Text>
        </View>
        <View style={styles.headerRight}>
          {likedSet.size > 0 && (
            <View style={[styles.likedPill, { backgroundColor: "#FDEEF1" }]}>
              <Feather name="heart" size={11} color="#C4526A" />
              <Text style={[styles.likedPillText, { color: "#C4526A" }]}>
                {likedSet.size}
              </Text>
            </View>
          )}
          <Pressable
            onPress={() => router.push("/subscription")}
            style={[styles.creditBtn, { backgroundColor: colors.secondary }]}
          >
            <Feather name="zap" size={12} color="#D4A040" />
            <Text style={[styles.creditBtnText, { color: colors.foreground }]}>
              {user.credits}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Filter tabs */}
      <View style={[styles.filterBarWrap, { borderBottomColor: colors.border }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
          contentContainerStyle={styles.filterContent}
        >
          {FILTERS.map((f) => (
            <Pressable
              key={f.value}
              onPress={() => setFilter(f.value)}
              style={[
                styles.filterChip,
                {
                  backgroundColor:
                    filter === f.value ? colors.primary : colors.secondary,
                  borderColor:
                    filter === f.value ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  {
                    color:
                      filter === f.value
                        ? colors.primaryForeground
                        : colors.mutedForeground,
                  },
                ]}
              >
                {f.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Feed */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.feed, { paddingBottom: bottomPad + 16 }]}
      >
        {displayed.length === 0 && (
          <View style={styles.empty}>
            <Feather name="users" size={28} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No profiles here yet
            </Text>
            <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
              Try a different filter or check back later
            </Text>
          </View>
        )}
        {displayed.map((profile) => (
          <FeedCard
            key={profile.id}
            profile={profile}
            onLike={() => handleLike(profile.id)}
            onPass={() => handlePass(profile.id)}
            onPress={() => router.push(`/profile/${profile.id}`)}
          />
        ))}
        {displayed.length > 0 && dismissed.size > 0 && (
          <Pressable
            onPress={() => {
              setDismissed(new Set());
              setLikedSet(new Set());
            }}
            style={[
              styles.resetBtn,
              { backgroundColor: colors.secondary, borderColor: colors.border },
            ]}
          >
            <Feather name="refresh-cw" size={14} color={colors.mutedForeground} />
            <Text style={[styles.resetText, { color: colors.mutedForeground }]}>
              Start over
            </Text>
          </Pressable>
        )}
      </ScrollView>

      {/* Tutorial overlay — renders last so it's on top */}
      {showTutorial && <SwipeTutorialOverlay onDismiss={dismissTutorial} />}
    </View>
  );
}

// ─────────────────────────────────────────────
//  Styles
// ─────────────────────────────────────────────
const styles = StyleSheet.create({
  screen: { flex: 1 },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  wordmark: { fontSize: 22, fontFamily: "Nunito_700Bold", letterSpacing: -0.3 },
  subtitle: { fontSize: 11, fontFamily: "Nunito_400Regular", marginTop: 1 },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  likedPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  likedPillText: { fontSize: 13, fontFamily: "Nunito_600SemiBold" },
  creditBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  creditBtnText: { fontSize: 13, fontFamily: "Nunito_600SemiBold" },

  // Filters
  filterBarWrap: {
    height: 50,
    borderBottomWidth: 1,
    overflow: "hidden",
  },
  filterScroll: {
    height: 50,
  },
  filterContent: {
    paddingHorizontal: 16,
    gap: 8,
    flexDirection: "row",
    alignItems: "center",
    height: 50,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterChipText: { fontSize: 13, fontFamily: "Nunito_500Medium" },

  // Feed
  feed: { paddingTop: 12, gap: 2 },

  // Feed card
  card: {
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 18,
    overflow: "hidden",
    padding: 16,
    gap: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  cardTop: { flexDirection: "row", alignItems: "center", gap: 14 },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  avatarInitials: { fontSize: 19, fontFamily: "Nunito_700Bold", color: "#FFFFFF" },
  cardTopMeta: { flex: 1, gap: 2 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  cardName: { fontSize: 17, fontFamily: "Nunito_700Bold", flex: 1 },
  cardOccupation: { fontSize: 13, fontFamily: "Nunito_400Regular" },
  corridorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  corridorCity: { fontSize: 13, fontFamily: "Nunito_600SemiBold", flex: 1 },
  badgeRow: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  chip: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  chipText: { fontSize: 11, fontFamily: "Nunito_500Medium" },
  cardBio: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    lineHeight: 19,
  },
  cardDivider: { height: 1 },
  cardActions: { flexDirection: "row", gap: 8, alignItems: "center" },
  passBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  likeBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 12,
    borderRadius: 22,
  },
  likeBtnText: { fontSize: 14, fontFamily: "Nunito_700Bold", color: "#FFFFFF" },
  zapBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  swipeOverlay: {
    position: "absolute",
    top: 0, left: 0, right: 0, bottom: 0,
    alignItems: "flex-start",
    justifyContent: "center",
    paddingLeft: 18,
    borderRadius: 18,
  },
  swipeOverlayRight: { alignItems: "flex-end", paddingLeft: 0, paddingRight: 18 },
  swipeLabelBox: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6, borderWidth: 2.5 },
  swipeLabelText: { fontSize: 14, fontFamily: "Nunito_700Bold", letterSpacing: 2 },

  // Empty / reset
  empty: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 10,
    paddingHorizontal: 40,
  },
  emptyTitle: { fontSize: 17, fontFamily: "Nunito_600SemiBold" },
  emptyDesc: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    textAlign: "center",
    lineHeight: 18,
  },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: 16,
    marginTop: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  resetText: { fontSize: 13, fontFamily: "Nunito_500Medium" },

  // ── Tutorial ──
  tutorialWrap: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
    paddingHorizontal: 24,
  },
  tutorialPanel: {
    width: "100%",
    borderRadius: 22,
    borderWidth: 1,
    padding: 20,
    alignItems: "center",
    gap: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 12,
  },

  // Mini card in tutorial
  mockCard: {
    width: "100%",
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    padding: 12,
  },
  mockCardInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  mockAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  mockAvatarText: { fontSize: 12, fontFamily: "Nunito_700Bold", color: "#FFF" },
  mockName: { fontSize: 13, fontFamily: "Nunito_700Bold" },
  mockOcc: { fontSize: 10, fontFamily: "Nunito_400Regular" },
  mockCorridorRow: {
    marginTop: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  mockCorridorText: { fontSize: 9, fontFamily: "Nunito_600SemiBold" },
  mockLabel: {
    position: "absolute",
    top: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  mockLabelLeft: { left: 6 },
  mockLabelRight: { right: 6 },
  mockLabelTextPass: {
    fontSize: 13,
    fontFamily: "Nunito_700Bold",
    color: "#E53E3E",
    letterSpacing: 1.5,
    transform: [{ rotate: "-12deg" }],
  },
  mockLabelTextLike: {
    fontSize: 13,
    fontFamily: "Nunito_700Bold",
    color: "#C4526A",
    letterSpacing: 1.5,
    transform: [{ rotate: "12deg" }],
  },

  // Hand
  handWrap: { marginTop: -6 },
  handEmoji: { fontSize: 32 },

  // Text block
  tutorialTextBlock: { width: "100%", gap: 8 },
  tutorialTitle: {
    fontSize: 17,
    fontFamily: "Nunito_700Bold",
    textAlign: "center",
    letterSpacing: -0.2,
  },
  tutorialRows: { gap: 7 },
  tutorialRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  tutorialDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginTop: 5,
    flexShrink: 0,
  },
  tutorialRowText: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    flex: 1,
    lineHeight: 18,
  },

  // Got it button
  tutorialBtn: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 2,
  },
  tutorialBtnText: { fontSize: 15, fontFamily: "Nunito_600SemiBold" },
});

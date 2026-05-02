import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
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

const FILTERS = [
  { value: "all", label: "All" },
  { value: "marriage", label: "Marriage" },
  { value: "long-term", label: "Long-term" },
  { value: "dating", label: "Dating" },
  { value: "friendship", label: "Friendship" },
];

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

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dx) > Math.abs(g.dy) * 1.3 && Math.abs(g.dx) > 12,
      onPanResponderGrant: (e) => {
        touchStartRef.current = {
          x: e.nativeEvent.pageX,
          y: e.nativeEvent.pageY,
          t: Date.now(),
        };
      },
      onPanResponderMove: Animated.event([null, { dx: pan }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (e, g) => {
        const elapsed = Date.now() - touchStartRef.current.t;
        const isTap =
          Math.abs(g.dx) < 8 && Math.abs(g.dy) < 8 && elapsed < 260;

        if (isTap) {
          pan.setValue(0);
          onPress();
          return;
        }

        if (g.dx > SWIPE_THRESHOLD) {
          Animated.timing(pan, {
            toValue: SW * 1.3,
            duration: 190,
            useNativeDriver: false,
          }).start(onLike);
        } else if (g.dx < -SWIPE_THRESHOLD) {
          Animated.timing(pan, {
            toValue: -SW * 1.3,
            duration: 190,
            useNativeDriver: false,
          }).start(onPass);
        } else {
          Animated.spring(pan, {
            toValue: 0,
            useNativeDriver: false,
            friction: 6,
            tension: 80,
          }).start();
        }
      },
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
          borderColor: colors.border,
          transform: [{ translateX: pan }, { rotate }],
        },
      ]}
    >
      {/* ── LEFT corridor section ── */}
      <View style={[styles.cardLeft, { backgroundColor: profile.avatarColor }]}>
        {/* Avatar circle */}
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarInitials}>{profile.initials}</Text>
        </View>

        {/* Journey path visualization */}
        <View style={styles.pathRow}>
          <View style={[styles.pathDot, styles.pathDotOrigin]} />
          <View style={styles.pathLine} />
          <Feather name="navigation" size={8} color="rgba(255,255,255,0.9)" />
        </View>

        {/* Origin → Destination */}
        <Text style={styles.originText} numberOfLines={1}>
          {originCity.trim()}
        </Text>
        <Text style={styles.arrowText}>↓</Text>
        <Text style={styles.destText} numberOfLines={2}>
          {destCity}
        </Text>
      </View>

      {/* ── RIGHT content section ── */}
      <View style={styles.cardRight}>
        {/* Name + verification */}
        <View style={styles.nameRow}>
          <Text
            style={[styles.cardName, { color: colors.foreground }]}
            numberOfLines={1}
          >
            {profile.name}, {profile.age}
          </Text>
          <VerificationBadge level={profile.verificationLevel} compact />
        </View>

        {/* Occupation */}
        <Text
          style={[styles.cardOccupation, { color: colors.mutedForeground }]}
          numberOfLines={1}
        >
          {profile.occupation}
        </Text>

        {/* Badges */}
        <View style={styles.badgeRow}>
          <IntentBadge intent={profile.intent} />
          {profile.religion ? (
            <View
              style={[styles.chip, { backgroundColor: colors.secondary }]}
            >
              <Text
                style={[styles.chipText, { color: colors.mutedForeground }]}
              >
                {profile.religion}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Bio */}
        <Text
          style={[styles.cardBio, { color: colors.mutedForeground }]}
          numberOfLines={2}
        >
          {profile.bio}
        </Text>

        {/* Actions */}
        <View style={styles.cardActions}>
          <Pressable
            onPress={(e) => {
              e.stopPropagation?.();
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              Animated.timing(pan, {
                toValue: SW * 1.3,
                duration: 190,
                useNativeDriver: false,
              }).start(onLike);
            }}
            style={[
              styles.actionBtn,
              styles.likeBtn,
              { backgroundColor: "#FFF0EB" },
            ]}
          >
            <Feather name="heart" size={13} color="#C4562F" />
            <Text style={[styles.actionBtnText, { color: "#C4562F" }]}>
              Like
            </Text>
          </Pressable>
          <Pressable
            onPress={(e) => {
              e.stopPropagation?.();
              router.push(`/request/${profile.id}`);
            }}
            style={[
              styles.actionBtn,
              { backgroundColor: colors.secondary },
            ]}
          >
            <Feather name="zap" size={13} color="#D4A040" />
            <Text style={[styles.actionBtnText, { color: colors.foreground }]}>
              Request
            </Text>
          </Pressable>
        </View>
      </View>

      {/* ── Swipe overlays ── */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.swipeOverlay,
          { backgroundColor: "rgba(196,86,47,0.1)", opacity: likeOpacity },
        ]}
      >
        <View style={[styles.swipeLabelBox, { borderColor: "#C4562F" }]}>
          <Text style={[styles.swipeLabelText, { color: "#C4562F" }]}>
            LIKE
          </Text>
        </View>
      </Animated.View>

      <Animated.View
        pointerEvents="none"
        style={[
          styles.swipeOverlay,
          styles.swipeOverlayRight,
          { backgroundColor: "rgba(200,50,50,0.08)", opacity: passOpacity },
        ]}
      >
        <View style={[styles.swipeLabelBox, { borderColor: "#E53E3E" }]}>
          <Text style={[styles.swipeLabelText, { color: "#E53E3E" }]}>
            PASS
          </Text>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

export default function DiscoverScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useApp();
  const [filter, setFilter] = useState("all");
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [likedSet, setLikedSet] = useState<Set<string>>(new Set());

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const bottomPad = insets.bottom + (Platform.OS === "web" ? 34 : 84);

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
      {/* ── Header ── */}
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
          <Text style={[styles.wordmark, { color: colors.primary }]}>
            Abroad
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {displayed.length} verified{" "}
            {filter === "all" ? "profiles" : filter} near your corridor
          </Text>
        </View>
        <View style={styles.headerRight}>
          {likedSet.size > 0 && (
            <View style={[styles.likedPill, { backgroundColor: "#FFF0EB" }]}>
              <Feather name="heart" size={11} color="#C4562F" />
              <Text style={[styles.likedPillText, { color: "#C4562F" }]}>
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

      {/* ── Filter tabs ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={[styles.filterBar, { borderBottomColor: colors.border }]}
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

      {/* ── Feed ── */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.feed,
          { paddingBottom: bottomPad + 16 },
        ]}
      >
        {displayed.length === 0 && (
          <View style={styles.empty}>
            <Feather
              name="users"
              size={28}
              color={colors.mutedForeground}
            />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No profiles here yet
            </Text>
            <Text
              style={[styles.emptyDesc, { color: colors.mutedForeground }]}
            >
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
            <Text
              style={[styles.resetText, { color: colors.mutedForeground }]}
            >
              Start over
            </Text>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  wordmark: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  likedPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  likedPillText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  creditBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  creditBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  filterBar: { borderBottomWidth: 1, flexGrow: 0 },
  filterContent: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    flexDirection: "row",
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterChipText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  feed: { paddingTop: 12, gap: 2 },
  card: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
    height: 176,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardLeft: {
    width: 112,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 10,
    gap: 4,
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  avatarInitials: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  pathRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginBottom: 2,
  },
  pathDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  pathDotOrigin: { backgroundColor: "rgba(255,255,255,0.7)" },
  pathLine: {
    width: 20,
    height: 1.5,
    backgroundColor: "rgba(255,255,255,0.35)",
  },
  originText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    color: "rgba(255,255,255,0.95)",
    textAlign: "center",
  },
  arrowText: {
    fontSize: 10,
    color: "rgba(255,255,255,0.5)",
  },
  destText: {
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,255,255,0.75)",
    textAlign: "center",
    lineHeight: 13,
  },
  cardRight: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    justifyContent: "space-between",
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  cardName: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    flex: 1,
  },
  cardOccupation: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
    marginTop: 5,
  },
  chip: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  chipText: { fontSize: 10, fontFamily: "Inter_500Medium" },
  cardBio: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    lineHeight: 15,
    marginTop: 4,
    flex: 1,
  },
  cardActions: {
    flexDirection: "row",
    gap: 7,
    marginTop: 8,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 7,
    borderRadius: 9,
  },
  likeBtn: {},
  actionBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  swipeOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "flex-start",
    justifyContent: "center",
    paddingLeft: 18,
  },
  swipeOverlayRight: {
    alignItems: "flex-end",
    paddingLeft: 0,
    paddingRight: 18,
  },
  swipeLabelBox: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 2.5,
  },
  swipeLabelText: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    letterSpacing: 2,
  },
  empty: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 10,
    paddingHorizontal: 40,
  },
  emptyTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  emptyDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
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
  resetText: { fontSize: 13, fontFamily: "Inter_500Medium" },
});

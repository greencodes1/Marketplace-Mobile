import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  PanResponder,
  Platform,
  Pressable,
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

const { width: SW, height: SH } = Dimensions.get("window");
const CARD_W = SW - 32;
const CARD_H = Math.min(SH * 0.6, 500);
const SWIPE_THRESHOLD = SW * 0.28;

interface CardProps {
  profile: MockProfile;
  stackDepth: number;
  isTop: boolean;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  onPress: () => void;
}

function SwipeCard({ profile, stackDepth, isTop, onSwipeLeft, onSwipeRight, onPress }: CardProps) {
  const colors = useColors();
  const pan = useRef(new Animated.ValueXY()).current;
  const touchRef = useRef<{ x: number; y: number; t: number } | null>(null);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => isTop,
      onMoveShouldSetPanResponder: (_, g) =>
        isTop && (Math.abs(g.dx) > 6 || Math.abs(g.dy) > 6),
      onPanResponderGrant: (e) => {
        touchRef.current = {
          x: e.nativeEvent.pageX,
          y: e.nativeEvent.pageY,
          t: Date.now(),
        };
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_, g) => {
        const tap =
          touchRef.current &&
          Math.abs(g.dx) < 10 &&
          Math.abs(g.dy) < 10 &&
          Date.now() - touchRef.current.t < 250;

        if (tap) {
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
            friction: 7,
          }).start();
          onPress();
          return;
        }

        if (g.dx > SWIPE_THRESHOLD) {
          Animated.timing(pan, {
            toValue: { x: SW * 1.5, y: g.dy },
            duration: 180,
            useNativeDriver: false,
          }).start(() => {
            pan.setValue({ x: 0, y: 0 });
            onSwipeRight();
          });
        } else if (g.dx < -SWIPE_THRESHOLD) {
          Animated.timing(pan, {
            toValue: { x: -SW * 1.5, y: g.dy },
            duration: 180,
            useNativeDriver: false,
          }).start(() => {
            pan.setValue({ x: 0, y: 0 });
            onSwipeLeft();
          });
        } else {
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
            friction: 5,
            tension: 60,
          }).start();
        }
      },
    })
  ).current;

  const rotate = pan.x.interpolate({
    inputRange: [-SW / 2, 0, SW / 2],
    outputRange: ["-12deg", "0deg", "12deg"],
    extrapolate: "clamp",
  });

  const likeOpacity = pan.x.interpolate({
    inputRange: [20, SWIPE_THRESHOLD * 0.7],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  const passOpacity = pan.x.interpolate({
    inputRange: [-SWIPE_THRESHOLD * 0.7, -20],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });

  const cardStyle = isTop
    ? {
        transform: [{ translateX: pan.x }, { translateY: pan.y }, { rotate }],
        zIndex: 10,
      }
    : {
        transform: [
          { scale: 1 - stackDepth * 0.045 },
          { translateY: stackDepth * 14 },
        ],
        zIndex: 10 - stackDepth,
      };

  return (
    <Animated.View
      {...(isTop ? panResponder.panHandlers : {})}
      style={[
        styles.card,
        {
          width: CARD_W,
          height: CARD_H,
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
        cardStyle,
      ]}
    >
      {/* Photo area */}
      <View style={[styles.photoArea, { backgroundColor: profile.avatarColor }]}>
        {/* Corridor pill top left */}
        <View style={styles.corridorPill}>
          <Feather name="navigation" size={10} color="rgba(255,255,255,0.9)" />
          <Text style={styles.corridorPillText}>{profile.corridor}</Text>
        </View>

        {/* Big initials */}
        <Text style={styles.bigInitials}>{profile.initials}</Text>

        {/* Dark gradient at bottom of photo */}
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.75)"]}
          style={styles.photoGradient}
        />

        {/* Name + location overlay */}
        <View style={styles.nameOverlay}>
          <View style={styles.nameRow}>
            <Text style={styles.cardName} numberOfLines={1}>
              {profile.name}, {profile.age}
            </Text>
            <VerificationBadge level={profile.verificationLevel} compact />
          </View>
          <Text style={styles.cardSub} numberOfLines={1}>
            {profile.location}, {profile.country} · {profile.occupation}
          </Text>
        </View>

        {/* LIKE / PASS labels */}
        {isTop && (
          <>
            <Animated.View
              style={[styles.swipeLabel, styles.likeLabel, { opacity: likeOpacity }]}
            >
              <Text style={styles.likeLabelText}>LIKE</Text>
            </Animated.View>
            <Animated.View
              style={[styles.swipeLabel, styles.passLabel, { opacity: passOpacity }]}
            >
              <Text style={styles.passLabelText}>PASS</Text>
            </Animated.View>
          </>
        )}
      </View>

      {/* Footer */}
      <View style={styles.cardFooter}>
        <View style={styles.footerBadges}>
          <IntentBadge intent={profile.intent} />
          {profile.languages.slice(0, 2).map((lang) => (
            <View key={lang} style={[styles.langChip, { backgroundColor: colors.muted }]}>
              <Text style={[styles.langChipText, { color: colors.mutedForeground }]}>
                {lang}
              </Text>
            </View>
          ))}
        </View>
        <Text style={[styles.footerBio, { color: colors.mutedForeground }]} numberOfLines={2}>
          {profile.bio}
        </Text>
      </View>
    </Animated.View>
  );
}

export default function DiscoverScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useApp();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [likedCount, setLikedCount] = useState(0);

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const bottomPad = insets.bottom + (Platform.OS === "web" ? 34 : 0);

  const profiles = MOCK_PROFILES;
  const visible = profiles.slice(currentIndex, currentIndex + 3);
  const topProfile = visible[0];

  function handleSwipeLeft() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentIndex((i) => i + 1);
  }

  function handleSwipeRight() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setLikedCount((c) => c + 1);
    setCurrentIndex((i) => i + 1);
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 14,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.wordmark, { color: colors.primary }]}>Abroad</Text>
        <View style={styles.headerRight}>
          {likedCount > 0 && (
            <View style={[styles.likedPill, { backgroundColor: "#FFF0EB" }]}>
              <Feather name="heart" size={12} color={colors.primary} />
              <Text style={[styles.likedPillText, { color: colors.primary }]}>
                {likedCount}
              </Text>
            </View>
          )}
          <Pressable
            onPress={() => router.push("/subscription")}
            style={[styles.creditBtn, { backgroundColor: colors.secondary }]}
          >
            <Feather name="zap" size={12} color={colors.accent} />
            <Text style={[styles.creditBtnText, { color: colors.foreground }]}>
              {user.credits}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Card stack */}
      <View style={styles.cardArea}>
        {visible.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              {
                width: CARD_W,
                height: CARD_H,
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <Feather name="refresh-cw" size={28} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              You've seen everyone
            </Text>
            <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
              New verified members are added regularly
            </Text>
          </View>
        ) : (
          <View style={{ width: CARD_W, height: CARD_H + 40 }}>
            {[...visible].reverse().map((profile) => {
              const stackDepth = visible.indexOf(profile);
              return (
                <SwipeCard
                  key={profile.id}
                  profile={profile}
                  stackDepth={stackDepth}
                  isTop={stackDepth === 0}
                  onSwipeLeft={handleSwipeLeft}
                  onSwipeRight={handleSwipeRight}
                  onPress={() => router.push(`/profile/${profile.id}`)}
                />
              );
            })}
          </View>
        )}
      </View>

      {/* Action buttons */}
      {topProfile && (
        <View style={[styles.actions, { paddingBottom: Math.max(bottomPad + 8, 16) }]}>
          <Pressable
            onPress={handleSwipeLeft}
            style={[
              styles.actionBtn,
              { borderColor: colors.border, backgroundColor: colors.card },
            ]}
          >
            <Feather name="x" size={22} color="#999" />
          </Pressable>
          <Pressable
            onPress={() => router.push(`/profile/${topProfile.id}`)}
            style={[
              styles.actionBtnSm,
              { borderColor: colors.border, backgroundColor: colors.card },
            ]}
          >
            <Feather name="info" size={16} color={colors.mutedForeground} />
          </Pressable>
          <Pressable
            onPress={handleSwipeRight}
            style={[styles.actionBtn, { backgroundColor: colors.primary }]}
          >
            <Feather name="heart" size={22} color="#FFFFFF" />
          </Pressable>
          <Pressable
            onPress={() => router.push(`/request/${topProfile.id}`)}
            style={[styles.actionBtnSm, { backgroundColor: colors.accent }]}
          >
            <Feather name="zap" size={16} color="#FFFFFF" />
          </Pressable>
        </View>
      )}

      {topProfile && (
        <Text
          style={[styles.hint, { color: colors.mutedForeground, marginBottom: Math.max(bottomPad, 4) + 4 }]}
        >
          Swipe free · Zap sends a priority request
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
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
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  likedPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  likedPillText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  creditBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  creditBtnText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  cardArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    position: "absolute",
    left: 0,
    top: 0,
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  photoArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  corridorPill: {
    position: "absolute",
    top: 14,
    left: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(0,0,0,0.35)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  corridorPillText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: "#FFFFFF",
  },
  bigInitials: {
    fontSize: 72,
    fontFamily: "Inter_700Bold",
    color: "rgba(255,255,255,0.75)",
  },
  photoGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 140,
  },
  nameOverlay: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
    gap: 3,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  cardName: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    flex: 1,
  },
  cardSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.8)",
  },
  swipeLabel: {
    position: "absolute",
    top: 24,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 3,
  },
  likeLabel: {
    right: 20,
    borderColor: "#C4562F",
    transform: [{ rotate: "15deg" }],
  },
  passLabel: {
    left: 20,
    borderColor: "#E53E3E",
    transform: [{ rotate: "-15deg" }],
  },
  likeLabelText: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: "#C4562F",
    letterSpacing: 2,
  },
  passLabelText: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: "#E53E3E",
    letterSpacing: 2,
  },
  cardFooter: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 6,
  },
  footerBadges: {
    flexDirection: "row",
    gap: 7,
    flexWrap: "wrap",
  },
  langChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  langChipText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  footerBio: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    paddingTop: 12,
    paddingHorizontal: 20,
  },
  actionBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  actionBtnSm: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  hint: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  emptyCard: {
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
  emptyDesc: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    paddingHorizontal: 30,
  },
});

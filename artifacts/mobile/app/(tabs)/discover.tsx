import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AvatarPlaceholder } from "@/components/AvatarPlaceholder";
import { IntentBadge } from "@/components/IntentBadge";
import { VerificationBadge } from "@/components/VerificationBadge";
import { MOCK_PROFILES } from "@/data/mockProfiles";
import { useColors } from "@/hooks/useColors";

const FILTERS = ["All", "Marriage", "Long-term", "Dating"];

export default function DiscoverScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] = useState("All");
  const [dismissed, setDismissed] = useState<string[]>([]);

  const filtered = MOCK_PROFILES.filter((p) => {
    if (dismissed.includes(p.id)) return false;
    if (activeFilter === "All") return true;
    return p.intent === activeFilter.toLowerCase().replace("-", "-");
  }).filter((p) => {
    if (activeFilter === "Marriage") return p.intent === "marriage";
    if (activeFilter === "Long-term") return p.intent === "long-term";
    if (activeFilter === "Dating") return p.intent === "dating";
    return true;
  });

  function handleDismiss(id: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setDismissed((prev) => [...prev, id]);
  }

  const topPad =
    insets.top + (Platform.OS === "web" ? 67 : 0);
  const bottomPad = insets.bottom + (Platform.OS === "web" ? 34 : 84);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 16,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.wordmark, { color: colors.primary }]}>
          Corridor
        </Text>
        <Pressable
          onPress={() => router.push("/subscription")}
          style={[styles.creditBtn, { backgroundColor: colors.secondary }]}
        >
          <Feather name="zap" size={13} color={colors.accent} />
          <Text style={[styles.creditText, { color: colors.foreground }]}>
            50 credits
          </Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.filters, { paddingHorizontal: 20 }]}
        style={{ maxHeight: 52, flexGrow: 0 }}
      >
        {FILTERS.map((f) => (
          <Pressable
            key={f}
            onPress={() => {
              setActiveFilter(f);
              Haptics.selectionAsync();
            }}
            style={[
              styles.filterChip,
              {
                backgroundColor:
                  activeFilter === f ? colors.primary : colors.secondary,
                borderColor:
                  activeFilter === f ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.filterText,
                {
                  color:
                    activeFilter === f
                      ? colors.primaryForeground
                      : colors.foreground,
                },
              ]}
            >
              {f}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.feed,
          { paddingBottom: bottomPad, paddingTop: 8 },
        ]}
      >
        {filtered.length === 0 && (
          <View style={styles.emptyState}>
            <Feather name="compass" size={32} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No more profiles
            </Text>
            <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
              Check back later for new verified members
            </Text>
          </View>
        )}
        {filtered.map((profile) => (
          <Pressable
            key={profile.id}
            onPress={() => router.push(`/profile/${profile.id}`)}
            style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <View style={styles.cardTop}>
              <View
                style={[
                  styles.avatarWrap,
                  { backgroundColor: profile.avatarColor },
                ]}
              >
                <Text style={styles.avatarText}>{profile.initials}</Text>
              </View>
              <View style={styles.cardMeta}>
                <View style={styles.nameRow}>
                  <Text style={[styles.name, { color: colors.foreground }]}>
                    {profile.name}, {profile.age}
                  </Text>
                  <VerificationBadge level={profile.verificationLevel} compact />
                </View>
                <Text style={[styles.location, { color: colors.mutedForeground }]}>
                  {profile.location}, {profile.country}
                </Text>
                <Text style={[styles.occupation, { color: colors.mutedForeground }]}>
                  {profile.occupation}
                </Text>
              </View>
            </View>

            <View style={styles.badgeRow}>
              <IntentBadge intent={profile.intent} />
              <View
                style={[
                  styles.corridorChip,
                  { backgroundColor: colors.secondary },
                ]}
              >
                <Feather name="map-pin" size={10} color={colors.mutedForeground} />
                <Text style={[styles.corridorText, { color: colors.mutedForeground }]}>
                  {profile.corridor}
                </Text>
              </View>
            </View>

            <Text style={[styles.bio, { color: colors.foreground }]} numberOfLines={2}>
              {profile.bio}
            </Text>

            <View style={styles.languageRow}>
              {profile.languages.map((lang) => (
                <View
                  key={lang}
                  style={[styles.langTag, { backgroundColor: colors.muted }]}
                >
                  <Text style={[styles.langText, { color: colors.mutedForeground }]}>
                    {lang}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.actions}>
              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  handleDismiss(profile.id);
                }}
                style={[
                  styles.dismissBtn,
                  { borderColor: colors.border },
                ]}
              >
                <Feather name="x" size={18} color={colors.mutedForeground} />
              </Pressable>
              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  router.push(`/request/${profile.id}`);
                }}
                style={[
                  styles.requestBtn,
                  { backgroundColor: colors.primary },
                ]}
              >
                <Feather name="send" size={15} color={colors.primaryForeground} />
                <Text style={[styles.requestText, { color: colors.primaryForeground }]}>
                  Send Request
                </Text>
              </Pressable>
            </View>
          </Pressable>
        ))}
      </ScrollView>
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
  creditBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  creditText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  filters: {
    flexDirection: "row",
    gap: 8,
    paddingVertical: 10,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  feed: {
    paddingHorizontal: 16,
    gap: 14,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  cardTop: {
    flexDirection: "row",
    gap: 14,
    alignItems: "center",
  },
  avatarWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  cardMeta: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  name: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
  },
  location: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  occupation: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  badgeRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  corridorChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  corridorText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  bio: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  languageRow: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
  },
  langTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  langText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  dismissBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  requestBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 12,
    borderRadius: 12,
  },
  requestText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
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
  },
});

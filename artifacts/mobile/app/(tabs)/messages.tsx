import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EXT_PROFILES, INCOMING_REQUESTS, MOCK_MATCHES } from "@/data/mockProfiles";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "Now";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

export default function MessagesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { acceptedRequestIds } = useApp();
  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const bottomPad = insets.bottom + (Platform.OS === "web" ? 34 : 84);
  const [query, setQuery] = useState("");

  const acceptedMatches = acceptedRequestIds
    .map((rid) => {
      const req = INCOMING_REQUESTS.find((r) => r.id === rid);
      if (!req) return null;
      const extP = EXT_PROFILES.find((p) => p.id === req.fromProfile.id);
      if (!extP) return null;
      return {
        id: `accepted-${rid}`,
        profile: {
          id: extP.id,
          name: extP.name,
          age: extP.age,
          location: extP.location,
          country: extP.country,
          avatarColor: extP.avatarColor,
          initials: extP.initials,
          verificationLevel: extP.verificationLevel,
        },
        lastMessage: "You accepted their request. Say hello!",
        lastMessageAt: new Date().toISOString(),
        unread: 0,
      };
    })
    .filter(Boolean) as typeof MOCK_MATCHES;

  const existingIds = new Set(MOCK_MATCHES.map((m) => m.profile.id));
  const newMatches = acceptedMatches.filter(
    (m) => !existingIds.has(m.profile.id)
  );
  const allMatches = [...MOCK_MATCHES, ...newMatches];

  const filtered = allMatches.filter((m) =>
    m.profile.name.toLowerCase().includes(query.toLowerCase())
  );

  const recentMatches = allMatches.slice(0, 5);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 16, backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Messages</Text>
        {allMatches.some((m) => m.unread > 0) && (
          <View style={[styles.unreadDot, { backgroundColor: colors.primary }]} />
        )}
      </View>

      {/* Search */}
      <View style={[styles.searchWrap, { paddingHorizontal: 16, paddingBottom: 12, backgroundColor: colors.background }]}>
        <View style={[styles.searchBar, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
          <Feather name="search" size={15} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Search conversations…"
            placeholderTextColor={colors.mutedForeground}
            value={query}
            onChangeText={setQuery}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery("")}>
              <Feather name="x-circle" size={15} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: bottomPad, flexGrow: 1 }}>
        {/* New matches strip */}
        {recentMatches.length > 0 && query.length === 0 && (
          <View style={styles.matchesSection}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>NEW MATCHES</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.matchesStrip}>
              {recentMatches.map((m) => (
                <Pressable
                  key={m.id}
                  onPress={() => router.push(`/chat/${m.profile.id}`)}
                  style={styles.matchChip}
                >
                  <View style={[styles.matchAvatar, { backgroundColor: m.profile.avatarColor, borderColor: colors.primary }]}>
                    <Text style={styles.matchAvatarText}>{m.profile.initials}</Text>
                    {m.unread > 0 && (
                      <View style={[styles.matchDot, { backgroundColor: colors.primary, borderColor: colors.background }]} />
                    )}
                  </View>
                  <Text style={[styles.matchName, { color: colors.foreground }]} numberOfLines={1}>
                    {m.profile.name.split(" ")[0]}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Divider */}
        {query.length === 0 && (
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
        )}

        {/* Empty state */}
        {filtered.length === 0 && (
          <View style={styles.emptyState}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.muted }]}>
              <Feather name="message-circle" size={28} color={colors.mutedForeground} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              {query ? "No results" : "No conversations yet"}
            </Text>
            <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
              {query
                ? `No matches for "${query}"`
                : "Accept a request on the Requests tab to start chatting."}
            </Text>
          </View>
        )}

        {/* Conversation list */}
        {filtered.map((match, index) => (
          <Pressable
            key={match.id}
            onPress={() => router.push(`/chat/${match.profile.id}`)}
            style={({ pressed }) => [
              styles.row,
              {
                backgroundColor: pressed ? colors.muted : colors.background,
                borderBottomColor: colors.border,
                borderBottomWidth: index < filtered.length - 1 ? StyleSheet.hairlineWidth : 0,
              },
            ]}
          >
            <View style={styles.avatarWrap}>
              <View style={[styles.avatar, { backgroundColor: match.profile.avatarColor }]}>
                <Text style={styles.avatarText}>{match.profile.initials}</Text>
              </View>
              {match.unread > 0 && (
                <View style={[styles.onlineDot, { backgroundColor: colors.primary, borderColor: colors.background }]} />
              )}
            </View>

            <View style={styles.rowBody}>
              <View style={styles.rowTop}>
                <Text style={[styles.name, { color: colors.foreground }]}>{match.profile.name}</Text>
                <Text style={[styles.time, { color: colors.mutedForeground }]}>{timeAgo(match.lastMessageAt)}</Text>
              </View>
              <View style={styles.rowBottom}>
                <Text
                  style={[
                    styles.preview,
                    {
                      color: match.unread > 0 ? colors.foreground : colors.mutedForeground,
                      fontFamily: match.unread > 0 ? "Nunito_600SemiBold" : "Nunito_400Regular",
                    },
                  ]}
                  numberOfLines={1}
                >
                  {match.lastMessage}
                </Text>
                {match.unread > 0 && (
                  <View style={[styles.badge, { backgroundColor: colors.primary }]}>
                    <Text style={styles.badgeText}>{match.unread}</Text>
                  </View>
                )}
              </View>
            </View>
          </Pressable>
        ))}

        {/* Privacy note */}
        {filtered.length > 0 && (
          <View style={[styles.notice, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="lock" size={12} color={colors.primary} />
            <Text style={[styles.noticeText, { color: colors.mutedForeground }]}>
              All conversations are end-to-end private within Abroad.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 24,
    paddingBottom: 14,
  },
  title: { fontSize: 28, fontFamily: "Nunito_700Bold", letterSpacing: -0.5 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, marginTop: 4 },

  searchWrap: {},
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    padding: 0,
  },

  matchesSection: { paddingLeft: 20, paddingBottom: 4, paddingTop: 4 },
  sectionLabel: { fontSize: 11, fontFamily: "Nunito_700Bold", letterSpacing: 1.1, marginBottom: 12 },
  matchesStrip: { gap: 16, paddingRight: 20 },
  matchChip: { alignItems: "center", gap: 5, width: 56 },
  matchAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2.5,
    position: "relative",
  },
  matchAvatarText: { fontSize: 17, fontFamily: "Nunito_700Bold", color: "#FFFFFF" },
  matchDot: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 13,
    height: 13,
    borderRadius: 7,
    borderWidth: 2,
  },
  matchName: { fontSize: 11, fontFamily: "Nunito_500Medium", textAlign: "center" },

  divider: { height: StyleSheet.hairlineWidth, marginBottom: 8 },

  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 48,
    paddingVertical: 64,
    gap: 12,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: { fontSize: 18, fontFamily: "Nunito_700Bold", textAlign: "center" },
  emptyDesc: { fontSize: 14, fontFamily: "Nunito_400Regular", textAlign: "center", lineHeight: 21 },

  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 13,
    gap: 14,
  },
  avatarWrap: { position: "relative" },
  avatar: { width: 52, height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 18, fontFamily: "Nunito_700Bold", color: "#FFFFFF" },
  onlineDot: {
    position: "absolute",
    bottom: 1,
    right: 1,
    width: 13,
    height: 13,
    borderRadius: 7,
    borderWidth: 2,
  },
  rowBody: { flex: 1, gap: 3 },
  rowTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  name: { fontSize: 15, fontFamily: "Nunito_700Bold" },
  time: { fontSize: 12, fontFamily: "Nunito_400Regular" },
  rowBottom: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  preview: { fontSize: 13, flex: 1 },
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { fontSize: 11, fontFamily: "Nunito_700Bold", color: "#FFFFFF" },

  notice: {
    flexDirection: "row",
    gap: 8,
    margin: 20,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
  },
  noticeText: { fontSize: 12, fontFamily: "Nunito_400Regular", flex: 1 },
});

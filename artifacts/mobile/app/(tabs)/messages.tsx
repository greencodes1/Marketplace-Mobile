import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MOCK_MATCHES } from "@/data/mockProfiles";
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
  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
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
        <Text style={[styles.title, { color: colors.foreground }]}>Messages</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPad, flexGrow: 1 }}
      >
        {MOCK_MATCHES.length === 0 && (
          <View style={styles.emptyState}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.muted }]}>
              <Feather name="message-circle" size={28} color={colors.mutedForeground} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No conversations yet
            </Text>
            <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
              Accept a request on the Requests tab to start chatting with a verified match.
            </Text>
          </View>
        )}

        {MOCK_MATCHES.map((match, index) => (
          <Pressable
            key={match.id}
            onPress={() => router.push(`/chat/${match.profile.id}`)}
            style={({ pressed }) => [
              styles.row,
              {
                borderBottomColor: colors.border,
                borderBottomWidth: index < MOCK_MATCHES.length - 1 ? 1 : 0,
                backgroundColor: pressed ? colors.muted : colors.background,
              },
            ]}
          >
            <View style={styles.avatarWrap}>
              <View
                style={[styles.avatar, { backgroundColor: match.profile.avatarColor }]}
              >
                <Text style={styles.avatarText}>{match.profile.initials}</Text>
              </View>
              {match.unread > 0 && (
                <View style={[styles.onlineDot, { backgroundColor: colors.primary, borderColor: colors.background }]} />
              )}
            </View>

            <View style={styles.rowBody}>
              <View style={styles.rowTop}>
                <Text style={[styles.name, { color: colors.foreground }]}>
                  {match.profile.name}
                </Text>
                <Text style={[styles.time, { color: colors.mutedForeground }]}>
                  {timeAgo(match.lastMessageAt)}
                </Text>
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

        {MOCK_MATCHES.length > 0 && (
          <View style={[styles.notice, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="shield" size={13} color={colors.primary} />
            <Text style={[styles.noticeText, { color: colors.mutedForeground }]}>
              All conversations are private and within Abroad. Off-platform contact requires mutual consent.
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
    paddingHorizontal: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  title: { fontSize: 28, fontFamily: "Nunito_700Bold", letterSpacing: -0.5 },

  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 48,
    paddingVertical: 80,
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
  emptyDesc: {
    fontSize: 14,
    fontFamily: "Nunito_400Regular",
    textAlign: "center",
    lineHeight: 21,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 14,
    gap: 14,
  },
  avatarWrap: { position: "relative" },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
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
  rowTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  name: { fontSize: 15, fontFamily: "Nunito_700Bold" },
  time: { fontSize: 12, fontFamily: "Nunito_400Regular" },
  rowBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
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
    gap: 10,
    margin: 20,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "flex-start",
  },
  noticeText: {
    fontSize: 12,
    fontFamily: "Nunito_400Regular",
    flex: 1,
    lineHeight: 18,
  },
});

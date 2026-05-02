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
        <Text style={[styles.title, { color: colors.foreground }]}>
          Messages
        </Text>
        <Pressable
          style={[styles.filterBtn, { backgroundColor: colors.secondary }]}
        >
          <Feather name="filter" size={14} color={colors.mutedForeground} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: bottomPad },
        ]}
      >
        {MOCK_MATCHES.length === 0 && (
          <View style={styles.emptyState}>
            <Feather name="message-circle" size={32} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No conversations yet
            </Text>
            <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
              Accept a request to start chatting with a verified match
            </Text>
          </View>
        )}

        {MOCK_MATCHES.map((match) => (
          <Pressable
            key={match.id}
            onPress={() => router.push(`/chat/${match.profile.id}`)}
            style={[
              styles.row,
              { borderBottomColor: colors.border },
            ]}
          >
            <View style={styles.avatarWrap}>
              <View
                style={[
                  styles.avatar,
                  { backgroundColor: match.profile.avatarColor },
                ]}
              >
                <Text style={styles.avatarText}>
                  {match.profile.initials}
                </Text>
              </View>
              {match.unread > 0 && (
                <View
                  style={[
                    styles.unreadDot,
                    { backgroundColor: colors.primary },
                  ]}
                />
              )}
            </View>

            <View style={styles.rowContent}>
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
                    styles.lastMessage,
                    {
                      color:
                        match.unread > 0
                          ? colors.foreground
                          : colors.mutedForeground,
                      fontFamily:
                        match.unread > 0
                          ? "Inter_500Medium"
                          : "Inter_400Regular",
                    },
                  ]}
                  numberOfLines={1}
                >
                  {match.lastMessage}
                </Text>
                {match.unread > 0 && (
                  <View
                    style={[
                      styles.unreadBadge,
                      { backgroundColor: colors.primary },
                    ]}
                  >
                    <Text
                      style={[
                        styles.unreadCount,
                        { color: colors.primaryForeground },
                      ]}
                    >
                      {match.unread}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </Pressable>
        ))}

        {MOCK_MATCHES.length > 0 && (
          <View
            style={[styles.safetyNote, { backgroundColor: colors.secondary }]}
          >
            <Feather name="shield" size={14} color={colors.primary} />
            <Text style={[styles.safetyText, { color: colors.mutedForeground }]}>
              All chats are within Corridor. Off-platform contact requires mutual consent.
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
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
  },
  filterBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flexGrow: 1,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 14,
  },
  avatarWrap: {
    position: "relative",
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 19,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  unreadDot: {
    position: "absolute",
    bottom: 1,
    right: 1,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: "#FBF8F4",
  },
  rowContent: {
    flex: 1,
    gap: 4,
  },
  rowTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  name: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  time: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  rowBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  lastMessage: {
    fontSize: 13,
    flex: 1,
    marginRight: 8,
  },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  unreadCount: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
  },
  safetyNote: {
    flexDirection: "row",
    gap: 8,
    margin: 16,
    padding: 12,
    borderRadius: 10,
    alignItems: "flex-start",
  },
  safetyText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    flex: 1,
    lineHeight: 17,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 80,
    gap: 12,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
  emptyDesc: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
});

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

import { IntentBadge } from "@/components/IntentBadge";
import { VerificationBadge } from "@/components/VerificationBadge";
import { INCOMING_REQUESTS } from "@/data/mockProfiles";
import { useColors } from "@/hooks/useColors";

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diff / (1000 * 60 * 60));
  if (h < 1) return "Just now";
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function RequestsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [requests, setRequests] = useState(INCOMING_REQUESTS);
  const [accepted, setAccepted] = useState<string[]>([]);
  const [declined, setDeclined] = useState<string[]>([]);

  function handleAccept(id: string) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setAccepted((prev) => [...prev, id]);
  }

  function handleDecline(id: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setDeclined((prev) => [...prev, id]);
  }

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const bottomPad = insets.bottom + (Platform.OS === "web" ? 34 : 84);

  const pending = requests.filter(
    (r) => !accepted.includes(r.id) && !declined.includes(r.id)
  );
  const resolvedAccepted = requests.filter((r) => accepted.includes(r.id));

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
          Requests
        </Text>
        {pending.length > 0 && (
          <View style={[styles.badge, { backgroundColor: colors.primary }]}>
            <Text style={[styles.badgeText, { color: colors.primaryForeground }]}>
              {pending.length}
            </Text>
          </View>
        )}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: bottomPad, paddingTop: 16 },
        ]}
      >
        {pending.length === 0 && resolvedAccepted.length === 0 && (
          <View style={styles.emptyState}>
            <Feather name="inbox" size={32} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No pending requests
            </Text>
            <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
              When someone sends you a priority request, it will appear here
            </Text>
          </View>
        )}

        {pending.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
              PENDING — {pending.length}
            </Text>
            {pending.map((req) => (
              <Pressable
                key={req.id}
                onPress={() => router.push(`/profile/${req.fromProfile.id}`)}
                style={[
                  styles.requestCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={styles.cardTop}>
                  <View
                    style={[
                      styles.avatar,
                      { backgroundColor: req.fromProfile.avatarColor },
                    ]}
                  >
                    <Text style={styles.avatarText}>
                      {req.fromProfile.initials}
                    </Text>
                  </View>
                  <View style={styles.cardMeta}>
                    <View style={styles.nameRow}>
                      <Text style={[styles.name, { color: colors.foreground }]}>
                        {req.fromProfile.name}, {req.fromProfile.age}
                      </Text>
                      <VerificationBadge
                        level={req.fromProfile.verificationLevel}
                        compact
                      />
                    </View>
                    <Text
                      style={[
                        styles.metaText,
                        { color: colors.mutedForeground },
                      ]}
                    >
                      {req.fromProfile.occupation} · {req.fromProfile.location},{" "}
                      {req.fromProfile.country}
                    </Text>
                    <View style={styles.intentRow}>
                      <IntentBadge intent={req.fromProfile.intent} />
                    </View>
                  </View>
                  <Text
                    style={[styles.timeAgo, { color: colors.mutedForeground }]}
                  >
                    {timeAgo(req.sentAt)}
                  </Text>
                </View>

                <View
                  style={[
                    styles.creditRow,
                    { backgroundColor: "#FFF8EB" },
                  ]}
                >
                  <Feather name="zap" size={13} color="#D4A040" />
                  <Text style={[styles.creditLabel, { color: "#B7791F" }]}>
                    {req.credits} credits attached
                  </Text>
                  <Text style={[styles.creditHint, { color: "#D4A040" }]}>
                    Yours if you accept
                  </Text>
                </View>

                <Text
                  style={[styles.message, { color: colors.foreground }]}
                  numberOfLines={3}
                >
                  "{req.message}"
                </Text>

                <View style={styles.actions}>
                  <Pressable
                    onPress={() => handleDecline(req.id)}
                    style={[
                      styles.declineBtn,
                      { borderColor: colors.border },
                    ]}
                  >
                    <Text
                      style={[
                        styles.declineText,
                        { color: colors.mutedForeground },
                      ]}
                    >
                      Decline
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleAccept(req.id)}
                    style={[
                      styles.acceptBtn,
                      { backgroundColor: colors.primary },
                    ]}
                  >
                    <Feather
                      name="check"
                      size={15}
                      color={colors.primaryForeground}
                    />
                    <Text
                      style={[
                        styles.acceptText,
                        { color: colors.primaryForeground },
                      ]}
                    >
                      Accept
                    </Text>
                  </Pressable>
                </View>
              </Pressable>
            ))}
          </>
        )}

        {resolvedAccepted.length > 0 && (
          <>
            <Text
              style={[
                styles.sectionTitle,
                { color: colors.mutedForeground, marginTop: 24 },
              ]}
            >
              ACCEPTED
            </Text>
            {resolvedAccepted.map((req) => (
              <Pressable
                key={req.id}
                onPress={() => router.push(`/chat/${req.fromProfile.id}`)}
                style={[
                  styles.acceptedCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: "#38A169",
                  },
                ]}
              >
                <View
                  style={[
                    styles.avatar,
                    { backgroundColor: req.fromProfile.avatarColor },
                  ]}
                >
                  <Text style={styles.avatarText}>
                    {req.fromProfile.initials}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.name, { color: colors.foreground }]}>
                    {req.fromProfile.name}
                  </Text>
                  <Text style={[styles.metaText, { color: "#38A169" }]}>
                    Matched — tap to chat
                  </Text>
                </View>
                <Feather
                  name="message-circle"
                  size={20}
                  color={colors.primary}
                />
              </Pressable>
            ))}
          </>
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
    gap: 10,
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 24,
    fontFamily: "Nunito_700Bold",
    letterSpacing: -0.3,
  },
  badge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    fontSize: 12,
    fontFamily: "Nunito_700Bold",
  },
  content: {
    paddingHorizontal: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Nunito_700Bold",
    letterSpacing: 1,
    marginBottom: 4,
  },
  requestCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  cardTop: {
    flexDirection: "row",
    gap: 12,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  avatarText: {
    fontSize: 18,
    fontFamily: "Nunito_700Bold",
    color: "#FFFFFF",
  },
  cardMeta: {
    flex: 1,
    gap: 3,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  name: {
    fontSize: 16,
    fontFamily: "Nunito_700Bold",
  },
  metaText: {
    fontSize: 12,
    fontFamily: "Nunito_400Regular",
  },
  intentRow: {
    flexDirection: "row",
    marginTop: 2,
  },
  timeAgo: {
    fontSize: 11,
    fontFamily: "Nunito_400Regular",
    flexShrink: 0,
  },
  creditRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
  },
  creditLabel: {
    fontSize: 13,
    fontFamily: "Nunito_600SemiBold",
    flex: 1,
  },
  creditHint: {
    fontSize: 12,
    fontFamily: "Nunito_500Medium",
  },
  message: {
    fontSize: 14,
    fontFamily: "Nunito_400Regular",
    lineHeight: 20,
    fontStyle: "italic",
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  declineBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: "center",
  },
  declineText: {
    fontSize: 14,
    fontFamily: "Nunito_500Medium",
  },
  acceptBtn: {
    flex: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 11,
    borderRadius: 10,
  },
  acceptText: {
    fontSize: 14,
    fontFamily: "Nunito_600SemiBold",
  },
  acceptedCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 14,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 80,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: "Nunito_600SemiBold",
  },
  emptyDesc: {
    fontSize: 14,
    fontFamily: "Nunito_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
});

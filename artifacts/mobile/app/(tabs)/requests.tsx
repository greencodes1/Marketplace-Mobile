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
  const [requests] = useState(INCOMING_REQUESTS);
  const [accepted, setAccepted] = useState<string[]>([]);
  const [declined, setDeclined] = useState<string[]>([]);

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const bottomPad = insets.bottom + (Platform.OS === "web" ? 34 : 84);

  const pending = requests.filter(
    (r) => !accepted.includes(r.id) && !declined.includes(r.id)
  );
  const resolvedAccepted = requests.filter((r) => accepted.includes(r.id));

  function handleAccept(id: string) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setAccepted((prev) => [...prev, id]);
  }

  function handleDecline(id: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setDeclined((prev) => [...prev, id]);
  }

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
        <View style={styles.headerLeft}>
          <Text style={[styles.title, { color: colors.foreground }]}>Requests</Text>
          {pending.length > 0 && (
            <View style={[styles.countBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.countText}>{pending.length}</Text>
            </View>
          )}
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad }]}
      >
        {pending.length === 0 && resolvedAccepted.length === 0 && (
          <View style={styles.emptyState}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.muted }]}>
              <Feather name="inbox" size={28} color={colors.mutedForeground} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No pending requests
            </Text>
            <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
              When someone sends you a priority request, it will appear here.
            </Text>
          </View>
        )}

        {pending.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
              PENDING
            </Text>
            {pending.map((req) => (
              <Pressable
                key={req.id}
                onPress={() => router.push(`/profile/${req.fromProfile.id}`)}
                style={[
                  styles.card,
                  {
                    backgroundColor: colors.card,
                    shadowColor: "#000",
                  },
                ]}
              >
                {/* Top: avatar + meta */}
                <View style={styles.cardTop}>
                  <View style={[styles.avatar, { backgroundColor: req.fromProfile.avatarColor }]}>
                    <Text style={styles.avatarText}>{req.fromProfile.initials}</Text>
                  </View>
                  <View style={styles.cardMeta}>
                    <View style={styles.nameRow}>
                      <Text style={[styles.name, { color: colors.foreground }]}>
                        {req.fromProfile.name}, {req.fromProfile.age}
                      </Text>
                      <VerificationBadge level={req.fromProfile.verificationLevel} compact />
                    </View>
                    <Text style={[styles.metaSub, { color: colors.mutedForeground }]}>
                      {req.fromProfile.occupation}
                    </Text>
                    <View style={{ marginTop: 4 }}>
                      <IntentBadge intent={req.fromProfile.intent} />
                    </View>
                  </View>
                  <Text style={[styles.timeAgo, { color: colors.mutedForeground }]}>
                    {timeAgo(req.sentAt)}
                  </Text>
                </View>

                {/* Credits row */}
                <View style={[styles.creditsRow, { backgroundColor: "#FFF8EC", borderColor: "#F5E0B0" }]}>
                  <Feather name="zap" size={13} color="#D4A040" />
                  <Text style={[styles.creditsLabel, { color: "#A07820" }]}>
                    {req.credits} credits attached
                  </Text>
                  <Text style={[styles.creditsHint, { color: "#D4A040" }]}>
                    Yours if you accept
                  </Text>
                </View>

                {/* Message */}
                <Text style={[styles.message, { color: colors.foreground }]}>
                  "{req.message}"
                </Text>

                {/* Actions */}
                <View style={styles.actions}>
                  <Pressable
                    onPress={() => handleDecline(req.id)}
                    style={[styles.declineBtn, { borderColor: colors.border }]}
                  >
                    <Text style={[styles.declineText, { color: colors.mutedForeground }]}>
                      Decline
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleAccept(req.id)}
                    style={[styles.acceptBtn, { backgroundColor: colors.primary }]}
                  >
                    <Feather name="check" size={15} color="#FFFFFF" />
                    <Text style={styles.acceptText}>Accept</Text>
                  </Pressable>
                </View>
              </Pressable>
            ))}
          </View>
        )}

        {resolvedAccepted.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
              MATCHED
            </Text>
            {resolvedAccepted.map((req) => (
              <Pressable
                key={req.id}
                onPress={() => router.push(`/chat/${req.fromProfile.id}`)}
                style={[
                  styles.matchedCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.success,
                  },
                ]}
              >
                <View style={[styles.avatar, { backgroundColor: req.fromProfile.avatarColor }]}>
                  <Text style={styles.avatarText}>{req.fromProfile.initials}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.name, { color: colors.foreground }]}>
                    {req.fromProfile.name}
                  </Text>
                  <Text style={[styles.metaSub, { color: colors.success }]}>
                    Matched · Tap to open chat
                  </Text>
                </View>
                <Feather name="message-circle" size={20} color={colors.primary} />
              </Pressable>
            ))}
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
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  title: { fontSize: 28, fontFamily: "Nunito_700Bold", letterSpacing: -0.5 },
  countBadge: {
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  countText: { fontSize: 13, fontFamily: "Nunito_700Bold", color: "#FFFFFF" },

  scroll: { paddingTop: 8 },

  emptyState: {
    alignItems: "center",
    paddingVertical: 80,
    paddingHorizontal: 48,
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

  section: { paddingHorizontal: 16, paddingTop: 16, gap: 12 },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Nunito_700Bold",
    letterSpacing: 1.2,
    marginBottom: 4,
    paddingHorizontal: 4,
  },

  card: {
    borderRadius: 16,
    padding: 16,
    gap: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTop: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  avatarText: { fontSize: 17, fontFamily: "Nunito_700Bold", color: "#FFFFFF" },
  cardMeta: { flex: 1, gap: 2 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  name: { fontSize: 16, fontFamily: "Nunito_700Bold" },
  metaSub: { fontSize: 12, fontFamily: "Nunito_400Regular" },
  timeAgo: { fontSize: 11, fontFamily: "Nunito_400Regular", flexShrink: 0 },

  creditsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
  },
  creditsLabel: { fontSize: 13, fontFamily: "Nunito_600SemiBold", flex: 1 },
  creditsHint: { fontSize: 12, fontFamily: "Nunito_500Medium" },

  message: {
    fontSize: 14,
    fontFamily: "Nunito_400Regular",
    lineHeight: 21,
    fontStyle: "italic",
  },

  actions: { flexDirection: "row", gap: 10 },
  declineBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: "center",
  },
  declineText: { fontSize: 14, fontFamily: "Nunito_600SemiBold" },
  acceptBtn: {
    flex: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
  },
  acceptText: { fontSize: 14, fontFamily: "Nunito_700Bold", color: "#FFFFFF" },

  matchedCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 14,
  },
});

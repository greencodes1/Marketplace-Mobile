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
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diff / (1000 * 60 * 60));
  if (h < 1) return "Just now";
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

type Tab = "pending" | "matched";

export default function RequestsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { acceptedRequestIds, declinedRequestIds, acceptRequest, declineRequest } = useApp();
  const [requests] = useState(INCOMING_REQUESTS);
  const [tab, setTab] = useState<Tab>("pending");

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const bottomPad = insets.bottom + (Platform.OS === "web" ? 34 : 84);

  const pending = requests.filter(
    (r) => !acceptedRequestIds.includes(r.id) && !declinedRequestIds.includes(r.id)
  );
  const matched = requests.filter((r) => acceptedRequestIds.includes(r.id));

  function handleAccept(id: string) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    acceptRequest(id);
  }

  function handleDecline(id: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    declineRequest(id);
  }

  const shown = tab === "pending" ? pending : matched;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 16, backgroundColor: colors.background }]}>
        <View style={styles.headerLeft}>
          <Text style={[styles.title, { color: colors.foreground }]}>Requests</Text>
          {pending.length > 0 && (
            <View style={[styles.countBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.countText}>{pending.length}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Tabs */}
      <View style={[styles.tabRow, { paddingHorizontal: 20, paddingBottom: 12, backgroundColor: colors.background }]}>
        {(["pending", "matched"] as Tab[]).map((t) => {
          const active = tab === t;
          return (
            <Pressable
              key={t}
              onPress={() => setTab(t)}
              style={[
                styles.tabBtn,
                {
                  backgroundColor: active ? colors.primary : colors.secondary,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.tabBtnText,
                  { color: active ? "#FFFFFF" : colors.mutedForeground },
                ]}
              >
                {t === "pending" ? `Pending${pending.length > 0 ? ` (${pending.length})` : ""}` : `Matched${matched.length > 0 ? ` (${matched.length})` : ""}`}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad }]}
      >
        {/* Empty state */}
        {shown.length === 0 && (
          <View style={styles.emptyState}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.muted }]}>
              <Feather name={tab === "pending" ? "inbox" : "heart"} size={28} color={colors.mutedForeground} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              {tab === "pending" ? "No pending requests" : "No matches yet"}
            </Text>
            <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
              {tab === "pending"
                ? "When someone sends you a priority request, it will appear here."
                : "Accept a request to create a match and open a chat."}
            </Text>
          </View>
        )}

        {/* Pending cards */}
        {tab === "pending" && pending.map((req) => (
          <Pressable
            key={req.id}
            onPress={() => router.push(`/profile/${req.fromProfile.id}`)}
            activeOpacity={0.97}
            style={[styles.card, { backgroundColor: colors.card, shadowColor: "#000" }]}
          >
            {/* Profile row */}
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
                <View style={styles.badgeWrap}>
                  <IntentBadge intent={req.fromProfile.intent} />
                </View>
              </View>
              <Text style={[styles.timeAgo, { color: colors.mutedForeground }]}>
                {timeAgo(req.sentAt)}
              </Text>
            </View>

            {/* Credits badge */}
            <View style={[styles.creditsRow, { backgroundColor: "#FDF6E3", borderColor: "#EDD98A" }]}>
              <Feather name="zap" size={13} color="#C79A10" />
              <Text style={[styles.creditsLabel, { color: "#8A6B00" }]}>
                {req.credits} credits attached
              </Text>
              <View style={[styles.creditsPill, { backgroundColor: "#F5E28A" }]}>
                <Text style={{ fontSize: 11, fontFamily: "Nunito_600SemiBold", color: "#8A6B00" }}>
                  Yours if you accept
                </Text>
              </View>
            </View>

            {/* Message */}
            <View style={[styles.messageWrap, { backgroundColor: colors.secondary, borderLeftColor: colors.primary }]}>
              <Text style={[styles.message, { color: colors.foreground }]}>
                "{req.message}"
              </Text>
            </View>

            {/* Actions */}
            <View style={styles.actions}>
              <Pressable
                onPress={() => handleDecline(req.id)}
                style={[styles.declineBtn, { borderColor: colors.border }]}
              >
                <Feather name="x" size={16} color={colors.mutedForeground} />
                <Text style={[styles.declineText, { color: colors.mutedForeground }]}>Decline</Text>
              </Pressable>
              <Pressable
                onPress={() => handleAccept(req.id)}
                style={[styles.acceptBtn, { backgroundColor: colors.primary }]}
              >
                <Feather name="check" size={16} color="#FFFFFF" />
                <Text style={styles.acceptText}>Accept & Chat</Text>
              </Pressable>
            </View>
          </Pressable>
        ))}

        {/* Matched cards */}
        {tab === "matched" && matched.map((req) => (
          <Pressable
            key={req.id}
            onPress={() => router.push(`/chat/${req.fromProfile.id}`)}
            style={[styles.matchedCard, { backgroundColor: colors.card, shadowColor: "#000" }]}
          >
            <View style={[styles.avatar, { backgroundColor: req.fromProfile.avatarColor }]}>
              <Text style={styles.avatarText}>{req.fromProfile.initials}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, { color: colors.foreground }]}>
                {req.fromProfile.name}, {req.fromProfile.age}
              </Text>
              <Text style={[styles.metaSub, { color: colors.mutedForeground }]}>
                {req.fromProfile.occupation}
              </Text>
            </View>
            <View style={[styles.chatBtn, { backgroundColor: colors.primary }]}>
              <Feather name="message-circle" size={15} color="#FFFFFF" />
              <Text style={styles.chatBtnText}>Chat</Text>
            </View>
          </Pressable>
        ))}

        {/* Info note */}
        {tab === "pending" && pending.length > 0 && (
          <View style={[styles.infoNote, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="info" size={12} color={colors.mutedForeground} />
            <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
              Declining a request returns the credits to the sender.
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
    paddingHorizontal: 24,
    paddingBottom: 12,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  title: { fontSize: 28, fontFamily: "Nunito_700Bold", letterSpacing: -0.5 },
  countBadge: {
    minWidth: 24, height: 24, borderRadius: 12,
    paddingHorizontal: 6, alignItems: "center", justifyContent: "center",
  },
  countText: { fontSize: 13, fontFamily: "Nunito_700Bold", color: "#FFFFFF" },

  tabRow: { flexDirection: "row", gap: 8 },
  tabBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 10,
    borderWidth: 1, alignItems: "center",
  },
  tabBtnText: { fontSize: 13, fontFamily: "Nunito_600SemiBold" },

  scroll: { paddingHorizontal: 16, paddingTop: 4, gap: 12 },

  emptyState: {
    alignItems: "center", paddingVertical: 72, paddingHorizontal: 48, gap: 12,
  },
  emptyIcon: {
    width: 64, height: 64, borderRadius: 32,
    alignItems: "center", justifyContent: "center", marginBottom: 4,
  },
  emptyTitle: { fontSize: 18, fontFamily: "Nunito_700Bold", textAlign: "center" },
  emptyDesc: { fontSize: 14, fontFamily: "Nunito_400Regular", textAlign: "center", lineHeight: 21 },

  card: {
    borderRadius: 18, padding: 16, gap: 12,
    shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 3,
  },
  cardTop: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  avatar: {
    width: 50, height: 50, borderRadius: 25,
    alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
  avatarText: { fontSize: 16, fontFamily: "Nunito_700Bold", color: "#FFFFFF" },
  cardMeta: { flex: 1, gap: 2 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  name: { fontSize: 15, fontFamily: "Nunito_700Bold" },
  metaSub: { fontSize: 12, fontFamily: "Nunito_400Regular" },
  badgeWrap: { marginTop: 4 },
  timeAgo: { fontSize: 11, fontFamily: "Nunito_400Regular", flexShrink: 0 },

  creditsRow: {
    flexDirection: "row", alignItems: "center", gap: 8,
    paddingHorizontal: 12, paddingVertical: 10,
    borderRadius: 10, borderWidth: 1,
  },
  creditsLabel: { fontSize: 13, fontFamily: "Nunito_600SemiBold", flex: 1 },
  creditsPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },

  messageWrap: {
    borderLeftWidth: 3, paddingLeft: 12, paddingVertical: 8,
    borderRadius: 4,
  },
  message: { fontSize: 14, fontFamily: "Nunito_400Regular", lineHeight: 21, fontStyle: "italic" },

  actions: { flexDirection: "row", gap: 10 },
  declineBtn: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 6, paddingVertical: 12, borderRadius: 12, borderWidth: 1.5,
  },
  declineText: { fontSize: 14, fontFamily: "Nunito_600SemiBold" },
  acceptBtn: {
    flex: 2, flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 6, paddingVertical: 12, borderRadius: 12,
  },
  acceptText: { fontSize: 14, fontFamily: "Nunito_700Bold", color: "#FFFFFF" },

  matchedCard: {
    flexDirection: "row", alignItems: "center", gap: 14,
    borderRadius: 16, padding: 14,
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2,
  },
  chatBtn: {
    flexDirection: "row", alignItems: "center", gap: 5,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
  },
  chatBtnText: { fontSize: 13, fontFamily: "Nunito_600SemiBold", color: "#FFFFFF" },

  infoNote: {
    flexDirection: "row", alignItems: "center", gap: 8,
    padding: 12, borderRadius: 10, borderWidth: 1, marginTop: 4,
  },
  infoText: { fontSize: 12, fontFamily: "Nunito_400Regular", flex: 1 },
});

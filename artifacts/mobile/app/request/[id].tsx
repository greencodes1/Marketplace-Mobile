import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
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

import { IntentBadge } from "@/components/IntentBadge";
import { VerificationBadge } from "@/components/VerificationBadge";
import { MOCK_PROFILES } from "@/data/mockProfiles";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const CREDIT_OPTIONS = [5, 10, 15, 20];

export default function SendRequestScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, updateUser } = useApp();
  const [credits, setCredits] = useState(10);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const profile = MOCK_PROFILES.find((p) => p.id === id);

  if (!profile) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground }}>Profile not found</Text>
      </View>
    );
  }

  async function handleSend() {
    if (user.credits < credits) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await updateUser({ credits: user.credits - credits });
    setSent(true);
  }

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const bottomPad = insets.bottom + (Platform.OS === "web" ? 34 : 24);

  if (sent) {
    return (
      <View
        style={[
          styles.successContainer,
          { backgroundColor: colors.background },
        ]}
      >
        <View
          style={[styles.successIcon, { backgroundColor: "#E6F4EA" }]}
        >
          <Feather name="send" size={28} color="#38A169" />
        </View>
        <Text style={[styles.successTitle, { color: colors.foreground }]}>
          Request sent
        </Text>
        <Text style={[styles.successDesc, { color: colors.mutedForeground }]}>
          Your priority request to {profile.name} has been sent with {credits}{" "}
          credits. You'll be notified when they respond.
        </Text>
        <View
          style={[styles.successNote, { backgroundColor: colors.secondary }]}
        >
          <Feather name="shield" size={14} color={colors.primary} />
          <Text style={[styles.successNoteText, { color: colors.mutedForeground }]}>
            If declined or ignored, your credits are returned.
          </Text>
        </View>
        <Pressable
          onPress={() => router.replace("/(tabs)/discover")}
          style={[styles.doneBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.doneBtnText, { color: colors.primaryForeground }]}>
            Back to Discover
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 16,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Pressable onPress={() => router.back()} style={styles.closeBtn}>
          <Feather name="x" size={20} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.title, { color: colors.foreground }]}>
          Priority Request
        </Text>
        <View
          style={[styles.creditPill, { backgroundColor: colors.secondary }]}
        >
          <Feather name="zap" size={12} color={colors.accent} />
          <Text style={[styles.creditCount, { color: colors.foreground }]}>
            {user.credits}
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: bottomPad },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.profilePreview, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View
            style={[styles.avatar, { backgroundColor: profile.avatarColor }]}
          >
            <Text style={styles.avatarText}>{profile.initials}</Text>
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={[styles.profileName, { color: colors.foreground }]}>
              {profile.name}, {profile.age}
            </Text>
            <Text style={[styles.profileMeta, { color: colors.mutedForeground }]}>
              {profile.location}, {profile.country}
            </Text>
            <View style={styles.profileBadges}>
              <IntentBadge intent={profile.intent} />
              <VerificationBadge level={profile.verificationLevel} compact />
            </View>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Attach credits
          </Text>
          <Text style={[styles.sectionDesc, { color: colors.mutedForeground }]}>
            Credits signal your serious intent. If accepted, they earn these credits. If declined, yours are returned.
          </Text>
        </View>

        <View style={styles.creditOptions}>
          {CREDIT_OPTIONS.map((c) => (
            <Pressable
              key={c}
              onPress={() => {
                setCredits(c);
                Haptics.selectionAsync();
              }}
              style={[
                styles.creditOption,
                {
                  backgroundColor:
                    credits === c ? colors.primary : colors.secondary,
                  borderColor:
                    credits === c ? colors.primary : colors.border,
                },
              ]}
            >
              <Feather
                name="zap"
                size={13}
                color={credits === c ? colors.primaryForeground : colors.accent}
              />
              <Text
                style={[
                  styles.creditOptionText,
                  {
                    color:
                      credits === c
                        ? colors.primaryForeground
                        : colors.foreground,
                  },
                ]}
              >
                {c}
              </Text>
            </Pressable>
          ))}
        </View>

        {user.credits < credits && (
          <View
            style={[styles.insufficientNote, { backgroundColor: "#FEF2F2" }]}
          >
            <Feather name="alert-circle" size={14} color={colors.destructive} />
            <Text style={[styles.insufficientText, { color: colors.destructive }]}>
              You only have {user.credits} credits.{" "}
              <Text
                onPress={() => router.push("/subscription")}
                style={{ textDecorationLine: "underline" }}
              >
                Get more
              </Text>
            </Text>
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Add a message
          </Text>
          <Text style={[styles.sectionDesc, { color: colors.mutedForeground }]}>
            Be genuine and specific. Generic openers get ignored.
          </Text>
        </View>

        <TextInput
          style={[
            styles.messageInput,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              color: colors.foreground,
            },
          ]}
          placeholder="Share what genuinely drew you to their profile..."
          placeholderTextColor={colors.mutedForeground}
          value={message}
          onChangeText={setMessage}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          maxLength={300}
        />

        <View style={[styles.policyNote, { backgroundColor: colors.secondary }]}>
          <Feather name="info" size={13} color={colors.primary} />
          <Text style={[styles.policyText, { color: colors.mutedForeground }]}>
            Money requests and off-platform contact requests are strictly prohibited and will result in a ban.
          </Text>
        </View>

        <Pressable
          onPress={handleSend}
          disabled={user.credits < credits}
          style={[
            styles.sendBtn,
            {
              backgroundColor:
                user.credits >= credits ? colors.primary : colors.muted,
            },
          ]}
        >
          <Feather
            name="send"
            size={16}
            color={
              user.credits >= credits
                ? colors.primaryForeground
                : colors.mutedForeground
            }
          />
          <Text
            style={[
              styles.sendBtnText,
              {
                color:
                  user.credits >= credits
                    ? colors.primaryForeground
                    : colors.mutedForeground,
              },
            ]}
          >
            Send {credits} credits with request
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  closeBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 17,
    fontFamily: "Nunito_700Bold",
  },
  creditPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  creditCount: {
    fontSize: 13,
    fontFamily: "Nunito_600SemiBold",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 16,
  },
  profilePreview: {
    flexDirection: "row",
    gap: 14,
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 18,
    fontFamily: "Nunito_700Bold",
    color: "#FFFFFF",
  },
  profileName: {
    fontSize: 16,
    fontFamily: "Nunito_700Bold",
  },
  profileMeta: {
    fontSize: 12,
    fontFamily: "Nunito_400Regular",
  },
  profileBadges: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    marginTop: 2,
  },
  sectionHeader: {
    gap: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Nunito_600SemiBold",
  },
  sectionDesc: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    lineHeight: 18,
  },
  creditOptions: {
    flexDirection: "row",
    gap: 10,
  },
  creditOption: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  creditOptionText: {
    fontSize: 16,
    fontFamily: "Nunito_700Bold",
  },
  insufficientNote: {
    flexDirection: "row",
    gap: 8,
    padding: 10,
    borderRadius: 8,
    alignItems: "flex-start",
  },
  insufficientText: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    flex: 1,
  },
  messageInput: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    minHeight: 110,
  },
  policyNote: {
    flexDirection: "row",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    alignItems: "flex-start",
  },
  policyText: {
    fontSize: 12,
    fontFamily: "Nunito_400Regular",
    flex: 1,
    lineHeight: 17,
  },
  sendBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
  },
  sendBtnText: {
    fontSize: 15,
    fontFamily: "Nunito_600SemiBold",
  },
  successContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 16,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  successTitle: {
    fontSize: 24,
    fontFamily: "Nunito_700Bold",
  },
  successDesc: {
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    textAlign: "center",
    lineHeight: 22,
  },
  successNote: {
    flexDirection: "row",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    alignItems: "flex-start",
    width: "100%",
  },
  successNoteText: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    flex: 1,
    lineHeight: 18,
  },
  doneBtn: {
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 14,
    marginTop: 8,
  },
  doneBtnText: {
    fontSize: 15,
    fontFamily: "Nunito_600SemiBold",
  },
});

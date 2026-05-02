import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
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

import { IntentBadge } from "@/components/IntentBadge";
import { VerificationBadge } from "@/components/VerificationBadge";
import { MOCK_PROFILES } from "@/data/mockProfiles";
import { useColors } from "@/hooks/useColors";

const TIMELINE_LABELS: Record<string, string> = {
  "0-3months": "Within 3 months",
  "3-12months": "3–12 months",
  "12months+": "12+ months",
};

const RELOCATE_LABELS: Record<string, string> = {
  yes: "Open to relocating",
  no: "Not planning to relocate",
  maybe: "Open to it depending on the person",
};

export default function ProfileDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const profile = MOCK_PROFILES.find((p) => p.id === id);

  if (!profile) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground }}>Profile not found</Text>
      </View>
    );
  }

  const bottomPad = insets.bottom + (Platform.OS === "web" ? 34 : 24);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPad }}
      >
        <View
          style={[
            styles.hero,
            { backgroundColor: profile.avatarColor },
          ]}
        >
          <Text style={styles.heroInitials}>{profile.initials}</Text>
        </View>

        <View style={styles.body}>
          <View style={styles.nameRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, { color: colors.foreground }]}>
                {profile.name}, {profile.age}
              </Text>
              <Text style={[styles.location, { color: colors.mutedForeground }]}>
                {profile.location}, {profile.country} {profile.flag}
              </Text>
              <Text style={[styles.occupation, { color: colors.mutedForeground }]}>
                {profile.occupation}
              </Text>
            </View>
          </View>

          <View style={styles.badgeRow}>
            <IntentBadge intent={profile.intent} />
            <VerificationBadge level={profile.verificationLevel} />
          </View>

          <View
            style={[
              styles.corridorCard,
              { backgroundColor: colors.secondary },
            ]}
          >
            <Feather name="map-pin" size={14} color={colors.primary} />
            <Text style={[styles.corridorText, { color: colors.foreground }]}>
              {profile.corridor}
            </Text>
          </View>

          <View style={[styles.section, { borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
              BIO
            </Text>
            <Text style={[styles.bioText, { color: colors.foreground }]}>
              {profile.bio}
            </Text>
          </View>

          <View style={[styles.section, { borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
              INTENT & TIMELINE
            </Text>
            <View style={styles.infoRow}>
              <Feather name="target" size={14} color={colors.primary} />
              <Text style={[styles.infoText, { color: colors.foreground }]}>
                {TIMELINE_LABELS[profile.timeline] || profile.timeline}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Feather name="globe" size={14} color={colors.primary} />
              <Text style={[styles.infoText, { color: colors.foreground }]}>
                {RELOCATE_LABELS[profile.willingToRelocate]}
              </Text>
            </View>
          </View>

          <View style={[styles.section, { borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
              LANGUAGES
            </Text>
            <View style={styles.tagRow}>
              {profile.languages.map((lang) => (
                <View
                  key={lang}
                  style={[styles.tag, { backgroundColor: colors.secondary }]}
                >
                  <Text style={[styles.tagText, { color: colors.foreground }]}>
                    {lang}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {profile.religion ? (
            <View style={[styles.section, { borderColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
                FAITH
              </Text>
              <View style={styles.infoRow}>
                <Feather name="heart" size={14} color={colors.primary} />
                <Text style={[styles.infoText, { color: colors.foreground }]}>
                  {profile.religion}
                </Text>
              </View>
            </View>
          ) : null}

          <View
            style={[styles.safetyNote, { backgroundColor: colors.secondary }]}
          >
            <Feather name="shield" size={14} color={colors.primary} />
            <Text style={[styles.safetyText, { color: colors.mutedForeground }]}>
              All interactions are rate-limited and monitored for scam patterns. Stay safe.
            </Text>
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            backgroundColor: colors.background,
            borderTopColor: colors.border,
            paddingBottom: Math.max(insets.bottom + (Platform.OS === "web" ? 34 : 0), 16),
          },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          style={[styles.backBtn, { borderColor: colors.border }]}
        >
          <Feather name="x" size={18} color={colors.mutedForeground} />
        </Pressable>
        <Pressable
          onPress={() => router.push(`/request/${profile.id}`)}
          style={[styles.sendBtn, { backgroundColor: colors.primary }]}
        >
          <Feather name="send" size={16} color={colors.primaryForeground} />
          <Text style={[styles.sendBtnText, { color: colors.primaryForeground }]}>
            Send Priority Request
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  hero: {
    height: 260,
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 24,
  },
  heroInitials: {
    fontSize: 56,
    fontFamily: "Inter_700Bold",
    color: "rgba(255,255,255,0.85)",
  },
  body: {
    padding: 20,
    gap: 16,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  name: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
  },
  location: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  occupation: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    marginTop: 1,
  },
  badgeRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  corridorCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  corridorText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  section: {
    borderTopWidth: 1,
    paddingTop: 16,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1,
  },
  bioText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 23,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  infoText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  tagRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  safetyNote: {
    flexDirection: "row",
    gap: 8,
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
  footer: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  backBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  sendBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
});

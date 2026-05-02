import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

type Intent = "marriage" | "long-term" | "dating" | "friendship";

const INTENT_OPTIONS: {
  value: Intent;
  label: string;
  desc: string;
  icon: React.ComponentProps<typeof Feather>["name"];
}[] = [
  { value: "marriage", label: "Marriage", desc: "Seeking a life partner", icon: "heart" },
  { value: "long-term", label: "Long-term", desc: "Serious, with future potential", icon: "anchor" },
  { value: "dating", label: "Dating", desc: "Getting to know each other first", icon: "coffee" },
  { value: "friendship", label: "Friendship", desc: "Building genuine connection", icon: "users" },
];

const TIMELINE_OPTIONS = [
  { value: "0-3months", label: "Within 3 months" },
  { value: "3-12months", label: "3 – 12 months" },
  { value: "12months+", label: "12+ months, no rush" },
];

const RELOCATE_OPTIONS = [
  { value: "yes", label: "Yes, open to it" },
  { value: "maybe", label: "Maybe, depends" },
  { value: "no", label: "Not planning to" },
];

const STEPS = ["About you", "What you seek", "Your timeline", "Your story"];

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { updateUser } = useApp();

  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [location, setLocation] = useState("");
  const [country, setCountry] = useState("");
  const [occupation, setOccupation] = useState("");
  const [intent, setIntent] = useState<Intent | "">("");
  const [timeline, setTimeline] = useState("");
  const [relocate, setRelocate] = useState("");
  const [bio, setBio] = useState("");

  const totalSteps = STEPS.length;

  async function handleNext() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step < totalSteps - 1) {
      setStep((s) => s + 1);
    } else {
      await updateUser({
        name,
        age: parseInt(age) || 25,
        location,
        country,
        occupation,
        intent: (intent as Intent) || "long-term",
        timeline: (timeline as "0-3months" | "3-12months" | "12months+") || "3-12months",
        willingToRelocate: (relocate as "yes" | "no" | "maybe") || "maybe",
        bio,
        isOnboarded: true,
      });
      router.replace("/(tabs)/discover");
    }
  }

  function handleBack() {
    if (step > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setStep((s) => s - 1);
    }
  }

  const canNext = () => {
    if (step === 0) return name.trim().length > 0 && age.trim().length > 0;
    if (step === 1) return intent !== "";
    if (step === 2) return timeline !== "" && relocate !== "";
    return true;
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: insets.top + (Platform.OS === "web" ? 67 : 24),
            paddingBottom: insets.bottom + 48,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Top bar */}
        <View style={styles.topBar}>
          {step > 0 ? (
            <Pressable onPress={handleBack} style={styles.backBtn}>
              <Feather name="arrow-left" size={20} color={colors.foreground} />
            </Pressable>
          ) : (
            <View style={styles.backBtn} />
          )}
          <Text style={[styles.wordmark, { color: colors.primary }]}>Abroad</Text>
          <Text style={[styles.stepCounter, { color: colors.mutedForeground }]}>
            {step + 1} / {totalSteps}
          </Text>
        </View>

        {/* Progress track */}
        <View style={[styles.trackWrap, { backgroundColor: colors.border }]}>
          <View
            style={[
              styles.trackFill,
              {
                backgroundColor: colors.primary,
                width: `${((step + 1) / totalSteps) * 100}%`,
              },
            ]}
          />
        </View>

        {/* Step label */}
        <Text style={[styles.stepLabel, { color: colors.mutedForeground }]}>
          {STEPS[step].toUpperCase()}
        </Text>

        {/* ── Step 0: About you ── */}
        {step === 0 && (
          <View style={styles.stepContent}>
            <Text style={[styles.heading, { color: colors.foreground }]}>
              Tell us about yourself
            </Text>
            <Text style={[styles.subheading, { color: colors.mutedForeground }]}>
              This is what others will see on your profile.
            </Text>

            {[
              { value: name, setter: setName, label: "Full name", keyboard: "default" as const },
              { value: age, setter: setAge, label: "Age", keyboard: "number-pad" as const },
              { value: location, setter: setLocation, label: "City (e.g. Lagos)", keyboard: "default" as const },
              { value: country, setter: setCountry, label: "Country", keyboard: "default" as const },
              { value: occupation, setter: setOccupation, label: "Occupation", keyboard: "default" as const },
            ].map((field) => (
              <View key={field.label} style={styles.fieldWrap}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
                  {field.label}
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      color: colors.foreground,
                    },
                  ]}
                  placeholderTextColor={colors.mutedForeground}
                  value={field.value}
                  onChangeText={field.setter}
                  keyboardType={field.keyboard}
                  autoCapitalize="words"
                />
              </View>
            ))}
          </View>
        )}

        {/* ── Step 1: Intent ── */}
        {step === 1 && (
          <View style={styles.stepContent}>
            <Text style={[styles.heading, { color: colors.foreground }]}>
              What are you looking for?
            </Text>
            <Text style={[styles.subheading, { color: colors.mutedForeground }]}>
              Be honest — this helps us match you with people who share your goals.
            </Text>
            {INTENT_OPTIONS.map((opt) => {
              const active = intent === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => {
                    setIntent(opt.value);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                  style={[
                    styles.intentCard,
                    {
                      backgroundColor: active ? colors.primary : colors.card,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <View style={styles.intentIconWrap}>
                    <Feather name={opt.icon} size={18} color={active ? "#FFFFFF" : colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.intentLabel,
                        { color: active ? "#FFFFFF" : colors.foreground },
                      ]}
                    >
                      {opt.label}
                    </Text>
                    <Text
                      style={[
                        styles.intentDesc,
                        { color: active ? "rgba(255,255,255,0.75)" : colors.mutedForeground },
                      ]}
                    >
                      {opt.desc}
                    </Text>
                  </View>
                  {active && (
                    <Feather name="check-circle" size={18} color="#FFFFFF" />
                  )}
                </Pressable>
              );
            })}
          </View>
        )}

        {/* ── Step 2: Timeline ── */}
        {step === 2 && (
          <View style={styles.stepContent}>
            <Text style={[styles.heading, { color: colors.foreground }]}>
              Your timeline
            </Text>
            <Text style={[styles.subheading, { color: colors.mutedForeground }]}>
              This helps avoid wasting each other's time.
            </Text>

            <Text style={[styles.groupLabel, { color: colors.mutedForeground }]}>
              WHEN ARE YOU READY TO COMMIT?
            </Text>
            {TIMELINE_OPTIONS.map((opt) => {
              const active = timeline === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => {
                    setTimeline(opt.value);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                  style={[
                    styles.rowOption,
                    {
                      backgroundColor: active ? colors.primary : colors.card,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.rowOptionLabel,
                      { color: active ? "#FFFFFF" : colors.foreground },
                    ]}
                  >
                    {opt.label}
                  </Text>
                  {active && <Feather name="check" size={16} color="#FFFFFF" />}
                </Pressable>
              );
            })}

            <Text
              style={[
                styles.groupLabel,
                { color: colors.mutedForeground, marginTop: 24 },
              ]}
            >
              OPEN TO RELOCATION?
            </Text>
            {RELOCATE_OPTIONS.map((opt) => {
              const active = relocate === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => {
                    setRelocate(opt.value);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                  style={[
                    styles.rowOption,
                    {
                      backgroundColor: active ? colors.primary : colors.card,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.rowOptionLabel,
                      { color: active ? "#FFFFFF" : colors.foreground },
                    ]}
                  >
                    {opt.label}
                  </Text>
                  {active && <Feather name="check" size={16} color="#FFFFFF" />}
                </Pressable>
              );
            })}
          </View>
        )}

        {/* ── Step 3: Bio ── */}
        {step === 3 && (
          <View style={styles.stepContent}>
            <Text style={[styles.heading, { color: colors.foreground }]}>
              Tell your story
            </Text>
            <Text style={[styles.subheading, { color: colors.mutedForeground }]}>
              A few sentences about who you are and what matters to you. Be genuine — authenticity attracts the right people.
            </Text>
            <TextInput
              style={[
                styles.textArea,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  color: colors.foreground,
                },
              ]}
              placeholder="e.g. I'm a software engineer in Chicago who values family, honest communication, and long walks through new neighbourhoods..."
              placeholderTextColor={colors.mutedForeground}
              value={bio}
              onChangeText={setBio}
              multiline
              textAlignVertical="top"
            />
            <View
              style={[
                styles.trustNote,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <Feather name="shield" size={14} color={colors.primary} />
              <Text style={[styles.trustText, { color: colors.mutedForeground }]}>
                Your profile is only visible to verified members with aligned intent.
              </Text>
            </View>
          </View>
        )}

        {/* CTA */}
        <Pressable
          onPress={handleNext}
          disabled={!canNext()}
          style={[
            styles.cta,
            {
              backgroundColor: canNext() ? colors.primary : colors.border,
              opacity: canNext() ? 1 : 0.7,
            },
          ]}
        >
          <Text
            style={[
              styles.ctaText,
              { color: canNext() ? "#FFFFFF" : colors.mutedForeground },
            ]}
          >
            {step === totalSteps - 1 ? "Create my profile" : "Continue"}
          </Text>
          <Feather
            name="arrow-right"
            size={18}
            color={canNext() ? "#FFFFFF" : colors.mutedForeground}
          />
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 24 },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  wordmark: { fontSize: 20, fontFamily: "Nunito_700Bold", letterSpacing: -0.3 },
  stepCounter: { fontSize: 13, fontFamily: "Nunito_500Medium" },

  trackWrap: { height: 3, borderRadius: 2, marginBottom: 24, overflow: "hidden" },
  trackFill: { height: "100%", borderRadius: 2 },

  stepLabel: {
    fontSize: 11,
    fontFamily: "Nunito_700Bold",
    letterSpacing: 1.2,
    marginBottom: 16,
  },

  stepContent: { gap: 10, marginBottom: 32 },

  heading: {
    fontSize: 26,
    fontFamily: "Nunito_700Bold",
    letterSpacing: -0.4,
    lineHeight: 32,
    marginBottom: 4,
  },
  subheading: {
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    lineHeight: 22,
    marginBottom: 8,
  },

  // Form fields
  fieldWrap: { gap: 6 },
  fieldLabel: { fontSize: 12, fontFamily: "Nunito_600SemiBold", letterSpacing: 0.3 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 16,
    fontFamily: "Nunito_400Regular",
  },

  // Intent cards
  intentCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  intentIconWrap: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(196,82,106,0.1)" },
  intentLabel: { fontSize: 16, fontFamily: "Nunito_700Bold" },
  intentDesc: { fontSize: 13, fontFamily: "Nunito_400Regular", marginTop: 1 },

  // Row options (timeline, relocate)
  groupLabel: {
    fontSize: 11,
    fontFamily: "Nunito_700Bold",
    letterSpacing: 1,
    marginBottom: 6,
  },
  rowOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rowOptionLabel: { fontSize: 15, fontFamily: "Nunito_600SemiBold" },

  // Bio
  textArea: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    minHeight: 140,
    lineHeight: 22,
  },
  trustNote: {
    flexDirection: "row",
    gap: 10,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "flex-start",
  },
  trustText: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    flex: 1,
    lineHeight: 19,
  },

  // CTA
  cta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 17,
    borderRadius: 14,
    shadowColor: "#C4526A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  ctaText: { fontSize: 16, fontFamily: "Nunito_700Bold" },
});

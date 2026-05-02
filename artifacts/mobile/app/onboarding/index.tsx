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

const INTENT_OPTIONS: { value: Intent; label: string; desc: string }[] = [
  { value: "marriage", label: "Marriage", desc: "Seeking a life partner" },
  {
    value: "long-term",
    label: "Long-term",
    desc: "Serious relationship with future potential",
  },
  { value: "dating", label: "Dating", desc: "Getting to know someone first" },
  {
    value: "friendship",
    label: "Friendship",
    desc: "Building genuine connection",
  },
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

  const totalSteps = 4;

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

  const canNext = () => {
    if (step === 0) return name.trim().length > 0 && age.trim().length > 0;
    if (step === 1) return intent !== "";
    if (step === 2) return timeline !== "" && relocate !== "";
    return true;
  };

  const steps = [
    "About you",
    "Your intent",
    "Your timeline",
    "Your story",
  ];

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
            paddingTop:
              insets.top + (Platform.OS === "web" ? 67 : 24),
            paddingBottom: insets.bottom + 40,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={[styles.wordmark, { color: colors.primary }]}>
            Corridor
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Cross-border connections, built on trust
          </Text>
        </View>

        <View style={styles.progressRow}>
          {Array.from({ length: totalSteps }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.progressDot,
                {
                  backgroundColor:
                    i <= step ? colors.primary : colors.border,
                  width: i === step ? 24 : 8,
                },
              ]}
            />
          ))}
        </View>

        <Text style={[styles.stepLabel, { color: colors.mutedForeground }]}>
          Step {step + 1} of {totalSteps} — {steps[step]}
        </Text>

        {step === 0 && (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>
              Tell us about yourself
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
              placeholder="Your name"
              placeholderTextColor={colors.mutedForeground}
              value={name}
              onChangeText={setName}
              autoFocus
            />
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  color: colors.foreground,
                },
              ]}
              placeholder="Your age"
              placeholderTextColor={colors.mutedForeground}
              value={age}
              onChangeText={setAge}
              keyboardType="number-pad"
            />
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  color: colors.foreground,
                },
              ]}
              placeholder="Your city (e.g. New York)"
              placeholderTextColor={colors.mutedForeground}
              value={location}
              onChangeText={setLocation}
            />
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  color: colors.foreground,
                },
              ]}
              placeholder="Your country"
              placeholderTextColor={colors.mutedForeground}
              value={country}
              onChangeText={setCountry}
            />
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  color: colors.foreground,
                },
              ]}
              placeholder="Your occupation"
              placeholderTextColor={colors.mutedForeground}
              value={occupation}
              onChangeText={setOccupation}
            />
          </View>
        )}

        {step === 1 && (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>
              What are you looking for?
            </Text>
            <Text style={[styles.stepDesc, { color: colors.mutedForeground }]}>
              Be honest — this helps us match you with people who share your goals.
            </Text>
            {INTENT_OPTIONS.map((opt) => (
              <Pressable
                key={opt.value}
                onPress={() => {
                  setIntent(opt.value);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                style={[
                  styles.optionCard,
                  {
                    backgroundColor:
                      intent === opt.value ? colors.primary : colors.card,
                    borderColor:
                      intent === opt.value ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.optionLabel,
                    {
                      color:
                        intent === opt.value
                          ? colors.primaryForeground
                          : colors.foreground,
                    },
                  ]}
                >
                  {opt.label}
                </Text>
                <Text
                  style={[
                    styles.optionDesc,
                    {
                      color:
                        intent === opt.value
                          ? "rgba(255,255,255,0.8)"
                          : colors.mutedForeground,
                    },
                  ]}
                >
                  {opt.desc}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        {step === 2 && (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>
              Your timeline
            </Text>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
              When are you ready to commit?
            </Text>
            {TIMELINE_OPTIONS.map((opt) => (
              <Pressable
                key={opt.value}
                onPress={() => {
                  setTimeline(opt.value);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                style={[
                  styles.optionRow,
                  {
                    backgroundColor:
                      timeline === opt.value ? colors.primary : colors.card,
                    borderColor:
                      timeline === opt.value ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.optionLabel,
                    {
                      color:
                        timeline === opt.value
                          ? colors.primaryForeground
                          : colors.foreground,
                    },
                  ]}
                >
                  {opt.label}
                </Text>
                {timeline === opt.value && (
                  <Feather name="check" size={16} color={colors.primaryForeground} />
                )}
              </Pressable>
            ))}

            <Text
              style={[
                styles.sectionLabel,
                { color: colors.mutedForeground, marginTop: 24 },
              ]}
            >
              Open to relocation?
            </Text>
            {RELOCATE_OPTIONS.map((opt) => (
              <Pressable
                key={opt.value}
                onPress={() => {
                  setRelocate(opt.value);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                style={[
                  styles.optionRow,
                  {
                    backgroundColor:
                      relocate === opt.value ? colors.primary : colors.card,
                    borderColor:
                      relocate === opt.value ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.optionLabel,
                    {
                      color:
                        relocate === opt.value
                          ? colors.primaryForeground
                          : colors.foreground,
                    },
                  ]}
                >
                  {opt.label}
                </Text>
                {relocate === opt.value && (
                  <Feather name="check" size={16} color={colors.primaryForeground} />
                )}
              </Pressable>
            ))}
          </View>
        )}

        {step === 3 && (
          <View style={styles.stepContent}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>
              Tell your story
            </Text>
            <Text style={[styles.stepDesc, { color: colors.mutedForeground }]}>
              A few sentences about who you are and what matters to you. Be genuine.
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
              placeholder="e.g. I'm a software engineer in Chicago who values family and honest communication..."
              placeholderTextColor={colors.mutedForeground}
              value={bio}
              onChangeText={setBio}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
            <View
              style={[styles.trustNote, { backgroundColor: colors.secondary }]}
            >
              <Feather name="shield" size={14} color={colors.primary} />
              <Text style={[styles.trustText, { color: colors.mutedForeground }]}>
                Your profile is only visible to verified members with aligned intent.
              </Text>
            </View>
          </View>
        )}

        <Pressable
          onPress={handleNext}
          disabled={!canNext()}
          style={[
            styles.nextButton,
            {
              backgroundColor: canNext() ? colors.primary : colors.muted,
            },
          ]}
        >
          <Text
            style={[
              styles.nextButtonText,
              { color: canNext() ? colors.primaryForeground : colors.mutedForeground },
            ]}
          >
            {step === totalSteps - 1 ? "Create my profile" : "Continue"}
          </Text>
          <Feather
            name="arrow-right"
            size={18}
            color={canNext() ? colors.primaryForeground : colors.mutedForeground}
          />
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
  },
  header: {
    marginBottom: 32,
  },
  wordmark: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginTop: 4,
  },
  progressRow: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    marginBottom: 8,
  },
  progressDot: {
    height: 4,
    borderRadius: 2,
  },
  stepLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    marginBottom: 28,
  },
  stepContent: {
    gap: 12,
    marginBottom: 32,
  },
  stepTitle: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  stepDesc: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
    marginBottom: 4,
  },
  sectionLabel: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    minHeight: 120,
  },
  optionCard: {
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 16,
  },
  optionRow: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  optionLabel: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  optionDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: 3,
  },
  trustNote: {
    flexDirection: "row",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    alignItems: "flex-start",
  },
  trustText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    flex: 1,
    lineHeight: 18,
  },
  nextButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 14,
  },
  nextButtonText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});

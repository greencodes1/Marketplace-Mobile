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

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const TIERS = [
  {
    id: "basic",
    name: "Basic",
    price: "$10 / month",
    credits: 30,
    features: [
      "30 credits / month",
      "Up to 5 priority requests / day",
      "Basic filters",
      "Access to 1 Serious Intent cohort",
    ],
    highlight: false,
  },
  {
    id: "plus",
    name: "Plus",
    price: "$25 / month",
    credits: 80,
    features: [
      "80 credits / month",
      "Up to 15 requests / day",
      "Advanced filters (religion, timeline, corridor)",
      "Priority profile placement",
      "ID Verification access",
      "Unlimited cohort access",
    ],
    highlight: true,
  },
  {
    id: "premium",
    name: "Premium",
    price: "$50 / month",
    credits: 200,
    features: [
      "200 credits / month",
      "Unlimited requests",
      "High visibility boost",
      "Concierge matchmaking access",
      "Background check bundle",
      "All cohorts + events",
    ],
    highlight: false,
  },
];

const CREDIT_PACKS = [
  { amount: 20, price: "$5", bonus: "" },
  { amount: 50, price: "$10", bonus: "Popular" },
  { amount: 120, price: "$20", bonus: "Best value" },
];

export default function SubscriptionScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, updateUser } = useApp();
  const [selected, setSelected] = useState<string | null>(null);
  const [tab, setTab] = useState<"plans" | "credits">("plans");

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const bottomPad = insets.bottom + (Platform.OS === "web" ? 34 : 24);

  async function handleSubscribe() {
    if (!selected) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const tier = TIERS.find((t) => t.id === selected);
    if (tier) {
      await updateUser({
        subscriptionTier: selected as "basic" | "plus" | "premium",
        credits: user.credits + tier.credits,
      });
    }
    router.back();
  }

  async function handleBuyCredits(amount: number) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await updateUser({ credits: user.credits + amount });
    router.back();
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          { paddingTop: topPad + 16, borderBottomColor: colors.border },
        ]}
      >
        <Pressable onPress={() => router.back()} style={styles.closeBtn}>
          <Feather name="x" size={20} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.title, { color: colors.foreground }]}>
          Upgrade Abroad
        </Text>
        <View
          style={[styles.creditPill, { backgroundColor: colors.secondary }]}
        >
          <Feather name="zap" size={12} color={colors.accent} />
          <Text style={[styles.creditCount, { color: colors.foreground }]}>
            {user.credits} credits
          </Text>
        </View>
      </View>

      <View style={styles.tabs}>
        {(["plans", "credits"] as const).map((t) => (
          <Pressable
            key={t}
            onPress={() => setTab(t)}
            style={[
              styles.tabBtn,
              {
                backgroundColor:
                  tab === t ? colors.primary : colors.secondary,
                borderColor: tab === t ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.tabText,
                {
                  color:
                    tab === t ? colors.primaryForeground : colors.foreground,
                },
              ]}
            >
              {t === "plans" ? "Subscription Plans" : "Buy Credits"}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}
      >
        {tab === "plans" ? (
          <>
            <Text
              style={[styles.subtitle, { color: colors.mutedForeground }]}
            >
              Subscriptions give you monthly credits and increased daily request capacity.
            </Text>

            {TIERS.map((tier) => (
              <Pressable
                key={tier.id}
                onPress={() => {
                  setSelected(tier.id);
                  Haptics.selectionAsync();
                }}
                style={[
                  styles.tierCard,
                  {
                    backgroundColor: colors.card,
                    borderColor:
                      selected === tier.id
                        ? colors.primary
                        : tier.highlight
                          ? colors.accent
                          : colors.border,
                    borderWidth:
                      selected === tier.id || tier.highlight ? 2 : 1,
                  },
                ]}
              >
                {tier.highlight && (
                  <View
                    style={[
                      styles.popularBadge,
                      { backgroundColor: colors.accent },
                    ]}
                  >
                    <Text style={styles.popularText}>Most Popular</Text>
                  </View>
                )}
                <View style={styles.tierTop}>
                  <View>
                    <Text
                      style={[styles.tierName, { color: colors.foreground }]}
                    >
                      {tier.name}
                    </Text>
                    <Text
                      style={[styles.tierPrice, { color: colors.primary }]}
                    >
                      {tier.price}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.radio,
                      {
                        borderColor:
                          selected === tier.id
                            ? colors.primary
                            : colors.border,
                        backgroundColor:
                          selected === tier.id ? colors.primary : "transparent",
                      },
                    ]}
                  >
                    {selected === tier.id && (
                      <Feather
                        name="check"
                        size={12}
                        color={colors.primaryForeground}
                      />
                    )}
                  </View>
                </View>
                <View style={styles.featureList}>
                  {tier.features.map((f) => (
                    <View key={f} style={styles.featureRow}>
                      <Feather name="check" size={13} color="#38A169" />
                      <Text
                        style={[
                          styles.featureText,
                          { color: colors.foreground },
                        ]}
                      >
                        {f}
                      </Text>
                    </View>
                  ))}
                </View>
              </Pressable>
            ))}

            <Pressable
              onPress={handleSubscribe}
              disabled={!selected}
              style={[
                styles.subscribeBtn,
                { backgroundColor: selected ? colors.primary : colors.muted },
              ]}
            >
              <Text
                style={[
                  styles.subscribeBtnText,
                  {
                    color: selected
                      ? colors.primaryForeground
                      : colors.mutedForeground,
                  },
                ]}
              >
                {selected
                  ? `Subscribe to ${TIERS.find((t) => t.id === selected)?.name}`
                  : "Select a plan"}
              </Text>
            </Pressable>

            <Text
              style={[styles.disclaimer, { color: colors.mutedForeground }]}
            >
              Cancel anytime. Refund policy applies within 7 days of first charge.
            </Text>
          </>
        ) : (
          <>
            <Text
              style={[styles.subtitle, { color: colors.mutedForeground }]}
            >
              Credits power your priority requests. Recipients earn credits when they accept — rewarding quality engagement.
            </Text>

            {CREDIT_PACKS.map((pack) => (
              <Pressable
                key={pack.amount}
                onPress={() => handleBuyCredits(pack.amount)}
                style={[
                  styles.creditCard,
                  {
                    backgroundColor: colors.card,
                    borderColor:
                      pack.bonus === "Best value"
                        ? colors.accent
                        : colors.border,
                    borderWidth: pack.bonus === "Best value" ? 2 : 1,
                  },
                ]}
              >
                <View>
                  <Text
                    style={[
                      styles.creditAmount,
                      { color: colors.foreground },
                    ]}
                  >
                    {pack.amount} credits
                  </Text>
                  {pack.bonus ? (
                    <Text
                      style={[styles.bonusLabel, { color: colors.accent }]}
                    >
                      {pack.bonus}
                    </Text>
                  ) : null}
                </View>
                <View
                  style={[
                    styles.priceTag,
                    { backgroundColor: colors.secondary },
                  ]}
                >
                  <Text style={[styles.priceText, { color: colors.primary }]}>
                    {pack.price}
                  </Text>
                </View>
              </Pressable>
            ))}

            <View
              style={[styles.earnCard, { backgroundColor: colors.secondary }]}
            >
              <Feather name="award" size={16} color={colors.primary} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[styles.earnTitle, { color: colors.foreground }]}>
                  Earn credits
                </Text>
                <Text
                  style={[styles.earnDesc, { color: colors.mutedForeground }]}
                >
                  Accept quality requests to earn credits. Complete compatibility checklists for bonus credits.
                </Text>
              </View>
            </View>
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
  title: { fontSize: 17, fontFamily: "Nunito_700Bold" },
  creditPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  creditCount: { fontSize: 13, fontFamily: "Nunito_600SemiBold" },
  tabs: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
  },
  tabText: { fontSize: 13, fontFamily: "Nunito_600SemiBold" },
  content: { paddingHorizontal: 20, paddingTop: 4, gap: 14 },
  subtitle: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    lineHeight: 19,
  },
  tierCard: {
    borderRadius: 16,
    padding: 16,
    gap: 14,
    position: "relative",
    overflow: "hidden",
  },
  popularBadge: {
    position: "absolute",
    top: 0,
    right: 0,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderBottomLeftRadius: 10,
  },
  popularText: {
    fontSize: 11,
    fontFamily: "Nunito_700Bold",
    color: "#FFFFFF",
  },
  tierTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  tierName: { fontSize: 18, fontFamily: "Nunito_700Bold" },
  tierPrice: { fontSize: 14, fontFamily: "Nunito_600SemiBold", marginTop: 2 },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  featureList: { gap: 8 },
  featureRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  featureText: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    flex: 1,
    lineHeight: 18,
  },
  subscribeBtn: {
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 4,
  },
  subscribeBtnText: { fontSize: 15, fontFamily: "Nunito_600SemiBold" },
  disclaimer: {
    fontSize: 11,
    fontFamily: "Nunito_400Regular",
    textAlign: "center",
  },
  creditCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 14,
    padding: 16,
  },
  creditAmount: { fontSize: 18, fontFamily: "Nunito_700Bold" },
  bonusLabel: {
    fontSize: 12,
    fontFamily: "Nunito_600SemiBold",
    marginTop: 2,
  },
  priceTag: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  priceText: { fontSize: 15, fontFamily: "Nunito_700Bold" },
  earnCard: {
    flexDirection: "row",
    gap: 12,
    padding: 14,
    borderRadius: 12,
    alignItems: "flex-start",
  },
  earnTitle: { fontSize: 14, fontFamily: "Nunito_600SemiBold" },
  earnDesc: {
    fontSize: 12,
    fontFamily: "Nunito_400Regular",
    lineHeight: 17,
  },
});

import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useNavigation } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EXT_PROFILES, MOCK_MATCHES, MOCK_PROFILES } from "@/data/mockProfiles";
import { useColors } from "@/hooks/useColors";

interface Message {
  id: string;
  text: string;
  fromMe: boolean;
  timestamp: string;
}

const INITIAL_MESSAGES: Message[] = [
  {
    id: "1",
    text: "Hi! Your profile caught my attention. It looks like we have similar values around family.",
    fromMe: false,
    timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
  },
  {
    id: "2",
    text: "Thank you! Yes, I noticed that too. I appreciate that you took the time to read my profile carefully.",
    fromMe: true,
    timestamp: new Date(Date.now() - 55 * 60 * 1000).toISOString(),
  },
  {
    id: "3",
    text: "Of course. I believe in quality over quantity. What drew you to this app specifically?",
    fromMe: false,
    timestamp: new Date(Date.now() - 50 * 60 * 1000).toISOString(),
  },
  {
    id: "4",
    text: "The verification and safety focus, honestly. I've had too many experiences with apps where people aren't serious.",
    fromMe: true,
    timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
  },
  {
    id: "5",
    text: "That sounds amazing! When did you visit?",
    fromMe: false,
    timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
  },
];

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [text, setText] = useState("");

  const match = MOCK_MATCHES.find((m) => m.profile.id === id);
  const extProfile = EXT_PROFILES.find((p) => p.id === id);
  const profile =
    match?.profile ||
    MOCK_PROFILES.find((p) => p.id === id) ||
    (extProfile ? { ...extProfile } : null) ||
    ({ name: "Match", initials: "M", avatarColor: "#2D4A7A" } as any);

  useEffect(() => {
    navigation.setOptions({
      headerTitle: () => (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <View
            style={{
              width: 34,
              height: 34,
              borderRadius: 17,
              backgroundColor: profile.avatarColor,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                color: "#FFFFFF",
                fontFamily: "Nunito_700Bold",
                fontSize: 13,
              }}
            >
              {profile.initials}
            </Text>
          </View>
          <View>
            <Text
              style={{
                fontFamily: "Nunito_600SemiBold",
                fontSize: 15,
                color: colors.foreground,
              }}
            >
              {profile.name}
            </Text>
            <Text
              style={{
                fontFamily: "Nunito_400Regular",
                fontSize: 11,
                color: colors.mutedForeground,
              }}
            >
              Verified match
            </Text>
          </View>
        </View>
      ),
    });
  }, [navigation, profile, colors]);

  function sendMessage() {
    if (!text.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const newMsg: Message = {
      id: Date.now().toString(),
      text: text.trim(),
      fromMe: true,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [newMsg, ...prev]);
    setText("");
  }

  const headerOffset = Platform.OS === "ios" ? 88 : 64;
  const bottomPad = insets.bottom + (Platform.OS === "web" ? 34 : 0);

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior="padding"
      keyboardVerticalOffset={headerOffset}
    >
      <FlatList
        data={messages}
        inverted
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messageList}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <View
            style={[
              styles.messageRow,
              item.fromMe ? styles.rowRight : styles.rowLeft,
            ]}
          >
            <View
              style={[
                styles.bubble,
                item.fromMe
                  ? [styles.bubbleMe, { backgroundColor: colors.primary }]
                  : [
                      styles.bubbleThem,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                      },
                    ],
              ]}
            >
              <Text
                style={[
                  styles.bubbleText,
                  {
                    color: item.fromMe
                      ? colors.primaryForeground
                      : colors.foreground,
                  },
                ]}
              >
                {item.text}
              </Text>
              <Text
                style={[
                  styles.timestamp,
                  {
                    color: item.fromMe
                      ? "rgba(255,255,255,0.6)"
                      : colors.mutedForeground,
                  },
                ]}
              >
                {formatTime(item.timestamp)}
              </Text>
            </View>
          </View>
        )}
        ListFooterComponent={
          <View
            style={[styles.safetyBanner, { backgroundColor: colors.muted }]}
          >
            <Feather name="shield" size={12} color={colors.mutedForeground} />
            <Text
              style={[
                styles.safetyBannerText,
                { color: colors.mutedForeground },
              ]}
            >
              Keep conversations within the app. Never share financial info or personal IDs.
            </Text>
          </View>
        }
      />

      <View
        style={[
          styles.inputBar,
          {
            backgroundColor: colors.background,
            borderTopColor: colors.border,
            paddingBottom: Math.max(bottomPad, 12),
          },
        ]}
      >
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              color: colors.foreground,
            },
          ]}
          placeholder="Type a message..."
          placeholderTextColor={colors.mutedForeground}
          value={text}
          onChangeText={setText}
          multiline
          maxLength={500}
        />
        <Pressable
          onPress={sendMessage}
          disabled={!text.trim()}
          style={[
            styles.sendBtn,
            {
              backgroundColor: text.trim() ? colors.primary : colors.muted,
            },
          ]}
        >
          <Feather
            name="send"
            size={16}
            color={
              text.trim() ? colors.primaryForeground : colors.mutedForeground
            }
          />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  messageList: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    gap: 8,
  },
  messageRow: {
    flexDirection: "row",
    marginVertical: 3,
  },
  rowLeft: { justifyContent: "flex-start" },
  rowRight: { justifyContent: "flex-end" },
  bubble: {
    maxWidth: "78%",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    gap: 4,
  },
  bubbleMe: { borderBottomRightRadius: 4 },
  bubbleThem: {
    borderWidth: 1,
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    lineHeight: 21,
  },
  timestamp: {
    fontSize: 10,
    fontFamily: "Nunito_400Regular",
    alignSelf: "flex-end",
  },
  safetyBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    padding: 10,
    borderRadius: 8,
    margin: 8,
  },
  safetyBannerText: {
    fontSize: 11,
    fontFamily: "Nunito_400Regular",
    flex: 1,
    lineHeight: 15,
  },
  inputBar: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    alignItems: "flex-end",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    maxHeight: 100,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
});

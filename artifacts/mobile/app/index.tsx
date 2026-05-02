import { Redirect } from "expo-router";
import { View } from "react-native";

import { useApp } from "@/context/AppContext";

export default function Index() {
  const { user, isLoaded } = useApp();

  if (!isLoaded) {
    return <View style={{ flex: 1, backgroundColor: "#FFF6F7" }} />;
  }

  if (!user.isOnboarded) {
    return <Redirect href="/onboarding" />;
  }

  return <Redirect href="/(tabs)/discover" />;
}

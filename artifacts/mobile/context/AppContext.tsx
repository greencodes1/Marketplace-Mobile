import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  location: string;
  country: string;
  intent: "marriage" | "long-term" | "dating" | "friendship";
  timeline: "0-3months" | "3-12months" | "12months+";
  willingToRelocate: "yes" | "no" | "maybe";
  bio: string;
  verificationLevel: "basic" | "selfie" | "id";
  languages: string[];
  religion: string;
  credits: number;
  subscriptionTier: "free" | "basic" | "plus" | "premium";
  isOnboarded: boolean;
  gender: "man" | "woman" | "other";
  occupation: string;
}

const DEFAULT_USER: UserProfile = {
  id: "me",
  name: "",
  age: 0,
  location: "",
  country: "",
  intent: "long-term",
  timeline: "3-12months",
  willingToRelocate: "maybe",
  bio: "",
  verificationLevel: "basic",
  languages: ["English"],
  religion: "",
  credits: 50,
  subscriptionTier: "free",
  isOnboarded: false,
  gender: "man",
  occupation: "",
};

interface AppContextType {
  user: UserProfile;
  updateUser: (partial: Partial<UserProfile>) => Promise<void>;
  isLoaded: boolean;
  resetApp: () => Promise<void>;
  acceptedRequestIds: string[];
  declinedRequestIds: string[];
  acceptRequest: (id: string) => void;
  declineRequest: (id: string) => void;
}

const AppContext = createContext<AppContextType>({
  user: DEFAULT_USER,
  updateUser: async () => {},
  isLoaded: false,
  resetApp: async () => {},
  acceptedRequestIds: [],
  declinedRequestIds: [],
  acceptRequest: () => {},
  declineRequest: () => {},
});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);
  const [isLoaded, setIsLoaded] = useState(false);
  const [acceptedRequestIds, setAcceptedRequestIds] = useState<string[]>([]);
  const [declinedRequestIds, setDeclinedRequestIds] = useState<string[]>([]);

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    try {
      const stored = await AsyncStorage.getItem("corridor_user");
      if (stored) {
        setUser({ ...DEFAULT_USER, ...JSON.parse(stored) });
      }
    } catch (_e) {
    } finally {
      setIsLoaded(true);
    }
  }

  async function updateUser(partial: Partial<UserProfile>) {
    const updated = { ...user, ...partial };
    setUser(updated);
    await AsyncStorage.setItem("corridor_user", JSON.stringify(updated));
  }

  async function resetApp() {
    await AsyncStorage.removeItem("corridor_user");
    setUser(DEFAULT_USER);
    setAcceptedRequestIds([]);
    setDeclinedRequestIds([]);
  }

  function acceptRequest(id: string) {
    setAcceptedRequestIds((prev) =>
      prev.includes(id) ? prev : [...prev, id]
    );
  }

  function declineRequest(id: string) {
    setDeclinedRequestIds((prev) =>
      prev.includes(id) ? prev : [...prev, id]
    );
  }

  return (
    <AppContext.Provider
      value={{
        user,
        updateUser,
        isLoaded,
        resetApp,
        acceptedRequestIds,
        declinedRequestIds,
        acceptRequest,
        declineRequest,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}

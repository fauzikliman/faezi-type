"use client";

import {
  createContext,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
  use,
  useState,
} from "react";

interface AppState {
  isTyping: boolean;
  setIsTyping: Dispatch<SetStateAction<boolean>>;
  isTypingTestVisible: boolean;
  setIsTypingTestVisible: Dispatch<SetStateAction<boolean>>;
}

const AppStateContext = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [isTyping, setIsTyping] = useState(false);
  const [isTypingTestVisible, setIsTypingTestVisible] = useState(true);

  return (
    <AppStateContext
      value={{
        isTyping,
        setIsTyping,
        isTypingTestVisible,
        setIsTypingTestVisible,
      }}
    >
      {children}
    </AppStateContext>
  );
}

export function useAppState() {
  const appState = use(AppStateContext);

  if (appState === null) {
    throw new Error("Invalid AppState");
  }

  return appState;
}

import { createContext, useContext } from "react";

export const AppShellContext = createContext(null);

export const useAppShell = () => {
  const ctx = useContext(AppShellContext);
  if (!ctx) {
    return {
      searchQuery: "",
      setSearchQuery: () => {},
      currentSong: null,
      isPlaying: false,
      playSong: () => {},
      togglePlay: () => {},
      playNext: () => {},
      playPrev: () => {},
      stopPlayer: () => {},
    };
  }
  return ctx;
};

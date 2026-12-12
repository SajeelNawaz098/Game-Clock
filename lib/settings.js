import { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { simpleControl } from "./timeControl";
import { DEFAULT_COLORS } from "./clockColors";

// The current time control plus the user's saved custom ones,
// remembered between launches.
const DEFAULT = { control: simpleControl(5, 3, "Blitz"), saved: [], sound: true, colors: DEFAULT_COLORS };
const KEY = "tempo.settings.v3";
const Ctx = createContext(null);

export function SettingsProvider({ children }) {
  const [state, setState] = useState(DEFAULT);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && setState({ ...DEFAULT, ...JSON.parse(raw) }))
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, [state, ready]);

  const value = useMemo(
    () => ({
      ready,
      control: state.control,
      saved: state.saved,
      sound: state.sound,
      colors: state.colors,
      setColors: (patch) => setState((s) => ({ ...s, colors: { ...s.colors, ...patch } })),
      resetColors: () => setState((s) => ({ ...s, colors: DEFAULT_COLORS })),
      toggleSound: () => setState((s) => ({ ...s, sound: !s.sound })),
      setControl: (control) => setState((s) => ({ ...s, control })),
      // Add or update a custom control, and make it the current one.
      saveAndUse: (control) =>
        setState((s) => {
          const exists = s.saved.some((x) => x.id === control.id);
          const saved = exists ? s.saved.map((x) => (x.id === control.id ? control : x)) : [control, ...s.saved];
          return { ...s, control, saved };
        }),
      remove: (id) =>
        setState((s) => ({
          ...s,
          saved: s.saved.filter((x) => x.id !== id),
          control: s.control.id === id ? DEFAULT.control : s.control,
        })),
    }),
    [state, ready]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSettings = () => useContext(Ctx);

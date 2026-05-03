import { create } from 'zustand';

import { native } from './native';
import type { Binding, Modifier } from './native';

type State = {
  hydrated: boolean;
  bindings: Binding[];
  modifier: Modifier;
  daemonEnabled: boolean;
  accessibilityEnabled: boolean;

  hydrate: () => Promise<void>;
  refreshAccessibility: () => Promise<void>;
  addBinding: (binding: Omit<Binding, 'id'>) => Binding;
  updateBinding: (id: string, patch: Partial<Omit<Binding, 'id'>>) => void;
  deleteBinding: (id: string) => void;
  setModifier: (modifier: Modifier) => void;
  setDaemonEnabled: (enabled: boolean) => void;
};

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export const useStore = create<State>((set, get) => ({
  hydrated: false,
  bindings: [],
  modifier: 'ALT',
  daemonEnabled: false,
  accessibilityEnabled: false,

  hydrate: async () => {
    const bindings = native.getBindings();
    const modifier = native.getModifier();
    const daemonEnabled = native.isDaemonEnabled();
    const accessibilityEnabled = await native.isAccessibilityEnabled();
    set({ bindings, modifier, daemonEnabled, accessibilityEnabled, hydrated: true });
  },

  refreshAccessibility: async () => {
    const accessibilityEnabled = await native.isAccessibilityEnabled();
    set({ accessibilityEnabled });
  },

  addBinding: (binding) => {
    const created: Binding = { ...binding, id: newId() };
    const next = [...get().bindings, created];
    native.setBindings(next);
    set({ bindings: next });
    return created;
  },

  updateBinding: (id, patch) => {
    const next = get().bindings.map((b) => (b.id === id ? { ...b, ...patch } : b));
    native.setBindings(next);
    set({ bindings: next });
  },

  deleteBinding: (id) => {
    const next = get().bindings.filter((b) => b.id !== id);
    native.setBindings(next);
    set({ bindings: next });
  },

  setModifier: (modifier) => {
    native.setModifier(modifier);
    set({ modifier });
  },

  setDaemonEnabled: (enabled) => {
    native.setDaemonEnabled(enabled);
    set({ daemonEnabled: enabled });
  },
}));

import { create } from "zustand";
import type { ProjectSnapshot, VerifyResult } from "./types";

interface AppState {
  verifyResult: VerifyResult | null;
  projectPath: string | null;
  snapshot: ProjectSnapshot | null;
  loading: boolean;
  error: string | null;

  setVerifyResult: (r: VerifyResult | null) => void;
  setProjectPath: (p: string | null) => void;
  setSnapshot: (s: ProjectSnapshot | null) => void;
  setLoading: (b: boolean) => void;
  setError: (e: string | null) => void;
}

const LS_PROJECT = "codex-dev-os-gui.projectPath";

export const useAppStore = create<AppState>((set) => ({
  verifyResult: null,
  projectPath: localStorage.getItem(LS_PROJECT),
  snapshot: null,
  loading: false,
  error: null,

  setVerifyResult: (r) => set({ verifyResult: r }),
  setProjectPath: (p) => {
    if (p) localStorage.setItem(LS_PROJECT, p);
    else localStorage.removeItem(LS_PROJECT);
    set({ projectPath: p });
  },
  setSnapshot: (s) => set({ snapshot: s }),
  setLoading: (b) => set({ loading: b }),
  setError: (e) => set({ error: e }),
}));

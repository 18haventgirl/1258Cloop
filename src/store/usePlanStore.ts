import { create } from 'zustand';
import { PlanResult } from '../types/result';
import { UserInput } from '../types/user';
import { loadStoredState, saveStoredState } from '../lib/utils/storage';

interface PlanState {
  input: UserInput | null;
  result: PlanResult | null;
  storageError: 'save' | 'clear' | null;
  setPlan: (input: UserInput, result: PlanResult) => void;
  clearPlan: () => void;
}

const stored = loadStoredState();

export const usePlanStore = create<PlanState>((set) => ({
  input: stored.input,
  result: stored.result,
  storageError: null,
  setPlan: (input, result) => {
    const saved = saveStoredState({ input, result });
    set({ input, result, storageError: saved ? null : 'save' });
  },
  clearPlan: () => {
    const cleared = saveStoredState({ input: null, result: null });
    set({ input: null, result: null, storageError: cleared ? null : 'clear' });
  }
}));

import { Allocation } from '@domain/types';

export interface ITCMDConfig {
  ratePercent?: number; // e.g., 4 (SP padrão)
}

export function applyITCMD(allocations: Allocation[], cfg: ITCMDConfig | undefined): Allocation[] {
  if (!cfg?.ratePercent || cfg.ratePercent <= 0) return allocations;
  const rate = cfg.ratePercent / 100;
  return allocations.map(a => ({
    ...a,
    itcmd: a.value * rate
  }));
}


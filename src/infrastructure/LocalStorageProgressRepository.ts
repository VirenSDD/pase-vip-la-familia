import type { ProgressRepository } from '../application/ProgressRepository';
import { EMPTY_PROGRESS, type Progress } from '../domain/Progress';

const KEY = 'pase-vip-la-familia/progress';

export class LocalStorageProgressRepository implements ProgressRepository {
  load(): Progress {
    try {
      return this.parse(localStorage.getItem(KEY));
    } catch {
      return EMPTY_PROGRESS;
    }
  }

  save(progress: Progress): void {
    try {
      localStorage.setItem(KEY, JSON.stringify(progress));
    } catch {
      return;
    }
  }

  private parse(stored: string | null): Progress {
    const candidate = JSON.parse(stored ?? 'null') as Partial<Progress> | null;
    if (!candidate) return EMPTY_PROGRESS;
    return {
      highestGear: Number.isInteger(candidate.highestGear) ? candidate.highestGear! : 0,
      redeemedVoucherIds: Array.isArray(candidate.redeemedVoucherIds) ? candidate.redeemedVoucherIds : [],
      carId: candidate.carId,
    };
  }
}

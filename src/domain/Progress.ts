export interface Progress {
  readonly highestGear: number;
  readonly redeemedVoucherIds: readonly string[];
  readonly carId?: string;
}

export const EMPTY_PROGRESS: Progress = { highestGear: 0, redeemedVoucherIds: [] };

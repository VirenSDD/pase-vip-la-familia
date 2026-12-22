import type { Progress } from '../domain/Progress';

export interface ProgressRepository {
  load(): Progress;
  save(progress: Progress): void;
}

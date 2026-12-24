const RESPONSE_SECONDS = 0.7;

export class Drive {
  private travelled = 0;

  constructor(private currentSpeed: number) {}

  get speed(): number {
    return this.currentSpeed;
  }

  get distance(): number {
    return this.travelled;
  }

  advance(seconds: number, targetSpeed: number): void {
    const gap = targetSpeed - this.currentSpeed;
    const remaining = Math.exp(-seconds / RESPONSE_SECONDS);
    this.travelled += targetSpeed * seconds - gap * RESPONSE_SECONDS * (1 - remaining);
    this.currentSpeed = targetSpeed - gap * remaining;
  }
}

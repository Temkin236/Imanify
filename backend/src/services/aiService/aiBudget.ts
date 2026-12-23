/**
 * Limits on how much the assistant may be used, so that one person, one script or
 * one bug cannot spend the provider quota. The counts live in memory: they start
 * again at midnight UTC and when the server restarts. A spending limit in each
 * provider's own dashboard is still the real safety net.
 */
const DEFAULT_PER_PERSON = 60;
const DEFAULT_TOTAL = 1500;

const limit = (value: string | undefined, fallback: number) => {
  const number = Number(value?.trim() || NaN);
  return Number.isInteger(number) && number >= 0 ? number : fallback;
};

export class AiBudget {
  private day = '';
  private total = 0;
  private readonly people = new Map<string, number>();

  constructor(private readonly env: NodeJS.ProcessEnv = process.env, private readonly now = () => new Date()) {}

  private today(): void {
    const day = this.now().toISOString().slice(0, 10);
    if (day === this.day) return;
    this.day = day;
    this.total = 0;
    this.people.clear();
  }

  /** Counts questions of one person. False when that is more than a day allows. */
  takeQuestions(userId: string, count = 1): boolean {
    this.today();
    const used = this.people.get(userId) ?? 0;
    if (used + count > limit(this.env.AI_DAILY_LIMIT_PER_PERSON, DEFAULT_PER_PERSON)) return false;
    this.people.set(userId, used + count);
    return true;
  }

  /** Counts one request to a provider. False when the whole app has used its day. */
  takeRequest(): boolean {
    this.today();
    if (this.total >= limit(this.env.AI_DAILY_LIMIT_TOTAL, DEFAULT_TOTAL)) return false;
    this.total += 1;
    return true;
  }
}

export default new AiBudget();

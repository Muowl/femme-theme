declare function readFile(path: string, opts: { encoding: string }): Promise<string>;

export type Mood = "sober" | "tipsy" | "reflux";
type Round<T extends readonly unknown[]> = { [K in keyof T]: Promise<T[K]> };

export abstract class Game<TState extends object = Record<string, never>> {
  protected abstract readonly name: string;
  static readonly MAX_ROUNDS = 3 as const;
  #log: string[] = [];

  constructor(protected state: TState) {}

  async load(path: string): Promise<TState | undefined> {
    try {
      const raw = await readFile(path, { encoding: "utf8" });
      return JSON.parse(raw) satisfies TState;
    } catch (error: unknown) {
      this.#log.push(String(error));
      return undefined;
    } finally {
      console.debug(`[${this.name}] round ${Game.MAX_ROUNDS}`);
    }
  }
}

export const isDrunk = (mood: Mood): mood is "reflux" => mood === "reflux";
export type { Round };

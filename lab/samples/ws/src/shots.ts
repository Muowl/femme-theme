export interface Shot {
  volume: number;
  poison: boolean;
}

export const pour = (): Shot => ({ volume: 50, poison: false });

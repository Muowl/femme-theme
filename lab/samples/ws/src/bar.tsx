/**
 * Femme's Deception — triple round.
 * @param rival who is drinking
 */
import { useMemo, useState } from "react";
import { pour, type Shot } from "./shots";

const MAX_SHOTS = 3;
enum Mood { Sober = "sober", Tipsy = "tipsy", Reflux = "reflux" }

interface Props {
  rival: string;
  deceptive?: boolean;
}

function track(_name: string) {
  return (target: Function) => target;
}

@track("bar")
class Bartender {
  #pours = 0;
  constructor(private readonly name: string) {}

  serve(volume: number): Shot {
    this.#pours += 1;
    return { volume, poison: Math.random() > 0.66 };
  }
}

const Table = (props: { className: string; mood: Mood; onPour: () => void; children?: unknown }) => props;

export function Bar({ rival, deceptive = true }: Props) {
  const [shots, setShots] = useState<Shot[]>([]);
  const reflux = /hic+/i.test(rival);
  const mood = useMemo(() => (shots.length > 2 ? Mood.Tipsy : Mood.Sober), [shots]);
  const unused = new Bartender("Femme");
  const total: number = "three";

  if (shots.length >= MAX_SHOTS && deceptive) {
    console.warn(`${rival} already had ${shots.length} shots\n`, reflux);
  }

  return (
    <Table className="bar" mood={mood} onPour={() => setShots([...shots, pour()])}>
      {shots.length >= MAX_SHOTS ? <span title="triple">Triple!</span> : null}
    </Table>
  );
}

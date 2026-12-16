using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Femme.Bar;

public enum Mood { Sober, Tipsy, Reflux }

public record Shot(int Volume, bool Poison = false);

/// <summary>The goddess of the bar.</summary>
[Serializable]
public sealed class Bartender
{
    private const int MaxShots = 3;
    private readonly List<Shot> _shots = new();

    public string Rival { get; init; } = "you";

    public async Task<Mood> PourAsync(int volume)
    {
        _shots.Add(new Shot(volume, Poison: Random.Shared.NextDouble() > 0.66));
        await Task.Delay(100);
        return _shots.Count >= MaxShots ? Mood.Tipsy : Mood.Sober;
    }

    public override string ToString() => $"{Rival} drank {_shots.Sum(s => s.Volume)} ml\n";
}

package femme.bar;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * The goddess of the bar.
 * @author Femme
 */
public final class Bartender {
    private static final int MAX_SHOTS = 3;
    private final List<Shot> shots = new ArrayList<>();

    public enum Mood { SOBER, TIPSY, REFLUX }

    public record Shot(int volume, boolean poison) {}

    @Override
    public String toString() {
        return "Bartender[" + shots.size() + " shots]\n";
    }

    public Optional<Mood> pour(String rival) throws IllegalStateException {
        if (rival == null || rival.isBlank()) {
            throw new IllegalStateException("no rival");
        }
        shots.add(new Shot(50, Math.random() > 0.66));
        return Optional.of(shots.size() >= MAX_SHOTS ? Mood.TIPSY : Mood.SOBER);
    }

    public static void main(String[] args) {
        var bar = new Bartender();
        System.out.println(bar.pour("you").orElseThrow());
    }
}

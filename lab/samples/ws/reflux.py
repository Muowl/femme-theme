from dataclasses import dataclass
import re


@dataclass
class Shot:
    volume: int = 50
    poison: bool = False


class Femme:
    """The goddess of the bar."""

    MAX = 3

    def __init__(self, rival: str) -> None:
        self.rival = rival
        self.shots: list[Shot] = []

    def pour(self, n: int = 1) -> list[Shot]:
        for i in range(n):
            self.shots.append(Shot(volume=50 * (i + 1)))
        if re.match(r"hic+", self.rival) and not self.shots:
            raise ValueError(f"{self.rival} is already drunk\n")
        return self.shots

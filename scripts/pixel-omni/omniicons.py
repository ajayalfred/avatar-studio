"""omniicons: deterministic pixel-art critter icons from a seed string.

    from omniicons import generate
    icon = generate("agent-42")
    icon.name          # e.g. "teal fox"
    icon.to_svg()      # str
    icon.to_png(16)    # bytes (16x upscaled)
    icon.to_ansi()     # truecolor terminal preview

No dependencies. Traits are picked from fixed bytes of sha256(seed), so the
algorithm is trivial to port and stable across Python versions.
"""

from __future__ import annotations

import argparse
import hashlib
import struct
import sys
import zlib
from dataclasses import dataclass

N = 16  # critter grid
PAD = 2  # tile padding (grid units) around the critter
TILE = N + 2 * PAD

# Curated, nameable hues. Order is roughly around the colour wheel.
PALETTE = [
    ("red", "#E5484D"),
    ("orange", "#F2762E"),
    ("yellow", "#F2B824"),
    ("lime", "#8CC63F"),
    ("green", "#2FA866"),
    ("teal", "#1FA8A0"),
    ("sky", "#3FA9F5"),
    ("blue", "#3B62E0"),
    ("purple", "#8B5CF6"),
    ("pink", "#EC6BAE"),
    ("brown", "#9A6A4A"),
    ("gray", "#7C8799"),
]

EYES = ["dot", "tall", "big", "happy"]
MARKS = ["none", "none", "stripes", "spots"]

RGB = tuple[int, int, int]


def _rgb(h: str) -> RGB:
    return int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16)


def _mix(a: RGB, b: RGB, t: float) -> RGB:
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))  # type: ignore[return-value]


def _hex(c: RGB) -> str:
    return "#%02X%02X%02X" % c


WHITE, BLACK = (255, 255, 255), (0, 0, 0)

class _Canvas:
    """16x16 grid of colour-role chars; every draw is mirrored left/right."""

    def __init__(self) -> None:
        self.g: list[list[str | None]] = [[None] * N for _ in range(N)]

    def _set(self, x: int, y: int, c: str, clip: bool) -> None:
        if 0 <= x < N and 0 <= y < N and (not clip or self.g[y][x] is not None):
            self.g[y][x] = c

    def put(self, c: str, *pts: tuple[int, int], clip: bool = False, mirror: bool = True) -> None:
        for x, y in pts:
            self._set(x, y, c, clip)
            if mirror:
                self._set(N - 1 - x, y, c, clip)

    def rect(self, c: str, x0: int, y0: int, x1: int, y1: int, clip: bool = False) -> None:
        self.put(c, *[(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)], clip=clip)

    def oval(
        self,
        c: str,
        cx: float,
        cy: float,
        rx: float,
        ry: float,
        clip: bool = False,
        rows: tuple[int, int] = (0, N - 1),
        mirror: bool = True,
    ) -> None:
        self.put(
            c,
            *[
                (x, y)
                for y in range(rows[0], rows[1] + 1)
                for x in range(N)
                if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1
            ],
            clip=clip,
            mirror=mirror,
        )

    def outline(self) -> None:
        _outline(self.g)


def _outline(g: list[list[str | None]]) -> None:
    """Fill every empty cell that touches the sprite with the outline role."""
    n = len(g)
    edge = [
        (x, y)
        for y in range(n)
        for x in range(n)
        if g[y][x] is None
        and any(
            0 <= x + dx < n and 0 <= y + dy < n and g[y + dy][x + dx] not in (None, "T")
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
        )
    ]
    for x, y in edge:
        g[y][x] = "O"


# --- face parts -----------------------------------------------------------
# Roles: B body, L light, D shade, O outline, E eye, W white, P blush, A accent,
# G leaf green, R cherry red, S stem brown, T thin line (outline colour, not outlined)
C = 7.5  # horizontal centre


def _eyes(cv: _Canvas, style: str, x: int = 5, y: int = 9) -> None:
    if style == "dot":
        cv.put("E", (x, y))
    elif style == "tall":
        cv.put("E", (x, y - 1), (x, y))
    elif style == "big":
        cv.rect("E", x - 1, y - 1, x, y)
        cv.put("W", (x - 1, y - 1))
    else:  # happy
        cv.put("E", (x - 1, y), (x, y - 1), (x + 1, y))


def _dots(cv: _Canvas, style: str, x: int, y: int) -> None:
    """Eyes for narrow faces where the wider styles would collide."""
    cv.put("E", (x, y))
    if style in ("tall", "big"):
        cv.put("E", (x, y - 1))


def _head(cv: _Canvas, rx: float = 6.2, ry: float = 4.8, cy: float = 9.5, c: str = "B") -> None:
    cv.oval(c, C, cy, rx, ry)


def _muzzle(cv: _Canvas, nose: str = "E", rx: float = 2.6, ry: float = 1.7) -> None:
    cv.oval("L", C, 11.6, rx, ry, clip=True)
    cv.put(nose, (7, 11))


def _cat(cv, eyes):
    cv.put("B", (2, 2), (2, 3), (3, 3), *[(x, y) for y in (4, 5, 6) for x in range(2, y + 1)])
    cv.put("L", (3, 4), (3, 5))
    _head(cv)
    _eyes(cv, eyes)
    cv.put("P", (7, 11))
    cv.put("O", (6, 12))


def _fox(cv, eyes):
    cv.put("B", *[(x, y) for y in range(1, 7) for x in range(2, 2 + y)])
    cv.put("D", (2, 1), (2, 2), (3, 2))
    cv.put("L", (3, 4), (3, 5), (4, 5))
    _head(cv)
    cv.oval("L", 2.5, 13.0, 3.6, 2.8, clip=True)
    cv.oval("L", C, 12.5, 2.6, 2.4, clip=True)
    _eyes(cv, eyes)
    cv.put("E", (7, 11))


def _bear(cv, eyes):
    cv.oval("B", 2.8, 4.8, 2.0, 2.0)
    cv.put("L", (3, 5))
    _head(cv)
    _eyes(cv, eyes)
    _muzzle(cv)


def _bunny(cv, eyes):
    cv.rect("B", 3, 2, 5, 6)
    cv.put("B", (4, 1))
    cv.rect("L", 4, 2, 4, 5)
    _head(cv, ry=4.3, cy=10.0)
    _eyes(cv, eyes, y=10)
    cv.put("P", (7, 11))
    cv.put("W", (7, 13), clip=True)


def _mouse(cv, eyes):
    cv.oval("B", 2.5, 4.5, 2.5, 2.5)
    cv.oval("P", 2.5, 4.5, 1.3, 1.3)
    _head(cv, rx=5.6, ry=4.4, cy=10.0)
    _eyes(cv, eyes, y=10)
    cv.put("P", (7, 12))


def _frog(cv, eyes):
    cv.oval("B", 4.0, 5.5, 2.2, 2.2)
    _head(cv, rx=6.4, ry=4.0, cy=10.4)
    cv.oval("W", 4.0, 5.6, 1.2, 1.2)
    cv.put("E", (4, 6) if eyes in ("dot", "happy") else (5, 5), (4, 6))
    cv.oval("L", C, 13.5, 4.5, 1.6, clip=True)
    cv.rect("O", 5, 11, 7, 11)
    cv.put("O", (4, 10))


def _panda(cv, eyes):
    cv.oval("B", 2.8, 4.8, 2.0, 2.0)
    _head(cv, c="W")
    cv.rect("B", 4, 8, 5, 10)
    cv.put("B", (3, 9), (3, 10))
    cv.put("W", (5, 9))
    if eyes in ("big", "tall"):
        cv.put("E", (5, 9))
        cv.put("W", (5, 8))
    cv.put("B", (7, 11))
    cv.put("O", (6, 12))


def _owl(cv, eyes):
    cv.put("B", (2, 3), (2, 4), (3, 4), (2, 5), (3, 5), (4, 5))
    _head(cv, rx=5.8, ry=5.0)
    cv.oval("L", C, 13.6, 3.6, 2.2, clip=True)
    cv.oval("W", 4.8, 8.6, 2.1, 2.1, clip=True)
    cv.put("E", (5, 9))
    if eyes in ("big", "tall"):
        cv.put("E", (5, 8))
    cv.put("A", (7, 10), (7, 11))
    cv.put("D", (5, 13), (7, 13))


def _pig(cv, eyes):
    cv.put("B", (2, 3), (3, 3), (2, 4), (3, 4), (4, 4), (2, 5), (3, 5), (4, 5), (5, 5))
    cv.put("D", (2, 3), (3, 3), (2, 4))
    _head(cv)
    _eyes(cv, eyes, y=8)
    cv.oval("L", C, 11.5, 2.7, 1.7, clip=True)
    cv.put("D", (6, 11))


def _dog(cv, eyes):
    _head(cv)
    cv.rect("D", 1, 6, 2, 11)
    cv.put("D", (2, 5), (3, 5), (3, 6), (3, 7))
    _eyes(cv, eyes)
    _muzzle(cv, rx=2.7, ry=2.0)
    cv.put("P", (7, 13), clip=True)


def _koala(cv, eyes):
    cv.oval("B", 2.6, 6.0, 2.6, 2.6)
    cv.oval("L", 2.6, 6.0, 1.3, 1.4)
    _head(cv, rx=5.4, ry=4.6, cy=9.8)
    _eyes(cv, eyes)
    cv.rect("E", 7, 10, 7, 12)


def _chick(cv, eyes):
    cv.put("B", (7, 4), (7, 5))
    _head(cv, rx=5.6, ry=4.6, cy=10.0)
    _eyes(cv, eyes, y=9)
    cv.put("A", (7, 11), (6, 11), (7, 12))


def _lion(cv, eyes):
    cv.oval("B", C, 9.0, 7.0, 6.4)  # mane
    cv.put("D", (3, 4), (1, 7), (1, 11), (3, 14), (6, 3), (6, 15), clip=True)
    _head(cv, rx=4.7, ry=4.4, cy=9.6, c="L")
    _eyes(cv, eyes, y=9)
    cv.oval("W", C, 11.8, 2.2, 1.6, clip=True)
    cv.put("E", (7, 11))


def _monkey(cv, eyes):
    cv.oval("B", 2.2, 9.0, 1.6, 1.7)
    cv.put("L", (2, 9))
    _head(cv, rx=5.0, ry=5.0, cy=9.3)
    cv.oval("L", 5.4, 8.8, 2.0, 2.0, clip=True)
    cv.oval("L", C, 11.6, 3.4, 2.2, clip=True)
    _eyes(cv, eyes)
    cv.put("D", (7, 11))
    cv.put("O", (7, 13))

def _penguin(cv, eyes):
    _head(cv, rx=5.6, ry=5.2, cy=9.2)
    cv.oval("W", 5.4, 9.4, 2.3, 2.6, clip=True)
    cv.oval("W", C, 12.2, 3.8, 2.6, clip=True)
    _eyes(cv, eyes)
    cv.put("A", (7, 10), (7, 11))


def _elephant(cv, eyes):
    cv.oval("D", 2.8, 7.6, 2.4, 3.6)
    cv.oval("P", 3.0, 7.8, 1.1, 2.2)
    _head(cv, rx=4.0, ry=4.4, cy=8.2)
    _eyes(cv, eyes, y=8)
    cv.rect("B", 7, 12, 7, 14)
    cv.put("O", (6, 10), (6, 11))
    cv.put("D", (7, 12), (7, 14))
    cv.put("W", (5, 12), (5, 13))


def _cow(cv, eyes):
    cv.put("W", (4, 5), (4, 4), (3, 4), (3, 3))
    cv.put("B", (1, 6), (2, 6), (3, 6), (1, 7), (2, 7))
    _head(cv)
    cv.oval("W", C, 6.5, 1.6, 2.6, clip=True)
    cv.oval("P", C, 12.3, 3.6, 2.2, clip=True)
    _eyes(cv, eyes)
    cv.put("D", (6, 12))


def _deer(cv, eyes):
    cv.put("D", (4, 6), (4, 5), (4, 4), (4, 3), (4, 2), (4, 1), (3, 3), (2, 2), (2, 1))
    cv.put("B", (1, 6), (2, 6), (1, 7), (2, 7), (3, 7))
    cv.put("L", (2, 7))
    _head(cv, rx=5.4, ry=4.6, cy=9.8)
    cv.oval("L", C, 12.6, 2.4, 1.8, clip=True)
    cv.put("L", (5, 7), (6, 8), clip=True)
    _eyes(cv, eyes, y=10)
    cv.put("E", (7, 12))


def _sheep(cv, eyes):
    for cx, cy, rx, ry in (
        (C, 9.0, 5.0, 5.0),
        (C, 4.8, 2.6, 2.0),
        (4.5, 5.5, 2.6, 2.2),
        (2.9, 8.8, 2.2, 2.6),
        (4.2, 12.2, 2.6, 2.2),
    ):
        cv.oval("L", cx, cy, rx, ry)
    cv.oval("B", C, 10.6, 3.6, 3.6)
    cv.put("B", (3, 8), (2, 9), (3, 9))
    cv.oval("L", C, 7.2, 2.4, 1.4)
    _eyes(cv, eyes, y=10)
    cv.put("D", (7, 12))


def _octopus(cv, eyes):
    cv.oval("B", C, 8.0, 5.6, 4.8)
    cv.rect("B", 2, 12, 7, 13)
    cv.put("B", (2, 14), (3, 14), (5, 14), (6, 14))
    cv.put("L", (4, 6), (5, 5))
    _eyes(cv, eyes)
    cv.put("O", (7, 11))


def _bee(cv, eyes):
    cv.oval("W", 2.4, 7.0, 2.0, 2.0)
    cv.put("O", (5, 4), (4, 3), (4, 2))
    _head(cv, rx=5.2, ry=4.8, cy=9.6)
    cv.rect("O", 0, 12, 7, 12, clip=True)
    cv.rect("O", 0, 14, 7, 14, clip=True)
    _eyes(cv, eyes)


def _raccoon(cv, eyes):
    cv.put("B", (2, 3), (3, 3), *[(x, y) for y in (4, 5, 6) for x in range(2, y + 1)])
    cv.put("D", (3, 4))
    _head(cv)
    cv.put("L", (4, 7), (5, 7), (6, 7))
    cv.oval("D", 4.6, 9.0, 2.6, 1.6, clip=True)
    cv.put("W", (4, 9), (5, 9))
    cv.put("E", (5, 9))
    cv.oval("L", C, 12.2, 2.6, 2.0, clip=True)
    cv.put("E", (7, 11))


def _bat(cv, eyes):
    cv.put("B", *[(x, y) for y in range(2, 7) for x in range(3, min(y + 2, 6))])
    cv.put("P", (4, 4), (4, 5))
    cv.rect("D", 1, 7, 2, 10)
    cv.put("D", (0, 7), (0, 8), (2, 11))
    _head(cv, rx=4.6, ry=4.6, cy=9.8)
    _eyes(cv, eyes, y=10)
    cv.put("W", (6, 12))


def _axolotl(cv, eyes):
    cv.put("P", (3, 7), (2, 6), (1, 6), (2, 9), (1, 9), (2, 12), (1, 13))
    _head(cv, rx=5.4, ry=4.4, cy=9.8)
    _eyes(cv, eyes)
    cv.put("O", (6, 11), (7, 12))


def _ghost(cv, eyes):
    cv.oval("B", C, 8.0, 5.2, 5.0)
    cv.rect("B", 3, 8, 7, 13)
    cv.put("B", (3, 14), (4, 14), (7, 14))
    cv.put("L", (4, 5), (5, 4), clip=True)
    _eyes(cv, eyes, y=8)
    cv.put("E", (7, 10))


def _robot(cv, eyes):
    cv.put("D", (7, 3), (7, 4))
    cv.put("A", (7, 2))
    cv.rect("B", 3, 5, 7, 13)
    cv.rect("D", 2, 8, 2, 10)
    cv.rect("L", 4, 7, 7, 10)
    _eyes(cv, eyes)
    cv.put("D", (5, 12), (7, 12))


def _alien(cv, eyes):
    cv.put("B", (5, 3), (4, 2))
    cv.put("A", (4, 1))
    cv.oval("B", C, 8.0, 6.0, 4.6)
    cv.oval("B", C, 11.5, 3.6, 3.4)
    cv.rect("E", 3, 8, 5, 9)
    cv.put("B", (3, 9))
    cv.put("W", (4, 8))
    cv.put("O", (7, 12))


def _mushroom(cv, eyes):
    cv.oval("B", C, 9.0, 6.6, 5.2, rows=(0, 9))
    cv.put("W", (3, 7), (4, 7), (4, 6), (7, 5), (7, 6))
    cv.rect("L", 4, 10, 7, 13)
    cv.rect("L", 5, 14, 7, 14)
    _eyes(cv, eyes, x=6, y=11)
    cv.put("O", (7, 13))


def _cactus(cv, eyes):
    # the one asymmetric critter: left arm high, right arm low
    arm_l = [(x, y) for x in (2, 3) for y in range(5, 10)] + [(4, 8), (4, 9)]
    arm_r = [(x, y) for x in (12, 13) for y in range(8, 13)] + [(11, 11), (11, 12)]
    cv.put("B", *arm_l, *arm_r, mirror=False)
    cv.rect("B", 5, 4, 7, 14)
    cv.put("B", (6, 3), (7, 3))
    cv.put("P", (7, 1), (7, 2))
    cv.put("L", (5, 5), (5, 13))
    cv.put("E", (6, 7))
    if eyes in ("tall", "big"):
        cv.put("E", (6, 6))
    cv.put("O", (7, 9))


def _slime(cv, eyes):
    cv.oval("B", C, 11.0, 6.4, 3.9)
    cv.oval("B", C, 9.0, 4.6, 4.6)
    cv.put("B", (7, 4))
    cv.put("W", (4, 7), (5, 6))
    _eyes(cv, eyes, y=10)
    cv.put("O", (7, 12))


def _cloud(cv, eyes):
    cv.oval("B", C, 11.0, 6.4, 3.2)
    cv.oval("B", 4.6, 8.2, 2.7, 2.7)
    cv.oval("B", C, 7.0, 3.2, 3.2)
    cv.put("L", (5, 5), (6, 5), (3, 7), clip=True)
    _eyes(cv, eyes, y=10)
    cv.put("O", (7, 12))


def _rows(cv, c, spans):
    for y, x0 in spans.items():
        cv.rect(c, x0, y, 7, y)


def _star(cv, eyes):
    _rows(cv, "B", {2: 7, 3: 7, 4: 6, 5: 6, 6: 1, 7: 2, 8: 3, 9: 4, 10: 4, 11: 3})
    cv.rect("B", 3, 12, 6, 12)
    cv.rect("B", 2, 13, 4, 13)
    cv.rect("B", 2, 14, 3, 14)
    _eyes(cv, eyes, y=8)
    cv.put("O", (7, 10))


def _flame(cv, eyes):
    _rows(cv, "B", {2: 7, 3: 7, 4: 6, 5: 6, 6: 5})
    cv.oval("B", C, 10.6, 5.0, 4.2)
    cv.put("D", (7, 3), (6, 5), clip=True)
    cv.oval("L", C, 11.4, 3.2, 2.8, clip=True)
    _eyes(cv, eyes, y=11)


def _pumpkin(cv, eyes):
    cv.put("D", (7, 4), (7, 5), (6, 4))
    cv.oval("B", C, 10.2, 6.4, 4.4)
    cv.rect("D", 3, 8, 3, 12, clip=True)
    _eyes(cv, eyes)
    cv.put("O", (6, 12), (7, 12))


def _heart(cv, eyes):
    cv.rect("B", 2, 4, 5, 4)
    cv.rect("B", 1, 5, 6, 5)
    _rows(cv, "B", {6: 1, 7: 1, 8: 1, 9: 2, 10: 3, 11: 4, 12: 5, 13: 6, 14: 7})
    cv.put("L", (2, 6), (3, 5))
    _eyes(cv, eyes, y=7)
    cv.put("O", (7, 9))

def _tiger(cv, eyes):
    cv.oval("B", 3.0, 4.8, 1.9, 1.9)
    cv.put("L", (3, 5))
    _head(cv)
    cv.put("O", (7, 5), (7, 6), (5, 6), (2, 10), (3, 10), (3, 12), (4, 12), clip=True)
    _eyes(cv, eyes)
    _muzzle(cv)


def _hamster(cv, eyes):
    cv.put("B", (3, 4), (4, 4), (3, 5), (4, 5), (5, 5))
    cv.put("P", (4, 5))
    _head(cv, rx=6.4, ry=4.4, cy=10.0)
    cv.oval("L", C, 12.4, 5.2, 2.8, clip=True)
    cv.put("L", (7, 6), (7, 7), clip=True)
    _eyes(cv, eyes)
    cv.put("P", (7, 11))
    cv.put("O", (7, 12))


def _duck(cv, eyes):
    cv.put("B", (7, 4))
    cv.put("B", (8, 3), (9, 2), mirror=False)
    _head(cv, rx=5.6, ry=4.8, cy=9.6)
    _eyes(cv, eyes, y=8)
    cv.rect("A", 4, 11, 7, 11)
    cv.rect("A", 5, 12, 7, 12)


def _whale(cv, eyes):
    cv.put("L", (7, 5), (7, 4), (7, 3), (6, 2), (5, 3))
    cv.oval("B", C, 10.0, 6.6, 4.4)
    cv.oval("L", C, 13.6, 5.0, 2.2, clip=True)
    _eyes(cv, eyes, x=4, y=10)
    cv.put("O", (6, 12), (7, 12))


def _crab(cv, eyes):
    cv.put("B", (1, 3), (1, 4), (2, 4), (4, 3), (4, 4), (1, 5), (2, 5), (3, 5), (4, 5), (2, 6), (3, 6))
    cv.put("B", (2, 7), (2, 8), (3, 8), (4, 8))
    cv.put("B", (5, 7))
    cv.put("E", (5, 6))
    cv.oval("B", C, 10.8, 5.6, 3.4)
    cv.put("D", (3, 13), (2, 14), (5, 14))
    cv.put("O", (6, 11), (7, 12))


def _hedgehog(cv, eyes):
    cv.oval("B", C, 9.0, 6.6, 6.0)
    cv.put("B", (4, 3), (6, 3), (2, 5), (1, 7))
    cv.put("D", (5, 5), (7, 5), (3, 7), (6, 7), (2, 10), clip=True)
    cv.oval("L", C, 11.2, 4.6, 3.6)
    _eyes(cv, eyes, y=10)
    cv.put("E", (7, 12))


def _unicorn(cv, eyes):
    cv.put("W", (3, 3), (3, 4), (4, 4), (3, 5), (4, 5), (5, 5))
    _head(cv, rx=5.4, c="W")
    cv.oval("B", 2.6, 9.4, 1.8, 4.2)
    cv.oval("B", C, 5.6, 2.6, 1.3)
    cv.rect("A", 7, 1, 7, 4)
    cv.oval("P", C, 12.8, 2.6, 1.6, clip=True)
    _eyes(cv, eyes)


def _dragon(cv, eyes):
    cv.put("L", (3, 2), (3, 3), (4, 3), (4, 4), (4, 5), (5, 5))
    cv.put("D", (7, 3), (7, 4))
    cv.put("D", (1, 7), (1, 8), (2, 7))
    _head(cv)
    cv.oval("L", C, 12.2, 3.4, 2.2, clip=True)
    _eyes(cv, eyes)
    cv.put("D", (6, 11))


def _ladybug(cv, eyes):
    cv.put("E", (5, 2), (4, 1))
    cv.oval("E", C, 5.2, 3.2, 2.2)
    cv.oval("B", C, 10.0, 6.0, 4.8)
    cv.rect("D", 7, 7, 7, 14, clip=True)
    cv.put("E", (4, 8), (5, 8), (3, 11), (5, 12))
    cv.put("W", (6, 5))


def _puffer(cv, eyes):
    cv.oval("B", C, 9.5, 5.4, 5.0)
    cv.put("B", (5, 4), (3, 5), (2, 7), (2, 10), (3, 13))
    cv.oval("L", C, 12.6, 4.4, 2.6, clip=True)
    _eyes(cv, eyes, y=8)
    cv.put("O", (7, 11))


def _giraffe(cv, eyes):
    cv.put("B", (5, 4), (5, 5))
    cv.put("D", (5, 3))
    cv.put("B", (1, 6), (2, 6), (2, 7), (3, 7))
    _head(cv, rx=5.0, ry=4.8, cy=9.6)
    cv.put("D", (6, 6), (4, 7), (3, 10), clip=True)
    cv.oval("L", C, 12.4, 3.0, 2.2, clip=True)
    _eyes(cv, eyes)
    cv.put("D", (6, 12))


def _hippo(cv, eyes):
    cv.put("B", (3, 4), (4, 4), (3, 5), (4, 5))
    cv.put("P", (3, 5))
    cv.oval("B", C, 8.0, 4.6, 3.6)
    cv.oval("B", C, 11.6, 6.2, 3.2)
    _eyes(cv, eyes, y=7)
    cv.put("D", (5, 10))
    cv.put("W", (5, 14), clip=True)


def _butterfly(cv, eyes):
    cv.put("E", (6, 4), (5, 3), (5, 2))
    cv.oval("D", 4.0, 11.2, 2.6, 2.4)
    cv.oval("B", 3.4, 6.6, 3.0, 2.8)
    cv.rect("E", 7, 5, 7, 13)
    cv.put("L", (3, 6), (4, 6), (3, 7), (4, 11))
    cv.put("W", (2, 5))


def _jellyfish(cv, eyes):
    cv.oval("B", C, 8.5, 5.6, 4.6, rows=(0, 9))
    cv.rect("L", 2, 10, 7, 10)
    cv.rect("B", 3, 11, 3, 13)
    cv.rect("B", 5, 11, 5, 14)
    cv.rect("B", 7, 11, 7, 12)
    cv.put("W", (4, 6), (5, 5))
    _eyes(cv, eyes, y=8)


def _sun(cv, eyes):
    cv.oval("B", C, 7.5, 4.2, 4.2)
    cv.put("B", (7, 3), (7, 2), (7, 12), (7, 13), (3, 7), (2, 7), (3, 8), (2, 8))
    cv.put("B", (4, 4), (3, 3), (4, 11), (3, 12))
    _eyes(cv, eyes, y=7)
    cv.put("O", (7, 9))


def _moon(cv, eyes):
    def inside(x, y, cx, cy, r):
        return (x - cx) ** 2 + (y - cy) ** 2 <= r * r

    pts = [
        (x, y)
        for y in range(N)
        for x in range(N)
        if inside(x, y, 7.5, 8.5, 5.7) and not inside(x, y, 10.2, 7.0, 4.9)
    ]
    cv.put("B", *pts, mirror=False)
    cv.put("A", (11, 5), (10, 6), (11, 6), (12, 6), (11, 7), mirror=False)
    cv.put("E", (4, 9), mirror=False)
    if eyes in ("tall", "big"):
        cv.put("E", (4, 8), mirror=False)


def _planet(cv, eyes):
    cv.oval("B", C, 8.5, 4.6, 4.6)
    cv.rect("D", 0, 5, 7, 5, clip=True)
    cv.rect("D", 0, 12, 7, 12, clip=True)
    cv.rect("L", 1, 10, 7, 10)
    cv.put("L", (1, 9))
    _eyes(cv, eyes, y=7)
    cv.put("O", (7, 8))


def _cupcake(cv, eyes):
    cv.rect("L", 3, 10, 7, 11)
    cv.rect("L", 4, 12, 7, 14)
    cv.put("D", *[(x, y) for x in (4, 6) for y in range(11, 15)])
    cv.oval("B", C, 8.0, 5.6, 3.0)
    cv.oval("B", C, 5.6, 3.2, 2.0)
    cv.put("B", (7, 3))
    cv.put("R", (7, 2), (7, 1))
    cv.put("L", (6, 5), (3, 7))
    _eyes(cv, eyes, y=8)
    cv.put("O", (7, 9))


def _donut(cv, eyes):
    cv.oval("A", C, 8.5, 6.2, 5.4)
    cv.oval("B", C, 8.0, 5.4, 4.4, clip=True)
    cv.put("B", (4, 12), (6, 13), clip=True)
    cv.put("W", (5, 5), (3, 10), clip=True)
    cv.put("L", (3, 7), (6, 12), clip=True)
    _eyes(cv, eyes, y=8)
    cv.put("O", (7, 10))


def _apple(cv, eyes):
    cv.put("S", (7, 3), (7, 4), (7, 5))
    cv.put("G", (9, 3), (10, 3), (10, 2), (11, 2), mirror=False)
    cv.oval("B", 5.4, 9.8, 4.0, 4.6)
    cv.put("W", (3, 8), (4, 7), mirror=False)
    _eyes(cv, eyes, y=10)
    cv.put("O", (7, 12))


def _strawberry(cv, eyes):
    _rows(cv, "B", {5: 3, 6: 2, 7: 2, 8: 2, 9: 3, 10: 3, 11: 4, 12: 5, 13: 6, 14: 7})
    cv.rect("G", 3, 4, 7, 4)
    cv.put("G", (7, 3), (5, 5), (7, 5))
    cv.put("L", (3, 7), (4, 10), (6, 12), (6, 6))
    _eyes(cv, eyes, y=8)
    cv.put("O", (7, 10))


def _potion(cv, eyes):
    cv.rect("A", 6, 2, 7, 3)
    cv.rect("L", 6, 4, 7, 6)
    cv.put("L", (5, 4))
    cv.oval("L", C, 10.5, 5.0, 4.4)
    cv.oval("B", C, 10.5, 5.0, 4.4, rows=(9, 14))
    cv.put("B", (6, 7), (9, 8), mirror=False)
    cv.put("W", (3, 10), (3, 11), mirror=False)
    _eyes(cv, eyes, y=11)
    cv.put("O", (7, 13))


def _gem(cv, eyes):
    spans = {4: 4, 5: 3, 6: 2, 7: 1, 8: 2, 9: 3, 10: 4, 11: 5, 12: 6, 13: 7}
    _rows(cv, "B", spans)
    _rows(cv, "L", {y: spans[y] for y in (4, 5, 6)})
    cv.put("D", *[(N - 1 - spans[y], y) for y in range(8, 14)], mirror=False)
    cv.put("W", (4, 5), (3, 6), mirror=False)
    _eyes(cv, eyes, y=8)
    cv.put("O", (7, 10))


def _egg(cv, eyes):
    cv.oval("W", C, 9.4, 4.8, 5.6)
    for cx, cy, r in ((4.5, 6.5, 1.6), (11.0, 11.5, 1.8), (5.5, 13.6, 1.5)):
        cv.oval("B", cx, cy, r, r, clip=True, mirror=False)
    _eyes(cv, eyes)
    cv.put("O", (7, 11))


def _icecream(cv, eyes):
    _rows(cv, "A", {9: 4, 10: 4, 11: 4, 12: 5, 13: 5, 14: 6, 15: 7})
    cv.put("D", (5, 11), (6, 13))
    cv.oval("B", C, 5.8, 4.8, 3.4)
    cv.put("B", (4, 9), (6, 10))
    cv.put("L", (6, 3), (3, 5))
    _eyes(cv, eyes, y=6)
    cv.put("O", (7, 8))


def _flower(cv, eyes):
    for cx, cy in ((C, 4.0), (3.4, 6.9), (5.0, 11.7)):
        cv.oval("B", cx, cy, 2.3, 2.3)
    cv.oval("A", C, 8.2, 2.7, 2.7)
    _dots(cv, eyes, 6, 8)
    cv.put("O", (7, 9))


def _sprout(cv, eyes):
    cv.put("G", (7, 5), (7, 6), (7, 7), (7, 8))
    cv.put("G", (6, 6), (5, 5), (6, 5), (4, 4), (5, 4), (3, 3), (4, 3), (5, 3), (3, 2), (4, 2))
    cv.rect("B", 3, 9, 7, 10)
    cv.rect("B", 4, 11, 7, 14)
    cv.rect("D", 4, 11, 7, 11)
    _eyes(cv, eyes, y=13)
    cv.put("O", (7, 14))


def _snowman(cv, eyes):
    cv.oval("W", C, 11.6, 4.6, 3.4)
    cv.oval("W", C, 6.8, 3.6, 3.4)
    cv.rect("B", 5, 1, 7, 3)
    cv.rect("B", 3, 4, 7, 4)
    cv.rect("B", 4, 10, 7, 10)
    cv.put("B", (5, 11), (5, 12), mirror=False)
    _dots(cv, eyes, 6, 6)
    cv.put("A", (7, 7))
    cv.put("E", (7, 12))


def _balloon(cv, eyes):
    cv.oval("B", C, 7.0, 4.8, 5.4)
    cv.put("B", (7, 13))
    cv.put("T", (7, 14), (8, 15), mirror=False)
    cv.put("W", (4, 4), (4, 5), (5, 3), mirror=False)
    _eyes(cv, eyes, y=7)
    cv.put("O", (7, 9))


def _rocket(cv, eyes):
    cv.rect("L", 5, 5, 7, 12)
    cv.put("B", (7, 2), (6, 3), (7, 3), (5, 4), (6, 4), (7, 4))
    cv.put("B", (4, 10), (4, 11), (3, 11), (4, 12), (3, 12), (4, 13), (3, 13))
    cv.rect("D", 5, 13, 7, 13)
    cv.put("A", (6, 14), (7, 14), (7, 15))
    _dots(cv, eyes, 6, 8)
    cv.put("O", (7, 10))


def _ufo(cv, eyes):
    cv.oval("L", C, 7.2, 3.6, 3.8, rows=(0, 8))
    cv.oval("B", C, 10.2, 6.8, 2.4)
    cv.put("A", (2, 10), (5, 11))
    cv.put("L", (5, 13), (6, 13), (7, 13), (4, 14), (5, 14), (6, 14), (7, 14))
    _dots(cv, eyes, 6, 6)


def _boba(cv, eyes):
    cv.rect("L", 3, 4, 7, 4)
    cv.rect("L", 2, 5, 7, 5)
    cv.rect("B", 3, 6, 7, 10)
    cv.rect("B", 4, 11, 7, 14)
    cv.put("A", (9, 1), (9, 2), (9, 3), mirror=False)
    cv.put("E", (4, 13), (6, 13), (5, 12))
    _eyes(cv, eyes)
    cv.put("O", (7, 10))


def _toast(cv, eyes):
    cv.oval("B", 4.6, 5.8, 2.8, 2.4)
    cv.rect("B", 3, 6, 7, 14)
    cv.rect("L", 4, 5, 7, 13)
    cv.put("A", (6, 6), (7, 6), (6, 7), (7, 7))
    _eyes(cv, eyes, y=10)
    cv.put("O", (7, 11))


SPECIES = {
    "cat": _cat,
    "fox": _fox,
    "bear": _bear,
    "bunny": _bunny,
    "mouse": _mouse,
    "frog": _frog,
    "panda": _panda,
    "owl": _owl,
    "pig": _pig,
    "dog": _dog,
    "koala": _koala,
    "chick": _chick,
    "lion": _lion,
    "monkey": _monkey,
    "penguin": _penguin,
    "elephant": _elephant,
    "cow": _cow,
    "deer": _deer,
    "sheep": _sheep,
    "octopus": _octopus,
    "bee": _bee,
    "raccoon": _raccoon,
    "bat": _bat,
    "axolotl": _axolotl,
    "ghost": _ghost,
    "robot": _robot,
    "alien": _alien,
    "mushroom": _mushroom,
    "cactus": _cactus,
    "slime": _slime,
    "cloud": _cloud,
    "star": _star,
    "flame": _flame,
    "pumpkin": _pumpkin,
    "heart": _heart,
    "tiger": _tiger,
    "hamster": _hamster,
    "duck": _duck,
    "whale": _whale,
    "crab": _crab,
    "hedgehog": _hedgehog,
    "unicorn": _unicorn,
    "dragon": _dragon,
    "ladybug": _ladybug,
    "puffer": _puffer,
    "giraffe": _giraffe,
    "hippo": _hippo,
    "butterfly": _butterfly,
    "jellyfish": _jellyfish,
    "sun": _sun,
    "moon": _moon,
    "planet": _planet,
    "cupcake": _cupcake,
    "donut": _donut,
    "apple": _apple,
    "strawberry": _strawberry,
    "potion": _potion,
    "gem": _gem,
    "egg": _egg,
    "icecream": _icecream,
    "flower": _flower,
    "sprout": _sprout,
    "snowman": _snowman,
    "balloon": _balloon,
    "rocket": _rocket,
    "ufo": _ufo,
    "boba": _boba,
    "toast": _toast,
}
# Species whose face fits the generic fur markings (forehead stripes / spots).
_FUR = {"cat", "fox", "bear", "bunny", "mouse", "pig", "dog", "koala", "chick", "monkey", "hamster"}
# Where an optional blush pixel goes (left half; mirrored). Absent = never.
_BLUSH = {
    **dict.fromkeys(_FUR, (3, 11)),
    "penguin": (4, 11),
    "elephant": (4, 10),
    "cow": (3, 10),
    "deer": (4, 12),
    "sheep": (4, 11),
    "octopus": (3, 10),
    "bee": (4, 10),
    "bat": (4, 11),
    "axolotl": (4, 11),
    "ghost": (4, 10),
    "mushroom": (5, 12),
    "slime": (4, 11),
    "cloud": (4, 11),
    "star": (4, 9),
    "pumpkin": (4, 11),
    "heart": (4, 8),
    "duck": (3, 10),
    "whale": (3, 11),
    "crab": (4, 11),
    "hedgehog": (4, 12),
    "unicorn": (4, 11),
    "puffer": (4, 10),
    "giraffe": (4, 11),
    "hippo": (3, 12),
    "jellyfish": (4, 9),
    "sun": (4, 8),
    "cupcake": (4, 9),
    "apple": (3, 11),
    "strawberry": (4, 9),
    "potion": (4, 12),
    "egg": (4, 10),
    "icecream": (4, 7),
    "balloon": (4, 8),
    "boba": (4, 10),
    "toast": (4, 11),
}


@dataclass(frozen=True)
class Icon:
    seed: str
    species: str
    color: str
    grid: tuple[tuple[str | None, ...], ...]  # 16x16 colour roles
    colors: dict[str, RGB]  # role -> rgb, plus "bg"

    @property
    def name(self) -> str:
        return f"{self.color} {self.species}"

    @property
    def _geom(self) -> tuple[int, int, int]:
        """(grid size, padding, tile size) in grid units."""
        n = len(self.grid)
        return n, n // 8, n + 2 * (n // 8)

    # -- renderers ---------------------------------------------------------
    def to_svg(self, size: int = 64, background: bool = True) -> str:
        n, pad, tile = self._geom
        out = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" '
            f'viewBox="0 0 {tile} {tile}" shape-rendering="crispEdges">',
            f"<title>{self.name}</title>",
        ]
        if background:
            out.append(
                f'<rect width="{tile}" height="{tile}" rx="{n // 4}" fill="{_hex(self.colors["bg"])}" '
                'shape-rendering="geometricPrecision"/>'
            )
        for y, row in enumerate(self.grid):
            x = 0
            while x < n:  # merge horizontal runs
                c, x0 = row[x], x
                while x < n and row[x] == c:
                    x += 1
                if c:
                    out.append(
                        f'<rect x="{x0 + pad}" y="{y + pad}" width="{x - x0}" height="1" '
                        f'fill="{_hex(self.colors[c])}"/>'
                    )
        out.append("</svg>")
        return "".join(out)

    def pixels(self, scale: int = 1, background: bool = True) -> list[list[tuple[int, int, int, int]]]:
        """RGBA rows of the full tile at `scale` px per grid unit."""
        n, pad, tile = self._geom
        size, r = tile * scale, n // 4 * scale
        bg = (*self.colors["bg"], 255)
        rows = []
        for py in range(size):
            row = []
            for px in range(size):
                gx, gy = px // scale - pad, py // scale - pad
                role = self.grid[gy][gx] if 0 <= gx < n and 0 <= gy < n else None
                if role:
                    row.append((*self.colors[role], 255))
                    continue
                # rounded tile corners
                dx = max(r - px - 0.5, px + 0.5 - (size - r), 0)
                dy = max(r - py - 0.5, py + 0.5 - (size - r), 0)
                row.append(bg if background and dx * dx + dy * dy <= r * r else (0, 0, 0, 0))
            rows.append(row)
        return rows

    def to_png(self, scale: int = 8, background: bool = True) -> bytes:
        return _png(self.pixels(scale, background))

    def to_ansi(self, background: bool = True) -> str:
        px = self.pixels(1, background)
        lines = []
        for y in range(0, len(px), 2):
            line = ""
            for top, bot in zip(px[y], px[y + 1]):
                if not top[3] and not bot[3]:
                    line += "\x1b[0m "
                elif not top[3]:
                    line += "\x1b[0m\x1b[38;2;%d;%d;%dm▄" % bot[:3]
                elif not bot[3]:
                    line += "\x1b[0m\x1b[38;2;%d;%d;%dm▀" % top[:3]
                else:
                    line += "\x1b[38;2;%d;%d;%dm\x1b[48;2;%d;%d;%dm▀" % (*top[:3], *bot[:3])
            lines.append(line + "\x1b[0m")
        return "\n".join(lines)


def _png(rows: list[list[tuple[int, int, int, int]]]) -> bytes:
    def chunk(kind: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))

    raw = b"".join(b"\x00" + bytes(v for p in row for v in p) for row in rows)
    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", len(rows[0]), len(rows), 8, 6, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(raw, 9))
        + chunk(b"IEND", b"")
    )


SIZES = (16, 12, 8)
# Which 16-grid rows/columns collapse into each output cell. Columns are given
# for the left half and mirrored, so symmetry survives. The 12 grid squashes
# the edges and keeps the face columns/rows at full resolution.
_HALF_COLS = {12: (0, 0, 1, 1, 2, 3, 4, 5), 8: (0, 0, 1, 1, 2, 2, 3, 3)}
_ROWS = {
    12: (0, 0, 1, 1, 2, 3, 4, 4, 5, 6, 7, 8, 9, 10, 11, 11),
    8: (0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7),
}


def _downsample(g: list[list[str | None]], size: int) -> list[list[str | None]]:
    """Shrink the 16x16 grid by merging groups of source pixels into one."""
    half = _HALF_COLS[size]
    col = [half[x] if x < 8 else size - 1 - half[N - 1 - x] for x in range(N)]
    row = _ROWS[size]
    groups: dict[tuple[int, int], list[tuple[int, str | None]]] = {}
    for y in range(N):
        for x in range(N):
            groups.setdefault((col[x], row[y]), []).append((x, g[y][x]))
    out: list[list[str | None]] = [[None] * size for _ in range(size)]
    for (cx, cy), cells in groups.items():
        roles = [c for _, c in cells if c not in (None, "T")]
        if len(roles) * 2 < len(cells):  # mostly empty
            continue
        if any(c == "E" and x not in (7, 8) for x, c in cells):
            out[cy][cx] = "E"  # never lose an eye (centre-column E is a nose)
        else:
            # most common role; ties go to whichever appears first
            out[cy][cx] = max(roles, key=lambda c: (roles.count(c), -roles.index(c)))
    return out


def generate(seed: str | int | bytes, size: int = 16) -> Icon:
    """Deterministically build an icon from any seed.

    `size` is the detail level: 16 (full detail), 12 (chunkier) or 8 (very
    chunky, dot eyes, no markings). A seed gives the same species and colour
    at every size. 12 and 8 are shrunk from the 16 art and then outlined, so
    their grids are 14x14 and 10x10.
    """
    if size not in SIZES:
        raise ValueError(f"size must be one of {SIZES}")
    data = seed if isinstance(seed, bytes) else str(seed).encode()
    h = hashlib.sha256(data).digest()  # one byte per trait

    species = list(SPECIES)[h[0] % len(SPECIES)]
    ci = h[1] % len(PALETTE)
    color, base_hex = PALETTE[ci]
    eyes = EYES[h[2] % len(EYES)]
    mark = MARKS[h[3] % len(MARKS)]
    blush = h[4] % 2 == 0
    bg_i = (ci + 4 + h[5] % 5) % len(PALETTE)  # a clearly different hue

    cv = _Canvas()
    SPECIES[species](cv, "dot" if size == 8 else eyes)
    if size > 8:
        if species in _FUR:
            if mark == "stripes":
                cv.put("D", (7, 5), (7, 6), (5, 6), clip=True)
            elif mark == "spots":
                cv.put("D", (3, 8), (4, 13), (6, 6), clip=True)
        if blush and species in _BLUSH:
            cv.put("P", _BLUSH[species], clip=True)
    if size == 16:
        cv.outline()
        grid = cv.g
    else:
        # outline after shrinking, on a grid one cell larger all round
        small = _downsample(cv.g, size)
        grid = [[None] * (size + 2)] + [[None, *r, None] for r in small] + [[None] * (size + 2)]
        _outline(grid)

    base = _rgb(base_hex)
    warm = color in ("red", "orange", "pink")
    colors = {
        "B": base,
        "L": _mix(base, WHITE, 0.72),
        "D": _mix(base, BLACK, 0.25),
        "O": _mix(base, (30, 20, 45), 0.68),
        "E": (38, 30, 48),
        "W": (255, 255, 255),
        "P": _mix(base, WHITE, 0.45) if warm else (255, 138, 160),
        "A": (232, 96, 44) if color in ("orange", "yellow") else (247, 166, 35),
        "G": (88, 184, 92),
        "R": (229, 72, 77),
        "S": (122, 82, 48),
        "T": _mix(base, (30, 20, 45), 0.68),
        "bg": _mix(_rgb(PALETTE[bg_i][1]), WHITE, 0.72),
    }
    return Icon(str(seed), species, color, tuple(tuple(r) for r in grid), colors)


def sheet_png(
    seeds: list[str], cols: int = 8, scale: int = 6, gap: int = 8, size: int = 16
) -> bytes:
    """Contact sheet of icons, for eyeballing. `scale` is px per 16-grid unit."""
    scale = round(scale * 16 / size)  # keep tiles about the same size
    cell = generate("", size)._geom[2] * scale + gap
    rows_n = -(-len(seeds) // cols)
    img = [[(255, 255, 255, 255)] * (cols * cell + gap) for _ in range(rows_n * cell + gap)]
    for i, s in enumerate(seeds):
        ox, oy = gap + (i % cols) * cell, gap + (i // cols) * cell
        for y, row in enumerate(generate(s, size).pixels(scale)):
            for x, p in enumerate(row):
                if p[3]:
                    img[oy + y][ox + x] = p
    return _png(img)


def main(argv: list[str] | None = None) -> None:
    ap = argparse.ArgumentParser(description="Generate a pixel critter icon from a seed.")
    ap.add_argument("seed", nargs="*", help="seed string(s); several seeds make a sheet")
    ap.add_argument("-o", "--out", help="output .svg or .png (default: print to terminal)")
    ap.add_argument("--scale", type=int, default=8, help="px per grid unit for PNG")
    ap.add_argument("--sheet", type=int, metavar="N", help="render N demo seeds as a PNG sheet")
    ap.add_argument("--size", type=int, choices=SIZES, default=16, help="sprite grid (detail)")
    a = ap.parse_args(argv)

    seeds = a.seed or ([] if a.sheet else ["omniicons"])
    if a.sheet:
        seeds += [f"agent-{i}" for i in range(a.sheet)]
    if not a.out:
        for s in seeds:
            icon = generate(s, a.size)
            print(f"{s}: {icon.name}\n{icon.to_ansi()}")
        return
    if len(seeds) > 1:
        data = sheet_png(seeds, scale=a.scale, size=a.size)
    elif a.out.endswith(".svg"):
        data = generate(seeds[0], a.size).to_svg().encode()
    else:
        data = generate(seeds[0], a.size).to_png(round(a.scale * 16 / a.size))
    with open(a.out, "wb") as f:
        f.write(data)
    print(f"wrote {a.out}", file=sys.stderr)


if __name__ == "__main__":
    main()

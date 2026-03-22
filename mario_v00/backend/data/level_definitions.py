# ============================================================
# data/level_definitions.py
# All 10 Mario Level Tile Maps
# ============================================================
# Tile Key:
#   0 = empty / air
#   1 = solid ground block
#   2 = platform block (narrower ledge)
#   3 = coin (collectible, scored item)
#   4 = goal flag (reach this to complete the level)
#
# Each level is a List[List[int]] where:
#   - Row 0 is the TOP of the screen
#   - Row N is the BOTTOM (ground)
#   - Width × Height in tiles (tile_size = 48px each)
#
# Levels 1-3: Hand-crafted with careful design intent
# Levels 4-10: Progressively harder with algorithmic variety
# ============================================================

# ─────────────────────────────────────────────
# LEVEL 1 — "Green Hills"
# Gentle intro: flat ground, easy coin collection,
# one low platform, goal flag near the end.
# Map: 20 columns × 14 rows
# ─────────────────────────────────────────────
LEVEL_1 = {
    "level_number": 1,
    "title": "Green Hills",
    "background_color": "#5c94fc",
    "tile_size": 48,
    "map_width": 20,
    "map_height": 14,
    "player_start_x": 1,
    "player_start_y": 11,
    "goal_x": 18,
    "goal_y": 12,
    "score_multiplier": 1.0,
    "time_limit_seconds": 180,
    "tile_map": [
        # 0   1   2   3   4   5   6   7   8   9  10  11  12  13  14  15  16  17  18  19
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],  # row 0
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],  # row 1
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],  # row 2
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],  # row 3
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],  # row 4
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],  # row 5
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],  # row 6
        [  0,  0,  0,  0,  0,  0,  0,  2,  2,  2,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],  # row 7  (platform)
        [  0,  0,  0,  0,  0,  0,  0,  0,  3,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],  # row 8  (coin above platform)
        [  0,  0,  0,  3,  0,  0,  0,  0,  0,  0,  0,  3,  0,  0,  0,  3,  0,  0,  0,  0],  # row 9  (coins)
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],  # row 10
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  4,  0],  # row 11 (player start y + goal)
        [  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1],  # row 12 (ground)
        [  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1],  # row 13 (ground base)
    ]
}

# ─────────────────────────────────────────────
# LEVEL 2 — "Rocky Cliffs"
# Introduces gaps in the ground (pits).
# Player must jump over gaps and collect coins mid-air.
# Map: 22 columns × 14 rows
# ─────────────────────────────────────────────
LEVEL_2 = {
    "level_number": 2,
    "title": "Rocky Cliffs",
    "background_color": "#4a7fc1",
    "tile_size": 48,
    "map_width": 22,
    "map_height": 14,
    "player_start_x": 1,
    "player_start_y": 11,
    "goal_x": 20,
    "goal_y": 12,
    "score_multiplier": 1.3,
    "time_limit_seconds": 150,
    "tile_map": [
        # 0   1   2   3   4   5   6   7   8   9  10  11  12  13  14  15  16  17  18  19  20  21
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],
        [  0,  0,  0,  0,  0,  0,  0,  2,  2,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],  # high platform
        [  0,  0,  0,  0,  0,  0,  0,  0,  3,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  2,  2,  2,  0,  0,  0,  0,  0,  0,  0],  # mid platform
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  3,  0,  0,  0,  0,  0,  0,  0,  0],
        [  0,  0,  3,  0,  0,  0,  3,  0,  0,  0,  3,  0,  0,  0,  0,  0,  0,  3,  0,  0,  0,  0],
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  4,  0],
        [  1,  1,  1,  1,  1,  0,  0,  1,  1,  1,  1,  0,  0,  1,  1,  1,  1,  1,  1,  1,  1,  1],  # ground with gaps
        [  1,  1,  1,  1,  1,  0,  0,  1,  1,  1,  1,  0,  0,  1,  1,  1,  1,  1,  1,  1,  1,  1],
    ]
}

# ─────────────────────────────────────────────
# LEVEL 3 — "Sky Bridges"
# Multi-level platforming. No solid ground at all —
# only elevated platforms. Tests all jump skills.
# Map: 24 columns × 14 rows
# ─────────────────────────────────────────────
LEVEL_3 = {
    "level_number": 3,
    "title": "Sky Bridges",
    "background_color": "#87CEEB",
    "tile_size": 48,
    "map_width": 24,
    "map_height": 14,
    "player_start_x": 1,
    "player_start_y": 10,
    "goal_x": 22,
    "goal_y": 8,
    "score_multiplier": 1.6,
    "time_limit_seconds": 120,
    "tile_map": [
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  2,  2,  2,  3,  2,  4,  0],  # top platform (goal)
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  2,  2,  2,  3,  0,  0,  0,  0,  0,  0,  0,  0,  0],  # mid platform
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],
        [  0,  0,  0,  0,  2,  2,  3,  2,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],  # mid-low platform
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],
        [  1,  1,  1,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],  # starting ground
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],
        [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0],
    ]
}

# ─────────────────────────────────────────────
# Helper: Generate a progressive level
# Levels 4-10 are auto-generated but well-structured.
# Difficulty increases: wider gaps, higher platforms,
# fewer coins, shorter time limits.
# ─────────────────────────────────────────────
def _make_level(
    num: int,
    title: str,
    bg: str,
    cols: int,
    multiplier: float,
    time_limit: int,
    platform_positions: list,  # list of (row, col_start, col_end)
    coin_positions: list,       # list of (row, col)
    gap_cols: list,             # column indices that are empty in the ground row
    goal_col: int,
    goal_row: int = 11,
    rows: int = 14,
) -> dict:
    """
    Generates a level dict from high-level parameters.
    All positions are in tile coordinates.
    """
    # Start with a fully empty grid
    tile_map = [[0] * cols for _ in range(rows)]

    # Draw solid ground (second-to-last and last row)
    for col in range(cols):
        if col not in gap_cols:
            tile_map[rows - 2][col] = 1
            tile_map[rows - 1][col] = 1

    # Draw platforms
    for (row, cs, ce) in platform_positions:
        for col in range(cs, ce + 1):
            tile_map[row][col] = 2

    # Place coins
    for (row, col) in coin_positions:
        if 0 <= row < rows and 0 <= col < cols:
            tile_map[row][col] = 3

    # Place goal flag
    tile_map[goal_row][goal_col] = 4
    # Make sure goal is on solid tile (generate solid block beneath it if it was a gap)
    if goal_row == rows - 3:
        tile_map[rows - 2][goal_col] = 1
        tile_map[rows - 1][goal_col] = 1

    return {
        "level_number": num,
        "title": title,
        "background_color": bg,
        "tile_size": 48,
        "map_width": cols,
        "map_height": rows,
        "player_start_x": 1,
        "player_start_y": rows - 3,
        "goal_x": goal_col,
        "goal_y": goal_row,
        "score_multiplier": multiplier,
        "time_limit_seconds": time_limit,
        "tile_map": tile_map,
    }


# Level 4 — "Underground Tunnels"
LEVEL_4 = _make_level(
    num=4, title="Underground Tunnels", bg="#1a1a2e",
    cols=24, multiplier=1.9, time_limit=120,
    platform_positions=[(6, 4, 6), (6, 10, 13), (8, 17, 20), (4, 19, 22)],
    coin_positions=[(5, 5), (5, 11), (5, 12), (7, 18), (7, 19), (3, 20)],
    gap_cols=[7, 8, 15, 16],
    goal_col=22, goal_row=11,
)

# Level 5 — "Lava Pits"
LEVEL_5 = _make_level(
    num=5, title="Lava Pits", bg="#4a0000",
    cols=26, multiplier=2.2, time_limit=110,
    platform_positions=[(5, 5, 7), (7, 11, 13), (5, 16, 18), (7, 21, 23)],
    coin_positions=[(4, 6), (4, 7), (6, 12), (4, 17), (6, 22), (6, 23)],
    gap_cols=[8, 9, 14, 15, 19, 20],
    goal_col=24, goal_row=11,
)

# Level 6 — "Desert Dunes"
LEVEL_6 = _make_level(
    num=6, title="Desert Dunes", bg="#c2782a",
    cols=28, multiplier=2.5, time_limit=100,
    platform_positions=[(6, 3, 5), (4, 9, 11), (6, 14, 16), (4, 20, 22), (6, 25, 27)],
    coin_positions=[(5, 4), (3, 10), (5, 15), (3, 21), (5, 26), (5, 27)],
    gap_cols=[6, 7, 12, 13, 17, 18, 23, 24],
    goal_col=26, goal_row=11,
)

# Level 7 — "Frozen Peaks"
LEVEL_7 = _make_level(
    num=7, title="Frozen Peaks", bg="#b0d4f1",
    cols=28, multiplier=2.8, time_limit=90,
    platform_positions=[(8, 4, 5), (6, 8, 9), (4, 12, 13), (6, 17, 18), (4, 22, 23)],
    coin_positions=[(7, 5), (5, 9), (3, 13), (5, 18), (3, 23)],
    gap_cols=[6, 7, 10, 11, 14, 15, 16, 19, 20, 21],
    goal_col=25, goal_row=11,
)

# Level 8 — "Storm Clouds"
LEVEL_8 = _make_level(
    num=8, title="Storm Clouds", bg="#2c2c54",
    cols=30, multiplier=3.1, time_limit=90,
    platform_positions=[(8, 3, 4), (6, 7, 8), (4, 12, 13), (8, 17, 18), (6, 22, 23), (4, 26, 27)],
    coin_positions=[(7, 4), (5, 8), (3, 13), (7, 18), (5, 23), (3, 27)],
    gap_cols=[5, 6, 9, 10, 14, 15, 16, 19, 20, 21, 24, 25],
    goal_col=28, goal_row=11,
)

# Level 9 — "Volcanic Core"
LEVEL_9 = _make_level(
    num=9, title="Volcanic Core", bg="#6b1a00",
    cols=30, multiplier=3.5, time_limit=80,
    platform_positions=[(9, 3, 3), (7, 6, 7), (5, 10, 11), (7, 15, 16), (5, 20, 21), (7, 24, 25), (5, 27, 28)],
    coin_positions=[(8, 3), (6, 7), (4, 11), (6, 16), (4, 21), (6, 25), (4, 28)],
    gap_cols=[4, 5, 8, 9, 12, 13, 14, 17, 18, 19, 22, 23, 26],
    goal_col=28, goal_row=11,
)

# Level 10 — "Sky Fortress" (Final Boss Level)
LEVEL_10 = _make_level(
    num=10, title="Sky Fortress — Final Challenge", bg="#0d0d0d",
    cols=32, multiplier=4.0, time_limit=75,
    platform_positions=[
        (10, 3, 3), (8, 6, 6), (6, 9, 9), (4, 12, 12),
        (6, 16, 17), (4, 20, 21), (6, 24, 25), (4, 28, 29)
    ],
    coin_positions=[
        (9, 3), (7, 6), (5, 9), (3, 12),
        (5, 17), (3, 21), (5, 25), (3, 29)
    ],
    gap_cols=[4, 5, 7, 8, 10, 11, 13, 14, 15, 18, 19, 22, 23, 26, 27],
    goal_col=29, goal_row=11,
)

# ─────────────────────────────────────────────
# Master list — ordered, used by the seed endpoint
# ─────────────────────────────────────────────
ALL_LEVELS = [
    LEVEL_1, LEVEL_2, LEVEL_3,
    LEVEL_4, LEVEL_5, LEVEL_6,
    LEVEL_7, LEVEL_8, LEVEL_9,
    LEVEL_10,
]

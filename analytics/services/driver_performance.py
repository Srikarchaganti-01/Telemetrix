
import pandas as pd


def get_available_drivers(data):
    """Return drivers who participated in the season."""

    drivers = data["drivers"]
    constructors = data["constructors"]

    participation = data["results"][
        ["driverId", "constructorId"]
    ].drop_duplicates("driverId")

    participation = participation.merge(
        drivers[
            ["driverId", "forename", "surname", "code",
             "number", "nationality"]
        ],
        on="driverId",
        how="left"
    )

    participation = participation.merge(
        constructors[["constructorId", "name"]],
        on="constructorId",
        how="left"
    )

    participation["driver"] = (
        participation["forename"] + " " + participation["surname"]
    )

    return participation.rename(
        columns={"name": "constructor"}
    ).sort_values("driver").reset_index(drop=True)


def get_driver_profile(data, driver_id):
    """Return basic driver information."""

    drivers = data["drivers"]
    constructors = data["constructors"]
    races = data["races"]

    driver = drivers[
        drivers["driverId"] == driver_id
    ]

    if driver.empty:
        raise ValueError("Driver not found.")

    driver = driver.iloc[0]

    participation = data["results"][
        data["results"]["driverId"] == driver_id
    ]

    constructor_ids = participation[
        "constructorId"
    ].dropna().unique()

    constructor_names = constructors[
        constructors["constructorId"].isin(constructor_ids)
    ]["name"].tolist()

    return {
        "driver_id": int(driver_id),
        "name": f"{driver['forename']} {driver['surname']}",
        "code": driver["code"],
        "number": driver["number"],
        "nationality": driver["nationality"],
        "constructors": constructor_names,
        "races_participated": participation["raceId"].nunique(),
        "season": int(races["year"].max())
    }


def get_championship_performance(data, driver_id):
    """Return championship statistics and points progression."""

    standings = data["driver_standings"]
    races = data["races"]

    driver_standings = standings[
        standings["driverId"] == driver_id
    ].copy()

    if driver_standings.empty:
        return {
            "position": None,
            "points": 0,
            "wins": 0,
            "progression": pd.DataFrame()
        }

    driver_standings = driver_standings.merge(
        races[["raceId", "round", "name"]],
        on="raceId",
        how="left"
    ).sort_values("round")

    latest = driver_standings.iloc[-1]

    progression = driver_standings[
        ["round", "name", "points", "position"]
    ].rename(
        columns={
            "name": "grand_prix",
            "position": "championship_position"
        }
    ).reset_index(drop=True)

    return {
        "position": int(latest["position"]),
        "points": float(latest["points"]),
        "wins": int(latest["wins"]),
        "progression": progression
    }


def get_race_performance(data, driver_id):
    """Return race-by-race performance and statistics."""

    results = data["results"][
        data["results"]["driverId"] == driver_id
    ].copy()

    races = data["races"][
        ["raceId", "round", "name", "date"]
    ]

    status = data["status"]

    results = results.merge(
        races,
        on="raceId",
        how="left"
    )

    results = results.merge(
        status,
        on="statusId",
        how="left"
    )

    results["grid"] = pd.to_numeric(
        results["grid"], errors="coerce"
    )

    results["position"] = pd.to_numeric(
        results["position"], errors="coerce"
    )

    results["points"] = pd.to_numeric(
        results["points"], errors="coerce"
    ).fillna(0)

    # Positive means positions gained.
    results["positions_gained"] = (
        results["grid"] - results["position"]
    )

    positions = results["position"].dropna()

    wins = (results["positionOrder"] == 1).sum()
    podiums = results["positionOrder"].between(1, 3).sum()

    race_table = results[
        [
            "round", "name", "grid", "position",
            "positions_gained", "points", "status"
        ]
    ].rename(
        columns={
            "name": "grand_prix",
            "grid": "starting_grid",
            "position": "finish_position"
        }
    ).sort_values("round").reset_index(drop=True)

    return {
        "results": race_table,
        "statistics": {
            "race_entries": len(results),
            "wins": int(wins),
            "podiums": int(podiums),
            "average_finish": (
                round(positions.mean(), 2)
                if not positions.empty else None
            ),
            "best_finish": (
                int(positions.min())
                if not positions.empty else None
            ),
            "worst_finish": (
                int(positions.max())
                if not positions.empty else None
            )
        }
    }


def get_qualifying_performance(data, driver_id):
    """Return qualifying results and statistics."""

    qualifying = data["qualifying"][
        data["qualifying"]["driverId"] == driver_id
    ].copy()

    races = data["races"][
        ["raceId", "round", "name"]
    ]

    qualifying = qualifying.merge(
        races,
        on="raceId",
        how="left"
    )

    qualifying["position"] = pd.to_numeric(
        qualifying["position"], errors="coerce"
    )

    positions = qualifying["position"].dropna()

    qualifying_table = qualifying[
        ["round", "name", "q1", "q2", "q3", "position"]
    ].rename(
        columns={
            "name": "grand_prix",
            "position": "qualifying_position"
        }
    ).sort_values("round").reset_index(drop=True)

    return {
        "results": qualifying_table,
        "statistics": {
            "events": len(qualifying),
            "average_position": (
                round(positions.mean(), 2)
                if not positions.empty else None
            ),
            "best_position": (
                int(positions.min())
                if not positions.empty else None
            ),
            "pole_positions": int((positions == 1).sum())
        }
    }


def get_lap_performance(data, driver_id):
    """Calculate season-wide lap statistics."""

    laps = data["lap_times"][
        data["lap_times"]["driverId"] == driver_id
    ].copy()

    if laps.empty:
        return {
            "statistics": {},
            "fastest_laps": pd.DataFrame()
        }

    laps["milliseconds"] = pd.to_numeric(
        laps["milliseconds"], errors="coerce"
    )

    valid = laps.dropna(
        subset=["milliseconds"]
    )

    valid = valid[valid["milliseconds"] > 0]

    if valid.empty:
        return {
            "statistics": {
                "recorded_laps": len(laps),
                "valid_laps": 0
            },
            "fastest_laps": pd.DataFrame()
        }

    valid["seconds"] = valid["milliseconds"] / 1000

    fastest = valid.loc[
        valid["milliseconds"].idxmin()
    ]

    races = data["races"][
        ["raceId", "round", "name"]
    ]

    fastest_per_race = valid.loc[
        valid.groupby("raceId")["milliseconds"].idxmin()
    ].merge(
        races,
        on="raceId",
        how="left"
    )

    fastest_per_race = fastest_per_race[
        ["round", "name", "lap", "time", "seconds"]
    ].rename(
        columns={
            "name": "grand_prix",
            "seconds": "fastest_lap_seconds"
        }
    ).sort_values("round").reset_index(drop=True)

    return {
        "statistics": {
            "recorded_laps": len(laps),
            "valid_laps": len(valid),
            "average_lap_time": round(valid["seconds"].mean(), 3),
            "median_lap_time": round(valid["seconds"].median(), 3),
            "standard_deviation": round(
                valid["seconds"].std(ddof=0), 3
            ),
            "fastest_lap_time": round(fastest["seconds"], 3),
            "fastest_lap_number": int(fastest["lap"])
        },
        "fastest_laps": fastest_per_race
    }


def get_pitstop_performance(data, driver_id):
    """Calculate season-wide pit-stop statistics."""

    stops = data["pit_stops"][
        data["pit_stops"]["driverId"] == driver_id
    ].copy()

    if stops.empty:
        return {
            "statistics": {
                "total_stops": 0
            },
            "results": pd.DataFrame()
        }

    milliseconds = pd.to_numeric(
        stops["milliseconds"], errors="coerce"
    )

    duration = pd.to_numeric(
        stops["duration"], errors="coerce"
    )

    stops["duration_seconds"] = milliseconds / 1000

    missing = stops["duration_seconds"].isna()

    stops.loc[missing, "duration_seconds"] = duration[missing]

    valid = stops.dropna(
        subset=["duration_seconds"]
    )

    valid = valid[valid["duration_seconds"] > 0]

    races = data["races"][
        ["raceId", "round", "name"]
    ]

    stop_table = valid.merge(
        races,
        on="raceId",
        how="left"
    )

    stop_table = stop_table[
        ["round", "name", "stop", "lap", "duration_seconds"]
    ].rename(
        columns={"name": "grand_prix"}
    ).sort_values(["round", "stop"]).reset_index(drop=True)

    if valid.empty:
        return {
            "statistics": {
                "total_stops": 0
            },
            "results": stop_table
        }

    return {
        "statistics": {
            "total_stops": len(valid),
            "mean": round(valid["duration_seconds"].mean(), 3),
            "standard_deviation": round(
                valid["duration_seconds"].std(ddof=0), 3
            ),
            "fastest_stop": round(
                valid["duration_seconds"].min(), 3
            ),
            "slowest_stop": round(
                valid["duration_seconds"].max(), 3
            )
        },
        "results": stop_table
    }


def get_sprint_performance(data, driver_id):
    """Calculate sprint performance."""

    sprints = data["sprint_results"][
        data["sprint_results"]["driverId"] == driver_id
    ].copy()

    races = data["races"][
        ["raceId", "round", "name"]
    ]

    if sprints.empty:
        return {
            "statistics": {
                "events": 0,
                "points": 0,
                "wins": 0,
                "podiums": 0
            },
            "results": pd.DataFrame()
        }

    sprints = sprints.merge(
        races,
        on="raceId",
        how="left"
    )

    sprints["points"] = pd.to_numeric(
        sprints["points"], errors="coerce"
    ).fillna(0)

    position_order = pd.to_numeric(
        sprints["positionOrder"], errors="coerce"
    )

    sprint_table = sprints[
        ["round", "name", "grid", "position", "points", "statusId"]
    ].rename(
        columns={
            "name": "grand_prix",
            "grid": "starting_grid",
            "position": "finish_position"
        }
    ).sort_values("round").reset_index(drop=True)

    return {
        "statistics": {
            "events": len(sprints),
            "points": round(sprints["points"].sum(), 2),
            "wins": int((position_order == 1).sum()),
            "podiums": int(position_order.between(1, 3).sum())
        },
        "results": sprint_table
    }


def build_driver_performance(data, driver_id):
    """Build the complete driver performance profile."""

    profile = get_driver_profile(data, driver_id)

    return {
        "profile": profile,
        "championship": get_championship_performance(data, driver_id),
        "race": get_race_performance(data, driver_id),
        "qualifying": get_qualifying_performance(data, driver_id),
        "laps": get_lap_performance(data, driver_id),
        "pit_stops": get_pitstop_performance(data, driver_id),
        "sprint": get_sprint_performance(data, driver_id)
    }

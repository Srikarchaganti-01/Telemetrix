
import pandas as pd


def get_race_drivers(data, race_id):
    results = data["results"]
    drivers = data["drivers"]
    constructors = data["constructors"]
    participants = results[results["raceId"] == race_id].copy()
    participants = participants.merge(
        drivers[["driverId", "forename", "surname", "code"]],
        on="driverId",
        how="left"
    )
    participants = participants.merge(
        constructors[["constructorId", "name"]],
        on="constructorId",
        how="left"
    )
    participants["driver"] = (participants["forename"] + " " + participants["surname"])
    participants = participants.rename(columns={"name": "constructor"})
    return participants[
        ["driverId", "driver", "code", "constructor"]
    ].sort_values("driver")


def get_lap_time_seconds(laps):
    """Convert recorded lap times into seconds."""

    laps = laps.copy()
    milliseconds = pd.to_numeric(laps["milliseconds"], errors="coerce")
    laps["lap_time_seconds"] = milliseconds / 1000
    missing = laps["lap_time_seconds"].isna()
    if missing.any():
        parsed = pd.to_timedelta(laps.loc[missing, "time"], errors="coerce")
        laps.loc[missing, "lap_time_seconds"] = (parsed.dt.total_seconds())
    return laps

def build_lap_analysis(data, race_id, driver_id):
    race = data["races"][data["races"]["raceId"] == race_id].iloc[0]
    participants = get_race_drivers(data, race_id)
    selected = participants[participants["driverId"] == driver_id]
    if selected.empty:raise ValueError("Selected driver did not participate in this race.")
    selected = selected.iloc[0]
    driver_name = selected["driver"]

    race_laps = data["lap_times"][data["lap_times"]["raceId"] == race_id].copy()
    race_laps = get_lap_time_seconds(race_laps)
    race_laps["lap_time_seconds"] = pd.to_numeric(race_laps["lap_time_seconds"], errors="coerce")
    race_laps["lap"] = pd.to_numeric(race_laps["lap"], errors="coerce")
    race_laps["position"] = pd.to_numeric(race_laps["position"], errors="coerce")

    driver_laps = race_laps[race_laps["driverId"] == driver_id].copy()
    if driver_laps.empty:raise ValueError(f"No lap records available for {driver_name}.")
    driver_laps = driver_laps.sort_values("lap")

    lap_progression = driver_laps[["lap", "time", "lap_time_seconds"]].copy()
    valid_times = driver_laps.dropna(subset=["lap_time_seconds"])
    valid_times = valid_times[valid_times["lap_time_seconds"] > 0]
    if valid_times.empty:raise ValueError("No valid lap times available for this driver.")
    fastest = valid_times.loc[valid_times["lap_time_seconds"].idxmin()]
    slowest = valid_times.loc[valid_times["lap_time_seconds"].idxmax()]

    consistency = {
        "driver": driver_name,
        "total_recorded_laps": len(driver_laps),
        "valid_lap_times": len(valid_times),
        "average_lap_time": round(valid_times["lap_time_seconds"].mean(), 3),
        "median_lap_time": round(valid_times["lap_time_seconds"].median(), 3),
        "standard_deviation": round(valid_times["lap_time_seconds"].std(ddof=0), 3),
        "fastest_lap": {
            "lap": int(fastest["lap"]),
            "time": fastest["time"],
            "seconds": round(fastest["lap_time_seconds"], 3)
        },
        "slowest_lap": {
            "lap": int(slowest["lap"]),
            "time": slowest["time"],
            "seconds": round(slowest["lap_time_seconds"], 3)
        },
        "lap_time_range": round(
            slowest["lap_time_seconds"]
            - fastest["lap_time_seconds"],
            3
        )
    }


    position_progression = driver_laps[["lap", "position"]].copy()
    position_progression = position_progression.dropna(subset=["position"])


    grid_positions = race_laps.merge(
        participants[["driverId", "driver"]],
        on="driverId",
        how="inner"
    )

    grid_positions = grid_positions[["lap", "driverId", "driver", "position"]].dropna(subset=["lap", "position"])

    grid_positions["is_selected"] = (grid_positions["driverId"] == driver_id)
    grid_positions = grid_positions.sort_values(["lap", "position"])

    return {
        "race": {
            "race_id": int(race_id),
            "grand_prix": race["name"],
            "round": int(race["round"]),
            "date": race["date"]
        },
        "driver": {
            "driver_id": int(driver_id),
            "name": driver_name,
            "code": selected["code"],
            "constructor": selected["constructor"]
        },
        "lap_progression": lap_progression,
        "position_progression": position_progression,
        "consistency": consistency,
        "grid_positions": grid_positions
    }

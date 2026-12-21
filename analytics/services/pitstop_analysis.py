
import pandas as pd


def get_pitstop_drivers(data, race_id):

    results = data["results"]
    drivers = data["drivers"]
    constructors = data["constructors"]

    participants = results[
        results["raceId"] == race_id
    ][["driverId", "constructorId"]].drop_duplicates()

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

    return participants[["driverId", "constructorId", "driver", "code", "constructor"]].sort_values("driver")

def prepare_pitstops(pitstops):
    pitstops = pitstops.copy()
    milliseconds = pd.to_numeric(pitstops["milliseconds"], errors="coerce")
    duration = pd.to_numeric(pitstops["duration"], errors="coerce")
    pitstops["duration_seconds"] = milliseconds / 1000
    missing = pitstops["duration_seconds"].isna()
    pitstops.loc[missing, "duration_seconds"] = duration[missing]
    pitstops["lap"] = pd.to_numeric(pitstops["lap"], errors="coerce")
    pitstops["stop"] = pd.to_numeric(pitstops["stop"], errors="coerce")
    return pitstops

def calculate_pitstop_stats(pitstops):
    valid = pitstops.dropna(subset=["duration_seconds"])
    if valid.empty:
        return {
            "total_stops": 0,
            "mean": None,
            "standard_deviation": None
        }
    durations = valid["duration_seconds"]
    return {
        "total_stops": len(valid),
        "mean": round(durations.mean(), 3),
        "standard_deviation": round(
            durations.std(ddof=0), 3
        )
    }

def build_pitstop_analysis(data, race_id, driver_id):
    races = data["races"]
    selected_race = races[races["raceId"] == race_id]
    if selected_race.empty:raise ValueError("Invalid race selected.")
    participants = get_pitstop_drivers(data, race_id)
    selected = participants[participants["driverId"] == driver_id]
    if selected.empty:raise ValueError("Selected driver did not participate in this race.")
    selected = selected.iloc[0]
    team_id = selected["constructorId"]
    team_drivers = participants[participants["constructorId"] == team_id].copy()
    teammates = team_drivers[team_drivers["driverId"] != driver_id]
    teammate = None
    if not teammates.empty:teammate = teammates.iloc[0]
    race_pitstops = data["pit_stops"][data["pit_stops"]["raceId"] == race_id].copy()
    race_pitstops = prepare_pitstops(race_pitstops)
    # Individual driver's stops.
    driver_stops = race_pitstops[race_pitstops["driverId"] == driver_id].copy()
    # Teammate's stops.
    teammate_stops = pd.DataFrame(columns=race_pitstops.columns)
    
    if teammate is not None:
        teammate_stops = race_pitstops[
            race_pitstops["driverId"] == teammate["driverId"]
        ].copy()

    # All stops made by the selected team.
    team_driver_ids = team_drivers["driverId"].tolist()
    team_stops = race_pitstops[race_pitstops["driverId"].isin(team_driver_ids)].copy()
    # Keep useful columns and sort by stop number.
    display_columns = [
        "stop",
        "lap",
        "time",
        "duration_seconds"
    ]

    driver_stops = driver_stops[display_columns].sort_values("stop")
    teammate_stops = teammate_stops[display_columns].sort_values("stop")
    team_stops = team_stops.merge(
        participants[["driverId", "driver"]],
        left_on="driverId",
        right_on="driverId",
        how="left"
    )
    team_stops = team_stops[["driver", "stop", "lap", "time", "duration_seconds"]].sort_values(["driver", "stop"])
    return {
        "race": {
            "name": selected_race.iloc[0]["name"],
            "round": int(selected_race.iloc[0]["round"])
        },
        "team": {
            "name": selected["constructor"],
            "drivers": team_drivers["driver"].tolist()
        },
        "selected_driver": {
            "id": int(selected["driverId"]),
            "name": selected["driver"],
            "stops": driver_stops,
            "stats": calculate_pitstop_stats(driver_stops)
        },
        "teammate": None if teammate is None else {
            "id": int(teammate["driverId"]),
            "name": teammate["driver"],
            "stops": teammate_stops,
            "stats": calculate_pitstop_stats(teammate_stops)
        },
        "team_analysis": {
            "stops": team_stops,
            "stats": calculate_pitstop_stats(team_stops)
        }
    }

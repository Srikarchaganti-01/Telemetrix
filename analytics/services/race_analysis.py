import pandas as pd


def time_to_seconds(value):
    """Convert MM:SS.mmm into seconds."""
    if pd.isna(value):
        return None

    try:
        minutes, seconds = str(value).split(":")
        return int(minutes) * 60 + float(seconds)
    except (ValueError, AttributeError):
        return None


def add_driver_info(df, data):
    """Attach readable driver and constructor names."""

    drivers = data["drivers"][["driverId", "forename", "surname"]]
    constructors = data["constructors"][["constructorId", "name"]]

    df = df.merge(drivers, on="driverId", how="left")
    df = df.merge(constructors, on="constructorId", how="left")

    df["driver"] = df["forename"] + " " + df["surname"]
    df = df.rename(columns={"name": "constructor"})

    return df


def get_race_data(data, race_name):
    """Extract all available data for one Grand Prix."""

    races = data["races"]

    race = races[
        races["name"].str.strip().str.lower() == race_name.strip().lower()
    ]

    if race.empty:
        raise ValueError(f"Race not found: {race_name}")

    race = race.iloc[0]
    race_id = race["raceId"]

    return {
        "overview": race,
        "results": data["results"][data["results"]["raceId"] == race_id].copy(),
        "laps": data["lap_times"][data["lap_times"]["raceId"] == race_id].copy(),
        "pit_stops": data["pit_stops"][data["pit_stops"]["raceId"] == race_id].copy(),
        "qualifying": data["qualifying"][data["qualifying"]["raceId"] == race_id].copy(),
        "sprint_results": data["sprint_results"][
            data["sprint_results"]["raceId"] == race_id
        ].copy()
    }


def build_race_explorer(data, race_name):
    """Prepare all information required by Race Explorer."""

    race_data = get_race_data(data, race_name)

    race = race_data["overview"]
    results = race_data["results"]
    qualifying = race_data["qualifying"]
    pit_stops = race_data["pit_stops"]

    # --------------------------------------------------
    # 1. RACE OVERVIEW
    # --------------------------------------------------

    circuit = data["circuits"][
        data["circuits"]["circuitId"] == race["circuitId"]
    ].iloc[0]

    overview = {
        "grand_prix": race["name"],
        "circuit": circuit["name"],
        "country": circuit["country"],
        "location": circuit["location"],
        "round": int(race["round"]),
        "race_date": race["date"],
        "fp1_date": race["fp1_date"],
        "fp2_date": race["fp2_date"],
        "fp3_date": race["fp3_date"],
        "qualifying_date": race["quali_date"],
        "total_laps": int(results["laps"].max()),
        "total_pit_stops": len(pit_stops)
    }

    # --------------------------------------------------
    # 2. RACE RESULTS
    # --------------------------------------------------

    results = add_driver_info(results, data)

    status = data["status"][["statusId", "status"]]
    results = results.merge(status, on="statusId", how="left")

    results["position_change"] = results["grid"] - results["positionOrder"]

    race_results = results[
        [
            "positionOrder",
            "driver",
            "constructor",
            "grid",
            "position_change",
            "points",
            "laps",
            "fastestLap",
            "fastestLapTime",
            "status"
        ]
    ].rename(columns={
        "positionOrder": "finish_position",
        "fastestLap": "fastest_lap_number",
        "fastestLapTime": "fastest_lap_time"
    })

    race_results = race_results.sort_values("finish_position")

    # --------------------------------------------------
    # 3. QUALIFYING ANALYSIS
    # --------------------------------------------------

    qualifying = add_driver_info(qualifying, data)

    qualifying_stages = {}

    for stage in ["q1", "q2", "q3"]:

        stage_df = qualifying[
            ["driver", "constructor", "position", stage]
        ].copy()

        stage_df["time_seconds"] = stage_df[stage].apply(time_to_seconds)

        valid_times = stage_df["time_seconds"].dropna()

        if not valid_times.empty:
            fastest_time = valid_times.min()
            stage_df["gap_seconds"] = (
                stage_df["time_seconds"] - fastest_time
            ).round(3)
        else:
            stage_df["gap_seconds"] = None

        stage_df = stage_df.sort_values(
            "time_seconds", na_position="last"
        )

        stage_df = stage_df.rename(columns={
            "position": "position",
            stage: "lap_time"
        })

        qualifying_stages[stage.upper()] = stage_df[
            ["position", "driver", "constructor", "lap_time", "gap_seconds"]
        ]

    # --------------------------------------------------
    # 4. STARTING VS FINISHING
    # --------------------------------------------------

    grid_finish = results[
        (results["grid"] > 0) &
        (results["positionOrder"] > 0)
    ][
        ["driver", "constructor", "grid", "positionOrder", "position_change"]
    ].copy()

    grid_finish = grid_finish.rename(columns={
        "grid": "starting_position",
        "positionOrder": "finishing_position"
    })

    grid_finish = grid_finish.sort_values("starting_position")

    # --------------------------------------------------
    # 5. RACE HIGHLIGHTS
    # --------------------------------------------------

    winner = race_results.iloc[0]

    # Fastest recorded race lap
    results["lap_time_seconds"] = results["fastestLapTime"].apply(
        time_to_seconds
    )

    valid_fastest_laps = results.dropna(subset=["lap_time_seconds"])

    fastest_lap = None

    if not valid_fastest_laps.empty:
        fastest_row = valid_fastest_laps.loc[
            valid_fastest_laps["lap_time_seconds"].idxmin()
        ]

        fastest_lap = {
            "driver": fastest_row["driver"],
            "constructor": fastest_row["constructor"],
            "lap": fastest_row["fastestLap"],
            "time": fastest_row["fastestLapTime"]
        }

    biggest_gainer = None
    biggest_loser = None

    if not grid_finish.empty:
        gainer = grid_finish.loc[grid_finish["position_change"].idxmax()]
        loser = grid_finish.loc[grid_finish["position_change"].idxmin()]

        biggest_gainer = {
            "driver": gainer["driver"],
            "positions_gained": int(gainer["position_change"])
        }

        biggest_loser = {
            "driver": loser["driver"],
            "positions_lost": int(abs(loser["position_change"]))
        }

    highlights = {
        "winner": winner["driver"],
        "fastest_lap": fastest_lap,
        "biggest_gainer": biggest_gainer,
        "biggest_loser": biggest_loser
    }

    return {
        "overview": overview,
        "results": race_results,
        "qualifying": qualifying_stages,
        "grid_vs_finish": grid_finish,
        "highlights": highlights
    }
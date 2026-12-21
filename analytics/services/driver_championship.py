
def get_championship_standings(data):
    """Return the latest driver championship standings."""

    standings = data["driver_standings"].copy()
    races = data["races"]
    drivers = data["drivers"]
    constructors = data["constructors"]

    if standings.empty:
        return standings

    # Find the latest race in the season.
    latest_race_id = races.loc[
        races["round"].idxmax(), "raceId"
    ]

    latest = standings[
        standings["raceId"] == latest_race_id
    ].copy()

    # Add driver information.
    latest = latest.merge(
        drivers[["driverId", "forename", "surname", "code"]],
        on="driverId",
        how="left"
    )

    # Add constructor information.
    driver_teams = data["results"][
        ["driverId", "constructorId"]
    ].drop_duplicates("driverId")

    latest = latest.merge(
        driver_teams,
        on="driverId",
        how="left"
    )

    latest = latest.merge(
        constructors[["constructorId", "name"]],
        on="constructorId",
        how="left"
    )

    latest["driver"] = (
        latest["forename"] + " " + latest["surname"]
    )

    latest = latest.rename(
        columns={
            "position": "position",
            "name": "constructor",
            "points": "points",
            "wins": "wins"
        }
    )

    latest = latest.sort_values("position")

    return latest[
        ["position", "driver", "code", "constructor", "points", "wins"]
    ].reset_index(drop=True)

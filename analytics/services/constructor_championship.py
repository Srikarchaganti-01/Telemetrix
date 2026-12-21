
def get_constructor_standings(data):
    """Return the latest constructor championship standings."""

    standings = data["constructor_standings"].copy()
    races = data["races"]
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

    # Add constructor names.
    latest = latest.merge(
        constructors[["constructorId", "name"]],
        on="constructorId",
        how="left"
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
        ["position", "constructor", "points", "wins"]
    ].reset_index(drop=True)

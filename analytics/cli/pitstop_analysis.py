
from services.pitstop_analysis import build_pitstop_analysis, get_pitstop_drivers


def display_stops(df, title, include_driver=False):
    print("\n" + "=" * 65)
    print(title)
    print("=" * 65)

    if df.empty:
        print("No pit-stop records available.")
        return

    display = df.copy()

    display["duration_seconds"] = (
        display["duration_seconds"].round(3)
    )

    print(display.to_string(index=False))


def display_stats(stats, title):
    print("\n" + title)
    print("-" * 45)

    print(f"Total stops          : {stats['total_stops']}")

    if stats["mean"] is None:
        print("Mean                 : N/A")
        print("Standard deviation   : N/A")
        return

    print(f"Mean                 : {stats['mean']} sec")
    print(
        f"Standard deviation   : "
        f"{stats['standard_deviation']} sec"
    )


def display_pitstop_analysis(analysis):

    print("\n" + "=" * 65)
    print("PIT STOP ANALYSIS")
    print("=" * 65)

    print(f"Grand Prix : {analysis['race']['name']}")
    print(f"Team       : {analysis['team']['name']}")

    # 1. Selected driver
    selected = analysis["selected_driver"]

    display_stops(
        selected["stops"],
        f"INDIVIDUAL STOPS - {selected['name']}"
    )

    display_stats(
        selected["stats"],
        "INDIVIDUAL DRIVER STATISTICS"
    )

    # 2. Teammate
    teammate = analysis["teammate"]

    if teammate is not None:
        display_stops(
            teammate["stops"],
            f"TEAMMATE STOPS - {teammate['name']}"
        )

        display_stats(
            teammate["stats"],
            "TEAMMATE STATISTICS"
        )
    else:
        print("\nNo teammate found for this race.")

    # 3. Combined team statistics
    team = analysis["team_analysis"]

    display_stops(
        team["stops"],
        f"ALL TEAM STOPS - {analysis['team']['name']}"
    )

    display_stats(
        team["stats"],
        "OVERALL TEAM STATISTICS"
    )


def pitstop_analysis(data):

    races = data["races"].sort_values("round")

    while True:

        print("\n" + "=" * 65)
        print("PIT STOP ANALYSIS")
        print("=" * 65)

        print("\nSELECT A GRAND PRIX\n")

        for _, race in races.iterrows():
            print(
                f"{int(race['round']):2}. {race['name']}"
            )

        print("\n0. Back")

        choice = input("\nSelect Grand Prix: ").strip()

        if choice == "0":
            return

        if not choice.isdigit():
            print("\nInvalid selection!")
            continue

        selected_race = races[
            races["round"] == int(choice)
        ]

        if selected_race.empty:
            print("\nInvalid race number!")
            continue

        selected_race = selected_race.iloc[0]
        race_id = int(selected_race["raceId"])

        drivers = get_pitstop_drivers(data, race_id)

        print("\n" + "=" * 65)
        print(f"DRIVERS - {selected_race['name']}")
        print("=" * 65)

        for index, (_, driver) in enumerate(
            drivers.iterrows(), start=1
        ):
            print(
                f"{index:2}. {driver['driver']:25} "
                f"({driver['code']}) - {driver['constructor']}"
            )

        print("\n0. Back")

        driver_choice = input("\nSelect Driver: ").strip()

        if driver_choice == "0":
            continue

        if not driver_choice.isdigit():
            print("\nInvalid selection!")
            continue

        driver_index = int(driver_choice) - 1

        if driver_index < 0 or driver_index >= len(drivers):
            print("\nInvalid driver number!")
            continue

        driver_id = int(
            drivers.iloc[driver_index]["driverId"]
        )

        try:
            analysis = build_pitstop_analysis(
                data,
                race_id,
                driver_id
            )

            display_pitstop_analysis(analysis)

        except ValueError as error:
            print(f"\nAnalysis error: {error}")

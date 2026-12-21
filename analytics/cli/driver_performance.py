
from services.driver_performance import build_driver_performance, get_available_drivers


def display_table(df, title):
    print("\n" + "=" * 85)
    print(title)
    print("=" * 85)

    if df.empty:
        print("No records available.")
        return

    print(df.to_string(index=False))


def display_statistics(stats, title):
    print("\n" + title)
    print("-" * 55)

    for key, value in stats.items():
        label = key.replace("_", " ").title()

        if value is None:
            value = "N/A"

        print(f"{label:30}: {value}")


def display_overview(analysis):
    profile = analysis["profile"]
    championship = analysis["championship"]["position"]
    points = analysis["championship"]["points"]

    race_stats = analysis["race"]["statistics"]
    quali_stats = analysis["qualifying"]["statistics"]

    lap_stats = analysis["laps"]["statistics"]
    pit_stats = analysis["pit_stops"]["statistics"]
    sprint_stats = analysis["sprint"]["statistics"]

    print("\n" + "=" * 75)
    print("DRIVER PERFORMANCE OVERVIEW")
    print("=" * 75)

    print(f"Driver             : {profile['name']}")
    print(f"Driver Code        : {profile['code']}")
    print(f"Number             : {profile['number']}")
    print(f"Nationality        : {profile['nationality']}")
    print(f"Constructor(s)     : {', '.join(profile['constructors'])}")
    print(f"Season             : {profile['season']}")

    print("\nCHAMPIONSHIP")
    print("-" * 55)
    print(f"Position           : {championship if championship is not None else 'N/A'}")
    print(f"Points             : {points}")
    print(f"Wins               : {race_stats['wins']}")
    print(f"Podiums            : {race_stats['podiums']}")

    print("\nSEASON SUMMARY")
    print("-" * 55)
    print(f"Race entries       : {race_stats['race_entries']}")
    print(f"Qualifying events  : {quali_stats['events']}")
    print(f"Average finish     : {race_stats['average_finish']}")
    print(f"Pole positions     : {quali_stats['pole_positions']}")
    print(f"Recorded laps      : {lap_stats.get('recorded_laps', 0)}")
    print(f"Pit stops          : {pit_stats.get('total_stops', 0)}")
    print(f"Sprint events      : {sprint_stats['events']}")


def display_championship(analysis):
    championship = analysis["championship"]

    print("\n" + "=" * 75)
    print("CHAMPIONSHIP PERFORMANCE")
    print("=" * 75)

    print(f"Championship Position : {championship['position']}")
    print(f"Total Points          : {championship['points']}")
    print(f"Race Wins             : {championship['wins']}")

    display_table(
        championship["progression"],
        "CHAMPIONSHIP PROGRESSION"
    )


def display_race(analysis):
    race = analysis["race"]

    display_statistics(
        race["statistics"],
        "RACE PERFORMANCE STATISTICS"
    )

    display_table(
        race["results"],
        "RACE-BY-RACE RESULTS"
    )


def display_qualifying(analysis):
    qualifying = analysis["qualifying"]

    display_statistics(
        qualifying["statistics"],
        "QUALIFYING STATISTICS"
    )

    display_table(
        qualifying["results"],
        "QUALIFYING RESULTS"
    )


def display_laps(analysis):
    laps = analysis["laps"]

    display_statistics(
        laps["statistics"],
        "LAP PERFORMANCE STATISTICS"
    )

    display_table(
        laps["fastest_laps"],
        "FASTEST RECORDED LAP IN EACH GRAND PRIX"
    )


def display_pit_stops(analysis):
    pit_stops = analysis["pit_stops"]

    display_statistics(
        pit_stops["statistics"],
        "PIT STOP STATISTICS"
    )

    display_table(
        pit_stops["results"],
        "PIT STOP RECORDS"
    )


def display_sprint(analysis):
    sprint = analysis["sprint"]

    display_statistics(
        sprint["statistics"],
        "SPRINT PERFORMANCE STATISTICS"
    )

    display_table(
        sprint["results"],
        "SPRINT RESULTS"
    )


def driver_performance(data):

    drivers = get_available_drivers(data)

    while True:

        print("\n" + "=" * 75)
        print("DRIVER PERFORMANCE CENTER")
        print("=" * 75)

        print("\nSELECT DRIVER\n")

        for index, (_, driver) in enumerate(
            drivers.iterrows(), start=1
        ):
            print(
                f"{index:2}. {driver['driver']:25} "
                f"({driver['code']}) - {driver['constructor']}"
            )

        print("\n0. Back")

        choice = input("\nSelect Driver: ").strip()

        if choice == "0":
            return

        if not choice.isdigit():
            print("\nInvalid selection!")
            continue

        driver_index = int(choice) - 1

        if driver_index < 0 or driver_index >= len(drivers):
            print("\nInvalid driver number!")
            continue

        driver_id = int(drivers.iloc[driver_index]["driverId"])

        try:
            analysis = build_driver_performance(data, driver_id)
        except ValueError as error:
            print(f"\nAnalysis error: {error}")
            continue

        while True:

            profile = analysis["profile"]

            print("\n" + "=" * 75)
            print(f"DRIVER: {profile['name'].upper()}")
            print(
                f"{', '.join(profile['constructors'])} | "
                f"{profile['season']} SEASON"
            )
            print("=" * 75)

            print("\n1. Driver Overview")
            print("2. Championship Performance")
            print("3. Race Performance")
            print("4. Qualifying Performance")
            print("5. Lap Performance")
            print("6. Pit Stop Performance")
            print("7. Sprint Performance")

            print("\n0. Back to Driver Selection")

            option = input("\nEnter choice: ").strip()

            if option == "1":
                display_overview(analysis)

            elif option == "2":
                display_championship(analysis)

            elif option == "3":
                display_race(analysis)

            elif option == "4":
                display_qualifying(analysis)

            elif option == "5":
                display_laps(analysis)

            elif option == "6":
                display_pit_stops(analysis)

            elif option == "7":
                display_sprint(analysis)

            elif option == "0":
                break

            else:
                print("\nInvalid choice!")

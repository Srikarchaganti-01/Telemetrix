
# import pandas as pd
from services.lap_analysis import build_lap_analysis, get_race_drivers


def display_lap_progression(df):
    print("\n" + "=" * 65)
    print("LAP TIME PROGRESSION")
    print("=" * 65)
    display = df.copy()
    display["lap_time_seconds"] = (display["lap_time_seconds"].round(3))
    print(display.to_string(index=False))

def display_position_progression(df):
    print("\n" + "=" * 65)
    print("POSITION PROGRESSION")
    print("=" * 65)
    print(df.to_string(index=False))

def display_consistency(stats):
    print("\n" + "=" * 65)
    print("DRIVER CONSISTENCY ANALYSIS")
    print("=" * 65)
    print(f"Driver                 : {stats['driver']}")
    print(f"Recorded laps          : {stats['total_recorded_laps']}")
    print(f"Valid lap times        : {stats['valid_lap_times']}")
    print(f"Average lap time       : {stats['average_lap_time']} sec")
    print(f"Median lap time        : {stats['median_lap_time']} sec")
    print(f"Standard deviation     : {stats['standard_deviation']} sec")
    print(f"Lap time range         : {stats['lap_time_range']} sec")
    fastest = stats["fastest_lap"]
    slowest = stats["slowest_lap"]
    print(
        f"\nFastest lap            : "
        f"Lap {fastest['lap']} - {fastest['time']}"
    )
    print(
        f"Slowest lap            : "
        f"Lap {slowest['lap']} - {slowest['time']}"
    )

def display_grid_comparison(df):
    print("\n" + "=" * 65)
    print("FULL GRID POSITION COMPARISON")
    print("=" * 65)
    print("Selected driver is marked with '*'.\n")
    comparison = df.pivot(
        index="lap",
        columns="driver",
        values="position"
    )
    selected_driver = df.loc[
        df["is_selected"], "driver"
    ].iloc[0]
    comparison = comparison.rename(
        columns={
            selected_driver: f"* {selected_driver}"
        }
    )
    print(comparison.to_string())

def lap_analysis(data):
    races = data["races"].sort_values("round")
    while True:
        print("\n" + "=" * 65)
        print("LAP-BY-LAP ANALYSIS")
        print("=" * 65)
        print("\nSELECT A GRAND PRIX\n")
        for _, race in races.iterrows():print(f"{int(race['round']):2}. {race['name']}")
        print("\n0. Back")
        choice = input("\nSelect Grand Prix: ").strip()
        if choice == "0":return
        if not choice.isdigit():
            print("\nInvalid selection!")
            continue
        round_number = int(choice)
        selected_race = races[
            races["round"] == round_number
        ]
        if selected_race.empty:
            print("\nInvalid race number!")
            continue
        selected_race = selected_race.iloc[0]
        race_id = int(selected_race["raceId"])

        # ----------------------------------------------
        # DRIVER SELECTION
        # ----------------------------------------------

        drivers = get_race_drivers(data, race_id)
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
        driver_choice = input(
            "\nSelect Driver: "
        ).strip()
        if driver_choice == "0":continue
        if not driver_choice.isdigit():
            print("\nInvalid selection!")
            continue
        driver_index = int(driver_choice) - 1
        if driver_index < 0 or driver_index >= len(drivers):
            print("\nInvalid driver number!")
            continue
        selected_driver = drivers.iloc[driver_index]
        driver_id = int(selected_driver["driverId"])

        # ----------------------------------------------
        # BUILD ANALYSIS
        # ----------------------------------------------

        try:
            analysis = build_lap_analysis(
                data,
                race_id,
                driver_id
            )
        except ValueError as error:
            print(f"\nAnalysis error: {error}")
            continue
        # ----------------------------------------------
        # ANALYSIS MENU
        # ----------------------------------------------

        while True:
            print("\n" + "=" * 65)
            print(f"LAP ANALYSIS: {analysis['driver']['name']}")
            print(
                f"{analysis['race']['grand_prix']} "
                f"| {analysis['driver']['constructor']}"
            )
            print("=" * 65)
            print("\n1. Lap Time Progression")
            print("2. Position Progression")
            print("3. Consistency Analysis")
            print("4. Full Grid Position Comparison")
            print("\n0. Back to GP Selection")
            option = input("\nEnter choice: ").strip()
            if option == "1":display_lap_progression(analysis["lap_progression"])
            elif option == "2":display_position_progression(analysis["position_progression"])
            elif option == "3":display_consistency(analysis["consistency"])
            elif option == "4":display_grid_comparison(analysis["grid_positions"])
            elif option == "0":break
            else:print("\nInvalid choice!")

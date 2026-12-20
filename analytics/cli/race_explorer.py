from services.race_analysis import build_race_explorer

from cli.display import (
    display_grid_finish,
    display_highlights,
    display_overview,
    display_qualifying,
    display_results,
)


def race_explorer(data):

    races = data["races"].sort_values("round").reset_index(drop=True)

    while True:
        print("\n" + "=" * 55)
        print("RACE EXPLORER")
        print("=" * 55)

        for _, race in races.iterrows(): print(f"{int(race['round'])}. {race['name']}")
        print("\n0. Back to Main Menu")
        choice = input("\nSelect a Grand Prix: ")
        if choice == "0":break
        if not choice.isdigit() or not 1 <= int(choice) <= len(races):
            print("\nInvalid choice!")
            continue

        selected_race = races.iloc[int(choice) - 1]

        try:
            race = build_race_explorer(data, selected_race["name"])
        except (ValueError, KeyError) as error:
            print(f"\nUnable to load race: {error}")
            continue

        while True:

            print("\n" + "=" * 55)
            print(f"RACE EXPLORER: {selected_race['name'].upper()}")
            print("=" * 55)
            print("1. Race Overview")
            print("2. Race Results")
            print("3. Qualifying Analysis (Q1 / Q2 / Q3)")
            print("4. Starting vs Finishing")
            print("5. Race Highlights")
            print("\n0. Back to Race Selection")
            option = input("\nEnter your choice: ")
            if option == "0":break
            elif option == "1":display_overview(race["overview"])
            elif option == "2":display_results(race["results"])
            elif option == "3":display_qualifying(race["qualifying"])
            elif option == "4":display_grid_finish(race["grid_vs_finish"])
            elif option == "5":display_highlights(race["highlights"])
            else:print("\nInvalid choice!")

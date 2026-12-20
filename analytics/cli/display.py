def display_overview(overview):
    print("\n" + "=" * 55)
    print("RACE OVERVIEW")
    print("=" * 55)
    for key, value in overview.items(): print(f"{key.replace('_', ' ').title():25}: {value}")

def display_results(results):
    print("\n" + "=" * 55)
    print("RACE RESULTS")
    print("=" * 55)
    print(results.to_string(index=False))

def display_qualifying(qualifying):

    while True:
        print("\n" + "=" * 55)
        print("QUALIFYING ANALYSIS")
        print("=" * 55)
        print("1. Q1")
        print("2. Q2")
        print("3. Q3")
        print("\n0. Back")
        choice = input("\nSelect qualifying session: ")
        stages = {"1": "Q1", "2": "Q2", "3": "Q3"}
        if choice == "0":break
        if choice not in stages:
            print("Invalid choice!")
            continue

        stage = stages[choice]
        print("\n" + "=" * 55)
        print(f"{stage} RESULTS")
        print("=" * 55)
        print(qualifying[stage].to_string(index=False))

def display_grid_finish(grid_finish):
    print("\n" + "=" * 55)
    print("STARTING VS FINISHING")
    print("=" * 55)
    print(grid_finish.to_string(index=False))

def display_highlights(highlights):
    print("\n" + "=" * 55)
    print("RACE HIGHLIGHTS")
    print("=" * 55)
    print(f"\nRace Winner: {highlights['winner']}")
    fastest = highlights["fastest_lap"]
    if fastest:
        print(
            f"Fastest Lap: {fastest['driver']} "
            f"({fastest['time']})"
        )
    gainer = highlights["biggest_gainer"]
    if gainer:
        print(
            f"Biggest Gainer: {gainer['driver']} "
            f"(+{gainer['positions_gained']} positions)"
        )
    loser = highlights["biggest_loser"]
    if loser:
        print(
            f"Biggest Loser: {loser['driver']} "
            f"(-{loser['positions_lost']} positions)"
        )
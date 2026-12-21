
from services.driver_championship import get_championship_standings


def driver_championship(data):

    print("\n" + "=" * 75)
    print("2026 DRIVER CHAMPIONSHIP STANDINGS")
    print("=" * 75)

    standings = get_championship_standings(data)

    if standings.empty:
        print("\nNo championship standings available.")
        return

    print(
        standings.to_string(
            index=False,
            formatters={
                "points": lambda value: f"{value:.1f}"
            }
        )
    )

    input("\nPress Enter to return...")

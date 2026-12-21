from cli.constructor_championship import constructor_championship
from cli.driver_championship import driver_championship
from cli.driver_performance import driver_performance
from cli.lap_analysis import lap_analysis
from cli.pitstop_analysis import pitstop_analysis
from cli.race_explorer import race_explorer
from utils.data_loader import load_data


def showmainmenu():
    print("\n" + "=" * 55)
    print("                  RACE TRACE")
    print("              2026 F1 ANALYTICS")
    print("=" * 55)
    print("\n1. Race Explorer")
    print("2. Lap-by-Lap Analysis")
    print("3. Pitstop Analysis")
    print("4. Driver Championship Analysis")
    print("5. Constructor Championship Analysis")
    print("6. Driver Performance Center")
    print("\n0. Exit")

def main():
    data = load_data()
    while True:
        showmainmenu()
        choice = input("\nEnter your choice: ")
        if choice == "1":race_explorer(data)
        elif choice == "2":lap_analysis(data)
        elif choice == "3":pitstop_analysis(data)
        elif choice == "4":driver_championship(data)
        elif choice == "5":constructor_championship(data)
        elif choice == "6":driver_performance(data)
        elif choice == "0":
            print("\nExiting Race Trace.")
            break
        else:print("\nInvalid choice!")
if __name__ == "__main__":
    main()

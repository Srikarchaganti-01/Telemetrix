
from pathlib import Path
import pandas as pd

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"

FILES = {
    "races": "races_2026.csv",
    "drivers": "drivers_2026.csv",
    "constructors": "constructors_2026.csv",
    "circuits": "circuits_2026.csv",
    "results": "results_2026.csv",
    "lap_times": "lap_times_2026.csv",
    "pit_stops": "pit_stops_2026.csv",
    "qualifying": "qualifying_2026.csv",
    "sprint_results": "sprint_results_2026.csv",
    "driver_standings": "driver_standings_2026.csv",
    "constructor_standings": "constructor_standings_2026.csv",
    "status": "status_2026.csv"
}


def load_data():
    data = {}

    for name, filename in FILES.items():
        path = DATA_DIR / filename

        if not path.exists():
            raise FileNotFoundError(f"Missing file: {path}")

        data[name] = pd.read_csv(path)

    return data

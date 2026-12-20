from services.lap_analysis import build_lap_analysis
from utils.data_loader import load_data

data = load_data()

race_id = 1169
driver_id = 1  # Replace with an actual driverId from this GP.

analysis = build_lap_analysis(data, race_id, driver_id)

print("\nCONSISTENCY")
print(analysis["consistency"])

print("\nLAP PROGRESSION")
print(analysis["lap_progression"].head())

print("\nPOSITION PROGRESSION")
print(analysis["position_progression"].head())

print("\nFULL GRID")
print(analysis["grid_positions"].head(20))
from utils.data_loader import load_data
from services.race_analysis import build_race_explorer

data = load_data()

race = build_race_explorer(data, "Australian Grand Prix")


# 1. RACE OVERVIEW
print("\n" + "=" * 55)
print("RACE OVERVIEW")
print("=" * 55)

for key, value in race["overview"].items():
    print(f"{key.replace('_', ' ').title():25}: {value}")


# 2. RACE RESULTS
print("\n" + "=" * 55)
print("RACE RESULTS")
print("=" * 55)

print(race["results"].to_string(index=False))


# 3. QUALIFYING ANALYSIS
for stage, df in race["qualifying"].items():

    print("\n" + "=" * 55)
    print(f"{stage} ANALYSIS")
    print("=" * 55)

    print(df.to_string(index=False))


# 4. STARTING VS FINISHING
print("\n" + "=" * 55)
print("STARTING VS FINISHING")
print("=" * 55)

print(race["grid_vs_finish"].to_string(index=False))


# 5. RACE HIGHLIGHTS
print("\n" + "=" * 55)
print("RACE HIGHLIGHTS")
print("=" * 55)

for key, value in race["highlights"].items():
    print(f"{key.replace('_', ' ').title()}: {value}")
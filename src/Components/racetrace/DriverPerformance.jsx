import React, { useEffect, useMemo, useState } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

import {
  getDrivers,
  getDriverPerformance,
} from "../../services/raceTraceService";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
);

const RED = "#E10600";
const BLUE = "#38BDF8";
const GREEN = "#22C55E";
const MUTED = "#9CA3AF";

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    mode: "index",
    intersect: false,
  },
  plugins: {
    legend: {
      labels: {
        color: "#D1D5DB",
        usePointStyle: true,
        boxWidth: 8,
        padding: 20,
      },
    },
    tooltip: {
      backgroundColor: "#111827",
      titleColor: "#FFFFFF",
      bodyColor: "#D1D5DB",
      borderColor: "#374151",
      borderWidth: 1,
      padding: 12,
    },
  },
  scales: {
    x: {
      grid: { color: "rgba(255,255,255,0.04)" },
      ticks: { color: MUTED },
      border: { display: false },
    },
    y: {
      grid: { color: "rgba(255,255,255,0.06)" },
      ticks: { color: MUTED },
      border: { display: false },
    },
  },
};

const positionOptions = {
  ...chartOptions,
  scales: {
    ...chartOptions.scales,
    y: {
      ...chartOptions.scales.y,
      reverse: true,
      min: 1,
      ticks: {
        color: MUTED,
        stepSize: 1,
        precision: 0,
        callback: (value) => `P${value}`,
      },
    },
  },
};

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="mb-6">
      <p className="text-[#E10600] text-xs font-bold uppercase tracking-[0.2em] mb-2">
        {eyebrow}
      </p>
      <h2 className="text-xl md:text-2xl font-bold text-gray-400">{title}</h2>
      {description && (
        <p className="text-sm text-gray-400 mt-2">{description}</p>
      )}
    </div>
  );
}

function Metric({ label, value, suffix, detail }) {
  return (
    <div className=" border border-gray-800 rounded-xl p-5">
      <p className="text-xs text-gray-400 uppercase tracking-wider">{label}</p>
      <div className="flex items-baseline gap-1 mt-3">
        <span className="text-2xl md:text-3xl font-bold text-gray-400 tabular-nums">
          {value ?? "—"}
        </span>
        {suffix && <span className="text-sm text-gray-400">{suffix}</span>}
      </div>
      {detail && <p className="text-xs text-gray-500 mt-2">{detail}</p>}
    </div>
  );
}

function ChartPanel({ title, subtitle, children, height = "h-[320px]" }) {
  return (
    <div className=" border border-gray-800 rounded-xl p-5">
      <div className="mb-5">
        <h3 className="text-base font-semibold text-gray-400">{title}</h3>
        {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
      </div>
      <div className={height}>{children}</div>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex items-center justify-center h-40 text-sm text-gray-500">
      {message}
    </div>
  );
}

function formatLapTime(seconds) {
  if (seconds == null || !Number.isFinite(Number(seconds))) return "—";

  const value = Number(seconds);
  const minutes = Math.floor(value / 60);
  const remaining = (value % 60).toFixed(3).padStart(6, "0");

  return `${minutes}:${remaining}`;
}

function DriverPerformance() {
  const [drivers, setDrivers] = useState([]);
  const [selectedDriver, setSelectedDriver] = useState("");
  const [performance, setPerformance] = useState(null);

  const [loadingDrivers, setLoadingDrivers] = useState(true);
  const [loadingPerformance, setLoadingPerformance] = useState(false);
  const [error, setError] = useState("");

  // Load the available drivers.
  useEffect(() => {
    let active = true;

    const loadDrivers = async () => {
      try {
        const data = await getDrivers();

        if (!active) return;

        setDrivers(data);

        if (data.length > 0) {
          setSelectedDriver(String(data[0].driverId));
        }
      } catch (err) {
        if (active) setError("Unable to load drivers.");
      } finally {
        if (active) setLoadingDrivers(false);
      }
    };

    loadDrivers();

    return () => {
      active = false;
    };
  }, []);

  // Load the selected driver's complete performance data.
  useEffect(() => {
    if (!selectedDriver) return;

    let active = true;

    const loadPerformance = async () => {
      setLoadingPerformance(true);
      setError("");
      setPerformance(null);

      try {
        const data = await getDriverPerformance(selectedDriver);

        if (active) setPerformance(data);
      } catch (err) {
        if (active) setError("Unable to load this driver's performance.");
      } finally {
        if (active) setLoadingPerformance(false);
      }
    };

    loadPerformance();

    return () => {
      active = false;
    };
  }, [selectedDriver]);

  const raceResults = performance?.race?.results ?? [];
  const qualifyingResults = performance?.qualifying?.results ?? [];
  const championshipProgression = performance?.championship?.progression ?? [];
  const lapStats = performance?.laps?.statistics ?? {};
  const fastestLaps = performance?.laps?.fastest_laps ?? [];
  const sprintStats = performance?.sprint?.statistics ?? {};
  const sprintResults = performance?.sprint?.results ?? [];

  const profile = performance?.profile;
  const championship = performance?.championship;

  // Derived race statistics.
  const raceStats = useMemo(() => {
    if (!raceResults.length) return {};

    const finishes = raceResults
      .map((race) => Number(race.finish_position))
      .filter((position) => Number.isFinite(position) && position > 0);

    const podiums = finishes.filter((position) => position <= 3).length;

    const averageFinish = finishes.length
      ? finishes.reduce((sum, position) => sum + position, 0) / finishes.length
      : null;

    return {
      starts: raceResults.length,
      podiums,
      averageFinish,
    };
  }, [raceResults]);

  // Championship position throughout the season.
  const championshipChart = useMemo(
    () => ({
      labels: championshipProgression.map((item) => `R${item.round}`),
      datasets: [
        {
          label: "Championship position",
          data: championshipProgression.map(
            (item) => item.championship_position,
          ),
          borderColor: RED,
          backgroundColor: "rgba(225,6,0,0.12)",
          pointBackgroundColor: RED,
          pointRadius: 3,
          pointHoverRadius: 6,
          borderWidth: 2,
          tension: 0.3,
          fill: true,
        },
      ],
    }),
    [championshipProgression],
  );

  // Starting grid vs finishing position.
  const raceChart = useMemo(
    () => ({
      labels: raceResults.map((item) => `R${item.round}`),
      datasets: [
        {
          label: "Starting position",
          data: raceResults.map((item) => item.starting_grid),
          borderColor: BLUE,
          backgroundColor: BLUE,
          pointRadius: 3,
          borderWidth: 2,
          tension: 0.25,
        },
        {
          label: "Finishing position",
          data: raceResults.map((item) => item.finish_position),
          borderColor: RED,
          backgroundColor: RED,
          pointRadius: 3,
          borderWidth: 2,
          tension: 0.25,
        },
      ],
    }),
    [raceResults],
  );

  // Qualifying position throughout the season.
  const qualifyingChart = useMemo(
    () => ({
      labels: qualifyingResults.map((item) => `R${item.round}`),
      datasets: [
        {
          label: "Qualifying position",
          data: qualifyingResults.map((item) => item.qualifying_position),
          borderColor: BLUE,
          backgroundColor: "rgba(56,189,248,0.12)",
          pointBackgroundColor: BLUE,
          pointRadius: 3,
          borderWidth: 2,
          tension: 0.3,
          fill: true,
        },
      ],
    }),
    [qualifyingResults],
  );

  // Fastest lap recorded at each Grand Prix.
  const fastestLapChart = useMemo(
    () => ({
      labels: fastestLaps.map((item) => `R${item.round}`),
      datasets: [
        {
          label: "Fastest lap",
          data: fastestLaps.map((item) => item.fastest_lap_seconds),
          borderColor: GREEN,
          backgroundColor: "rgba(34,197,94,0.10)",
          pointBackgroundColor: GREEN,
          pointRadius: 3,
          borderWidth: 2,
          tension: 0.3,
          fill: true,
        },
      ],
    }),
    [fastestLaps],
  );

  if (loadingDrivers) {
    return (
      <div className="py-24 text-center text-gray-400">Loading drivers...</div>
    );
  }

  if (!drivers.length) {
    return <EmptyState message="No drivers available." />;
  }

  return (
    <div className="space-y-12">
      {/* Driver selector */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-400 mt-2">
            Driver Performance Center
          </h1>
          <p className="text-sm text-gray-400 mt-2">
            A season-long breakdown of individual performance.
          </p>
        </div>

        <div className="w-full md:w-72">
          <label className="block text-xs text-gray-400 mb-2">
            SELECT DRIVER
          </label>
          <select
            value={selectedDriver}
            onChange={(e) => setSelectedDriver(e.target.value)}
            className="w-full  border border-gray-700 rounded-lg px-4 py-3 text-gray-400 outline-none focus:border-[#E10600]"
          >
            {drivers.map((driver) => (
              <option key={driver.driverId} value={driver.driverId}>
                {driver.driver} · {driver.code}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loadingPerformance && (
        <div className="py-20 text-center text-gray-400">
          Loading driver performance...
        </div>
      )}

      {error && !loadingPerformance && (
        <div className="bg-red-950/30 border border-red-900 rounded-xl p-5 text-red-300">
          {error}
        </div>
      )}

      {!loadingPerformance && !error && performance && (
        <>
          {/* Driver identity */}
          <section className=" border border-gray-800 rounded-2xl p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center gap-6">
              <div className="flex items-center justify-center w-20 h-20 rounded-2xl ">
                <span className="text-7xl font-black ">
                  {profile?.number ?? "—"}
                </span>
              </div>

              <div className="flex-1">
                <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
                  {profile?.nationality ?? "Driver"}
                </p>
                <h2 className="text-2xl md:text-4xl font-bold text-gray-400 mt-1">
                  {profile?.name ?? "Unknown Driver"}
                </h2>
                <p className="text-gray-400 mt-2">
                  {(profile?.constructors ?? []).join(" / ")}
                  {" · "}
                  {profile?.season ?? "2026"} Season
                </p>
              </div>

              <div className="md:text-right">
                <p className="text-xs text-gray-500 uppercase tracking-wider">
                  Driver Code
                </p>
                <p className="text-3xl font-black text-gray-400 mt-1">
                  {profile?.code ?? "—"}
                </p>
              </div>
            </div>
          </section>

          {/* Championship snapshot */}
          <section>
            <SectionHeading
              title="Championship Snapshot"
              description="Where the driver stands at the end of the season."
            />

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Metric
                label="Championship"
                value={
                  championship?.position ? `P${championship.position}` : "—"
                }
                detail="Final position"
              />
              <Metric
                label="Points"
                value={championship?.points ?? "—"}
                detail="Season total"
              />
              <Metric
                label="Race wins"
                value={championship?.wins ?? "—"}
                detail="Grand Prix victories"
              />
              <Metric
                label="Podiums"
                value={raceStats.podiums ?? "—"}
                detail="Top-three finishes"
              />
            </div>
          </section>

          {/* Championship journey */}
          <section>
            <SectionHeading
              title="The Season in Perspective"
              description="How the driver's position evolved across the championship."
            />

            <ChartPanel
              title="Championship Position"
              subtitle="Lower position number means a higher place in the standings."
              height="h-[340px]"
            >
              {championshipProgression.length ? (
                <Line data={championshipChart} options={positionOptions} />
              ) : (
                <EmptyState message="Championship progression unavailable." />
              )}
            </ChartPanel>
          </section>

          {/* Race performance */}
          <section>
            <SectionHeading
              title="Race Day Execution"
              description="Compare where the driver started with where they finished."
            />

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-5">
              <Metric label="Race starts" value={raceStats.starts ?? "—"} />
              <Metric
                label="Average finish"
                value={
                  raceStats.averageFinish != null
                    ? raceStats.averageFinish.toFixed(2)
                    : "—"
                }
                detail="Across classified finishes"
              />
            </div>

            <ChartPanel
              title="Grid vs Finish"
              subtitle="Position changes across every Grand Prix."
              height="h-[360px]"
            >
              {raceResults.length ? (
                <Line data={raceChart} options={positionOptions} />
              ) : (
                <EmptyState message="Race results unavailable." />
              )}
            </ChartPanel>
          </section>

          {/* Qualifying */}
          <section>
            <SectionHeading
              title="Qualifying Form"
              description="Track the driver's starting position earned through qualifying."
            />

            <ChartPanel title="Qualifying Position by Round" height="h-[340px]">
              {qualifyingResults.length ? (
                <Line data={qualifyingChart} options={positionOptions} />
              ) : (
                <EmptyState message="Qualifying results unavailable." />
              )}
            </ChartPanel>
          </section>

          {/* Lap performance */}
          <section>
            <SectionHeading
              title="Lap Performance"
              description="A look at the driver's pace and consistency over the season."
            />

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
              <Metric
                label="Recorded laps"
                value={lapStats.recorded_laps ?? "—"}
              />
              <Metric label="Valid laps" value={lapStats.valid_laps ?? "—"} />
              <Metric
                label="Season best"
                value={formatLapTime(lapStats.fastest_lap_time)}
              />
              <Metric
                label="Best lap number"
                value={lapStats.fastest_lap_number ?? "—"}
              />
            </div>

            <ChartPanel
              title="Fastest Lap at Each Grand Prix"
              subtitle="The driver's quickest recorded lap in each race."
              height="h-[340px]"
            >
              {fastestLaps.length ? (
                <Line
                  data={fastestLapChart}
                  options={{
                    ...chartOptions,
                    scales: {
                      ...chartOptions.scales,
                      y: {
                        ...chartOptions.scales.y,
                        title: {
                          display: true,
                          text: "Lap time (seconds)",
                          color: MUTED,
                        },
                      },
                    },
                  }}
                />
              ) : (
                <EmptyState message="Fastest lap data unavailable." />
              )}
            </ChartPanel>
          </section>

          {/* Sprint performance */}
          <section>
            <SectionHeading
              title="Sprint Performance"
              description="Results and points earned in sprint events."
            />

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
              <Metric label="Sprint events" value={sprintStats.events ?? "—"} />
              <Metric label="Sprint points" value={sprintStats.points ?? "—"} />
              <Metric label="Sprint wins" value={sprintStats.wins ?? "—"} />
              <Metric
                label="Sprint podiums"
                value={sprintStats.podiums ?? "—"}
              />
            </div>

            <div className=" border border-gray-800 rounded-xl overflow-hidden">
              <div className="p-5 border-b border-gray-800">
                <h3 className="font-semibold text-gray-400">Sprint Results</h3>
                <p className="text-xs text-gray-400 mt-1">
                  Performance across sprint weekends.
                </p>
              </div>

              {sprintResults.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs uppercase text-gray-500 bg-[#171722]">
                      <tr>
                        <th className="px-5 py-4">Round</th>
                        <th className="px-5 py-4">Grand Prix</th>
                        <th className="px-5 py-4">Grid</th>
                        <th className="px-5 py-4">Finish</th>
                        <th className="px-5 py-4">Points</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sprintResults.map((result, index) => (
                        <tr
                          key={`${result.round}-${index}`}
                          className="border-t border-gray-800 text-gray-300 hover:bg-gray-400/2"
                        >
                          <td className="px-5 py-4 text-gray-500">
                            {result.round}
                          </td>
                          <td className="px-5 py-4 font-medium text-gray-400">
                            {result.grand_prix}
                          </td>
                          <td className="px-5 py-4">
                            P{result.starting_grid ?? "—"}
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={
                                result.finish_position <= 3
                                  ? "text-green-400 font-semibold"
                                  : "text-gray-300"
                              }
                            >
                              P{result.finish_position ?? "—"}
                            </span>
                          </td>
                          <td className="px-5 py-4 font-semibold text-gray-400">
                            {result.points ?? 0}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <EmptyState message="No sprint results available." />
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default DriverPerformance;

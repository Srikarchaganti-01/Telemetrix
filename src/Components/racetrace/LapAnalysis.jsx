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
  getRaces,
  getRaceLapDrivers,
  getDriverLapAnalysis,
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

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    mode: "index",
    intersect: false,
  },
  plugins: {
    legend: {
      display: false,
    },
    tooltip: {
      backgroundColor: "#10101c",
      titleColor: "#ffffff",
      bodyColor: "#d1d5db",
      borderColor: "#374151",
      borderWidth: 1,
      padding: 12,
    },
  },
  scales: {
    x: {
      grid: {
        color: "rgba(156, 163, 175, 0.08)",
      },
      ticks: {
        color: "#9ca3af",
      },
      title: {
        display: true,
        text: "Lap",
        color: "#9ca3af",
      },
    },
    y: {
      grid: {
        color: "rgba(156, 163, 175, 0.08)",
      },
      ticks: {
        color: "#9ca3af",
      },
    },
  },
};

const positionChartOptions = {
  ...chartOptions,
  scales: {
    ...chartOptions.scales,
    y: {
      reverse: true,
      min: 1,
      grid: {
        color: "rgba(156, 163, 175, 0.08)",
      },
      ticks: {
        color: "#9ca3af",
        stepSize: 1,
        callback: (value) => `P${value}`,
      },
      title: {
        display: true,
        text: "Position",
        color: "#9ca3af",
      },
    },
  },
};

const formatLapTime = (seconds) => {
  if (
    seconds === null ||
    seconds === undefined ||
    !Number.isFinite(Number(seconds))
  ) {
    return "—";
  }

  const value = Number(seconds);
  const minutes = Math.floor(value / 60);
  const remainingSeconds = (value % 60).toFixed(3).padStart(6, "0");

  return `${minutes}:${remainingSeconds}`;
};

const formatSeconds = (seconds) => {
  if (
    seconds === null ||
    seconds === undefined ||
    !Number.isFinite(Number(seconds))
  ) {
    return "—";
  }

  return `${Number(seconds).toFixed(3)}s`;
};

function StatCard({ label, value, subtitle }) {
  return (
    <div className="border border-gray-800 rounded-xl p-5">
      <p className="text-xs font-semibold tracking-widest text-gray-500">
        {label}
      </p>

      <h3 className="text-2xl font-bold text-gray-300 mt-3">{value}</h3>

      {subtitle && <p className="text-xs text-gray-500 mt-2">{subtitle}</p>}
    </div>
  );
}

function SectionHeading({ title, description }) {
  return (
    <div className="mb-5">
      <h2 className="text-xl md:text-2xl font-bold text-gray-400">{title}</h2>

      <p className="text-sm text-gray-500 mt-1">{description}</p>
    </div>
  );
}

function LapAnalysis() {
  const [races, setRaces] = useState([]);
  const [drivers, setDrivers] = useState([]);

  const [selectedRace, setSelectedRace] = useState("");
  const [selectedDriver, setSelectedDriver] = useState("");

  const [analysis, setAnalysis] = useState(null);

  const [racesLoading, setRacesLoading] = useState(true);
  const [driversLoading, setDriversLoading] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);

  const [error, setError] = useState("");

  // Fetch available races
  useEffect(() => {
    let ignore = false;

    const fetchRaces = async () => {
      try {
        setRacesLoading(true);
        setError("");

        const data = await getRaces();

        if (ignore) return;

        setRaces(data);

        if (data.length > 0) {
          setSelectedRace(String(data[0].raceId));
        }
      } catch (err) {
        if (!ignore) {
          console.error("Failed to fetch races:", err);
          setError("Unable to load races.");
        }
      } finally {
        if (!ignore) {
          setRacesLoading(false);
        }
      }
    };

    fetchRaces();

    return () => {
      ignore = true;
    };
  }, []);

  // Fetch drivers whenever the selected race changes
  useEffect(() => {
    if (!selectedRace) return;

    let ignore = false;

    const fetchDrivers = async () => {
      try {
        setDriversLoading(true);
        setAnalysis(null);
        setDrivers([]);
        setSelectedDriver("");
        setError("");

        const data = await getRaceLapDrivers(selectedRace);

        if (ignore) return;

        setDrivers(data);

        if (data.length > 0) {
          setSelectedDriver(String(data[0].driverId));
        }
      } catch (err) {
        if (!ignore) {
          console.error("Failed to fetch race drivers:", err);
          setError("Unable to load drivers for this race.");
        }
      } finally {
        if (!ignore) {
          setDriversLoading(false);
        }
      }
    };

    fetchDrivers();

    return () => {
      ignore = true;
    };
  }, [selectedRace]);

  // Fetch selected driver's complete lap analysis
  useEffect(() => {
    if (!selectedRace || !selectedDriver) return;

    let ignore = false;

    const fetchAnalysis = async () => {
      try {
        setAnalysisLoading(true);
        setAnalysis(null);
        setError("");

        const data = await getDriverLapAnalysis(selectedRace, selectedDriver);

        if (!ignore) {
          setAnalysis(data);
        }
      } catch (err) {
        if (!ignore) {
          console.error("Failed to fetch lap analysis:", err);
          setError("Unable to load lap analysis.");
        }
      } finally {
        if (!ignore) {
          setAnalysisLoading(false);
        }
      }
    };

    fetchAnalysis();

    return () => {
      ignore = true;
    };
  }, [selectedRace, selectedDriver]);

  // Lap time progression chart
  const lapTimeChart = useMemo(() => {
    if (!analysis?.lap_progression) return null;

    return {
      labels: analysis.lap_progression.map((item) => item.lap),
      datasets: [
        {
          label: "Lap Time",
          data: analysis.lap_progression.map((item) => item.lap_time_seconds),
          borderColor: "#E10600",
          backgroundColor: "rgba(225, 6, 0, 0.10)",
          borderWidth: 2,
          pointRadius: 2,
          pointHoverRadius: 5,
          tension: 0.25,
          fill: true,
        },
      ],
    };
  }, [analysis]);

  // Individual position progression chart
  const positionChart = useMemo(() => {
    if (!analysis?.position_progression) return null;

    return {
      labels: analysis.position_progression.map((item) => item.lap),
      datasets: [
        {
          label: analysis.driver.name,
          data: analysis.position_progression.map((item) => item.position),
          borderColor: "#E10600",
          backgroundColor: "#E10600",
          borderWidth: 2.5,
          pointRadius: 2,
          pointHoverRadius: 5,
          tension: 0.2,
        },
      ],
    };
  }, [analysis]);

  // Full-grid position comparison chart
  const gridChart = useMemo(() => {
    if (!analysis?.grid_positions) return null;

    const gridPositions = analysis.grid_positions;

    const maxLap = Math.max(...gridPositions.map((item) => item.lap));

    const driverMap = new Map();

    gridPositions.forEach((item) => {
      if (!driverMap.has(item.driverId)) {
        driverMap.set(item.driverId, {
          driverId: item.driverId,
          driver: item.driver,
          selected: item.is_selected,
          positions: Array(maxLap).fill(null),
        });
      }

      driverMap.get(item.driverId).positions[item.lap - 1] = item.position;
    });

    const datasets = Array.from(driverMap.values()).map((driver) => {
      const isSelected =
        driver.driverId === Number(selectedDriver) || driver.selected;

      return {
        label: driver.driver,
        data: driver.positions,
        borderColor: isSelected ? "#E10600" : "rgba(156, 163, 175, 0.22)",
        backgroundColor: isSelected ? "#E10600" : "rgba(156, 163, 175, 0.22)",
        borderWidth: isSelected ? 3 : 1,
        pointRadius: isSelected ? 2 : 0,
        pointHoverRadius: isSelected ? 5 : 3,
        tension: 0.15,
        spanGaps: false,
        order: isSelected ? 0 : 1,
      };
    });

    return {
      labels: Array.from({ length: maxLap }, (_, index) => index + 1),
      datasets,
    };
  }, [analysis, selectedDriver]);

  const selectedDriverInfo = drivers.find(
    (driver) => String(driver.driverId) === String(selectedDriver),
  );

  const consistency = analysis?.consistency;

  return (
    <div className="space-y-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-400">
          LAP-BY-LAP ANALYSIS
        </h1>

        <p className="text-gray-500 text-sm mt-2">
          Explore lap times, race positions and driver consistency.
        </p>
      </div>

      {/* Selectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-semibold tracking-widest text-gray-400 mb-2">
            SELECT GRAND PRIX
          </label>

          <select
            value={selectedRace}
            onChange={(e) => setSelectedRace(e.target.value)}
            disabled={racesLoading || races.length === 0}
            className="w-full border border-gray-700 rounded-lg px-4 py-3 text-gray-400 outline-none focus:border-[#E10600]"
          >
            {races.map((race) => (
              <option key={race.raceId} value={race.raceId}>
                Round {race.round} · {race.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold tracking-widest text-gray-400 mb-2">
            SELECT DRIVER
          </label>

          <select
            value={selectedDriver}
            onChange={(e) => setSelectedDriver(e.target.value)}
            disabled={driversLoading || drivers.length === 0}
            className="w-full border border-gray-700 rounded-lg px-4 py-3 text-gray-400 outline-none focus:border-[#E10600]"
          >
            {drivers.map((driver) => (
              <option key={driver.driverId} value={driver.driverId}>
                {driver.code} · {driver.driver} · {driver.constructor}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Selected driver information */}
      {analysis && (
        <div className="border border-gray-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs tracking-widest font-semibold text-gray-500">
              SELECTED DRIVER
            </p>

            <h2 className="text-2xl font-bold text-gray-300 mt-2">
              {analysis.driver.name}
            </h2>

            <p className="text-sm text-gray-400 mt-1">
              {analysis.driver.constructor} · {analysis.driver.code}
            </p>
          </div>

          <div className="sm:text-right">
            <p className="text-xs tracking-widest font-semibold text-gray-500">
              GRAND PRIX
            </p>

            <p className="text-lg font-semibold text-gray-400 mt-2">
              {analysis.race.grand_prix}
            </p>

            <p className="text-sm text-gray-500 mt-1">
              Round {analysis.race.round} · {analysis.race.date}
            </p>
          </div>
        </div>
      )}

      {/* Loading and errors */}
      {(racesLoading || driversLoading || analysisLoading) && (
        <div className="text-center py-12 text-gray-400">
          <div className="w-8 h-8 border-2 border-gray-700 border-t-[#E10600] rounded-full animate-spin mx-auto mb-4" />
          Loading lap analysis...
        </div>
      )}

      {!racesLoading && error && (
        <div className="border border-red-900/50 rounded-xl p-5 text-red-400 text-sm">
          {error}
        </div>
      )}

      {!racesLoading &&
        !driversLoading &&
        !analysisLoading &&
        !error &&
        drivers.length === 0 && (
          <div className="border border-gray-800 rounded-xl p-8 text-center text-gray-500">
            No lap data available for this race.
          </div>
        )}

      {/* Analysis content */}
      {!analysisLoading && analysis && (
        <>
          {/* Consistency statistics */}
          <section>
            <SectionHeading
              title="Driver Consistency"
              description="A statistical overview of the selected driver's lap times."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <StatCard
                label="AVERAGE LAP TIME"
                value={formatLapTime(consistency.average_lap_time)}
                subtitle={`${consistency.valid_lap_times} valid laps`}
              />

              <StatCard
                label="MEDIAN LAP TIME"
                value={formatLapTime(consistency.median_lap_time)}
                subtitle="Middle lap-time value"
              />

              <StatCard
                label="STANDARD DEVIATION"
                value={formatSeconds(consistency.standard_deviation)}
                subtitle="Lap-time variation"
              />

              <StatCard
                label="FASTEST LAP"
                value={consistency.fastest_lap.time}
                subtitle={`Lap ${consistency.fastest_lap.lap}`}
              />

              <StatCard
                label="SLOWEST LAP"
                value={consistency.slowest_lap.time}
                subtitle={`Lap ${consistency.slowest_lap.lap}`}
              />

              <StatCard
                label="LAP TIME RANGE"
                value={formatSeconds(consistency.lap_time_range)}
                subtitle="Slowest minus fastest"
              />
            </div>
          </section>

          {/* Full-grid comparison */}
          <section>
            <SectionHeading
              title="Position Progression "
              description="Compare the position progression of every driver. The selected driver is highlighted in red."
            />

            <div className="border border-gray-800 rounded-xl p-4 md:p-6">
              <div className="flex items-center gap-2 mb-5">
                <span className="w-6 h-[3px] bg-[#E10600] rounded-full" />

                <span className="text-xs text-gray-400">
                  {analysis.driver.name}
                </span>

                <span className="w-6 h-[2px] bg-gray-600 rounded-full ml-4" />

                <span className="text-xs text-gray-500">Other drivers</span>
              </div>

              <div className="h-[420px] md:h-[500px]">
                {gridChart && (
                  <Line
                    data={gridChart}
                    options={{
                      ...positionChartOptions,
                      plugins: {
                        ...positionChartOptions.plugins,
                        tooltip: {
                          ...positionChartOptions.plugins.tooltip,
                          callbacks: {
                            label: (context) =>
                              `${context.dataset.label}: P${context.parsed.y}`,
                          },
                        },
                      },
                    }}
                  />
                )}
              </div>
            </div>
          </section>

          {/* Lap time progression */}
          <section>
            <SectionHeading
              title="Lap Time Progression"
              description="How the driver's lap times changed throughout the race."
            />

            <div className="border border-gray-800 rounded-xl p-4 md:p-6">
              <div className="h-[320px] md:h-[400px]">
                {lapTimeChart && (
                  <Line
                    data={lapTimeChart}
                    options={{
                      ...chartOptions,
                      scales: {
                        ...chartOptions.scales,
                        y: {
                          ...chartOptions.scales.y,
                          title: {
                            display: true,
                            text: "Lap Time (seconds)",
                            color: "#9ca3af",
                          },
                        },
                      },
                    }}
                  />
                )}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default LapAnalysis;

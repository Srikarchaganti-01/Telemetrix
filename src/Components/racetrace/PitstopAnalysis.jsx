import React, { useEffect, useMemo, useState } from "react";
import { Bar } from "react-chartjs-2";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";

import {
  getRaces,
  getPitstopDrivers,
  getDriverPitstopAnalysis,
} from "../../services/raceTraceService";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const formatSeconds = (value) => {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(Number(value))
  ) {
    return "—";
  }

  return `${Number(value).toFixed(3)}s`;
};

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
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
      callbacks: {
        label: (context) => `${context.parsed.y.toFixed(3)} seconds`,
      },
    },
  },
  scales: {
    x: {
      grid: {
        display: false,
      },
      ticks: {
        color: "#9ca3af",
      },
    },
    y: {
      beginAtZero: true,
      grid: {
        color: "rgba(156, 163, 175, 0.08)",
      },
      ticks: {
        color: "#9ca3af",
      },
      title: {
        display: true,
        text: "Duration (seconds)",
        color: "#9ca3af",
      },
    },
  },
};

function StatCard({ label, value, subtitle }) {
  return (
    <div className="border border-gray-800 rounded-xl p-5">
      <p className="text-xs font-semibold tracking-widest text-gray-500">
        {label}
      </p>

      <h3 className="text-2xl font-bold text-gray-200 mt-3">{value}</h3>

      {subtitle && <p className="text-xs text-gray-500 mt-2">{subtitle}</p>}
    </div>
  );
}

function SectionHeading({ title, description }) {
  return (
    <div className="mb-5">
      <h2 className="text-xl md:text-2xl font-bold text-gray-300">{title}</h2>

      <p className="text-sm text-gray-500 mt-1">{description}</p>
    </div>
  );
}

function PitstopTable({ stops, showDriver = false }) {
  if (!stops || stops.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 text-sm">
        No pit stops recorded.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left whitespace-nowrap">
        <thead className="text-xs uppercase tracking-wider text-gray-500 border-b border-gray-800">
          <tr>
            {showDriver && <th className="px-4 py-4">Driver</th>}
            <th className="px-4 py-4">Stop</th>
            <th className="px-4 py-4">Lap</th>
            <th className="px-4 py-4">Pit Entry Time</th>
            <th className="px-4 py-4">Duration</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-800/70">
          {stops.map((stop, index) => (
            <tr
              key={`${stop.driver || "driver"}-${stop.stop}-${index}`}
              className="text-gray-300 hover:bg-white/2 transition-colors"
            >
              {showDriver && (
                <td className="px-4 py-4 font-medium">{stop.driver}</td>
              )}

              <td className="px-4 py-4">{stop.stop}</td>

              <td className="px-4 py-4">{stop.lap}</td>

              <td className="px-4 py-4 text-gray-400">{stop.time || "—"}</td>

              <td className="px-4 py-4 font-semibold text-gray-200">
                {formatSeconds(stop.duration_seconds)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PitstopAnalysis() {
  const [races, setRaces] = useState([]);
  const [drivers, setDrivers] = useState([]);

  const [selectedRace, setSelectedRace] = useState("");
  const [selectedDriver, setSelectedDriver] = useState("");

  const [analysis, setAnalysis] = useState(null);

  const [racesLoading, setRacesLoading] = useState(true);
  const [driversLoading, setDriversLoading] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);

  const [error, setError] = useState("");

  // Fetch races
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

  // Fetch drivers for selected race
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

        const data = await getPitstopDrivers(selectedRace);

        if (ignore) return;

        setDrivers(data);

        if (data.length > 0) {
          setSelectedDriver(String(data[0].driverId));
        }
      } catch (err) {
        if (!ignore) {
          console.error("Failed to fetch pit stop drivers:", err);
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

  // Fetch selected driver's pit stop analysis
  useEffect(() => {
    if (!selectedRace || !selectedDriver) return;

    let ignore = false;

    const fetchAnalysis = async () => {
      try {
        setAnalysisLoading(true);
        setAnalysis(null);
        setError("");

        const data = await getDriverPitstopAnalysis(
          selectedRace,
          selectedDriver,
        );

        if (!ignore) {
          setAnalysis(data);
        }
      } catch (err) {
        if (!ignore) {
          console.error("Failed to fetch pit stop analysis:", err);
          setError("Unable to load pit stop analysis.");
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

  // Build team pit stop comparison chart
  const pitstopChart = useMemo(() => {
    if (!analysis?.team_analysis?.stops) return null;

    const stops = analysis.team_analysis.stops;

    return {
      labels: stops.map((stop) => `${stop.driver} · Stop ${stop.stop}`),
      datasets: [
        {
          label: "Pit Stop Duration",
          data: stops.map((stop) => stop.duration_seconds),
          backgroundColor: stops.map((stop) => {
            if (stop.driver === analysis.selected_driver.name) {
              return "#7F1D1D";
            }

            return "#1e3a8a";
          }),
          borderRadius: 5,
          barThickness: 24,
        },
      ],
    };
  }, [analysis]);

  const selectedStats = analysis?.selected_driver?.stats;
  const teammateStats = analysis?.teammate?.stats;
  const teamStats = analysis?.team_analysis?.stats;

  return (
    <div className="space-y-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-300">
          PIT STOP ANALYSIS
        </h1>

        <p className="text-gray-500 text-sm mt-2">
          Analyze pit stop durations, driver consistency and team performance.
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
            className="w-full bg-[#080817] border border-gray-700 rounded-lg px-4 py-3 text-gray-300 outline-none focus:border-[#E10600]"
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
            className="w-full bg-[#080817] border border-gray-700 rounded-lg px-4 py-3 text-gray-300 outline-none focus:border-[#E10600]"
          >
            {drivers.map((driver) => (
              <option key={driver.driverId} value={driver.driverId}>
                {driver.code} · {driver.driver} · {driver.constructor}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Loading */}
      {(racesLoading || driversLoading || analysisLoading) && (
        <div className="text-center py-12 text-gray-400">
          <div className="w-8 h-8 border-2 border-gray-700 border-t-[#E10600] rounded-full animate-spin mx-auto mb-4" />
          Loading pit stop analysis...
        </div>
      )}

      {/* Error */}
      {!racesLoading && error && (
        <div className="border border-red-900/50 rounded-xl p-5 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* No drivers */}
      {!racesLoading &&
        !driversLoading &&
        !analysisLoading &&
        !error &&
        drivers.length === 0 && (
          <div className="border border-gray-800 rounded-xl p-8 text-center text-gray-500">
            No pit stop data available for this race.
          </div>
        )}

      {/* Analysis */}
      {!analysisLoading && analysis && (
        <>
          {/* Selected driver and team information */}
          <div className="border border-gray-800 rounded-xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            <div>
              <p className="text-xs font-semibold tracking-widest text-gray-500">
                SELECTED DRIVER
              </p>

              <h2 className="text-2xl font-bold text-gray-200 mt-2">
                {analysis.selected_driver.name}
              </h2>

              <p className="text-sm text-gray-400 mt-1">{analysis.team.name}</p>
            </div>

            <div className="md:text-right">
              <p className="text-xs font-semibold tracking-widest text-gray-500">
                GRAND PRIX
              </p>

              <h3 className="text-lg font-semibold text-gray-300 mt-2">
                {analysis.race.name}
              </h3>

              <p className="text-sm text-gray-500 mt-1">
                Round {analysis.race.round}
              </p>
            </div>
          </div>

          {/* Selected driver statistics */}
          <section>
            <SectionHeading
              title="Driver Pit Stop Performance"
              description={`Pit stop statistics for ${analysis.selected_driver.name}.`}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard
                label="TOTAL STOPS"
                value={selectedStats.total_stops}
                subtitle="Recorded pit stops"
              />

              <StatCard
                label="AVERAGE STOP TIME"
                value={formatSeconds(selectedStats.mean)}
                subtitle="Mean duration"
              />

              <StatCard
                label="STANDARD DEVIATION"
                value={formatSeconds(selectedStats.standard_deviation)}
                subtitle="Variation in stop duration"
              />
            </div>
          </section>

          {/* Selected driver stop details */}
          <section>
            <SectionHeading
              title="Individual Pit Stops"
              description={`${analysis.selected_driver.name}'s pit stop history during this Grand Prix.`}
            />

            <div className="border border-gray-800 rounded-xl overflow-hidden">
              <PitstopTable stops={analysis.selected_driver.stops} />
            </div>
          </section>

          {/* Teammate analysis */}
          <section>
            <SectionHeading
              title="Teammate Analysis"
              description={
                analysis.teammate
                  ? `Pit stop performance of ${analysis.teammate.name}.`
                  : "No teammate pit stop data is available."
              }
            />

            {analysis.teammate ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
                  <StatCard
                    label="TOTAL STOPS"
                    value={teammateStats.total_stops}
                    subtitle="Recorded pit stops"
                  />

                  <StatCard
                    label="AVERAGE STOP TIME"
                    value={formatSeconds(teammateStats.mean)}
                    subtitle="Mean duration"
                  />

                  <StatCard
                    label="STANDARD DEVIATION"
                    value={formatSeconds(teammateStats.standard_deviation)}
                    subtitle="Variation in stop duration"
                  />
                </div>

                <div className="border border-gray-800 rounded-xl overflow-hidden">
                  <PitstopTable stops={analysis.teammate.stops} />
                </div>
              </>
            ) : (
              <div className="border border-gray-800 rounded-xl p-6 text-center text-gray-500 text-sm">
                Teammate data unavailable for this driver.
              </div>
            )}
          </section>

          {/* Team analysis */}
          <section>
            <SectionHeading
              title="Team Pit Stop Analysis"
              description={`Combined pit stop statistics for ${analysis.team.name}.`}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <StatCard
                label="TEAM TOTAL STOPS"
                value={teamStats.total_stops}
                subtitle="Combined recorded stops"
              />

              <StatCard
                label="TEAM AVERAGE"
                value={formatSeconds(teamStats.mean)}
                subtitle="Mean pit stop duration"
              />

              <StatCard
                label="TEAM STANDARD DEVIATION"
                value={formatSeconds(teamStats.standard_deviation)}
                subtitle="Variation across team stops"
              />
            </div>

            <div className="border border-gray-800 rounded-xl overflow-hidden">
              <PitstopTable stops={analysis.team_analysis.stops} showDriver />
            </div>
          </section>

          {/* Pit stop comparison chart */}
          <section>
            <SectionHeading
              title="Team Pit Stop Comparison"
              description="Compare the duration of every recorded pit stop within the team."
            />

            <div className="border border-gray-800 rounded-xl p-4 md:p-6">
              {pitstopChart && pitstopChart.labels.length > 0 ? (
                <>
                  <div className="flex items-center gap-5 mb-5">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-sm bg-red-900" />
                      <span className="text-xs text-gray-400">
                        Selected driver
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-sm bg-blue-900" />
                      <span className="text-xs text-gray-400">Teammate</span>
                    </div>
                  </div>

                  <div
                    className="relative"
                    style={{
                      height: `${Math.max(
                        280,
                        pitstopChart.labels.length * 55,
                      )}px`,
                    }}
                  >
                    <Bar
                      data={pitstopChart}
                      options={{
                        ...chartOptions,
                        indexAxis: "y",
                        scales: {
                          x: {
                            beginAtZero: true,
                            grid: {
                              color: "rgba(156, 163, 175, 0.08)",
                            },
                            ticks: {
                              color: "#9ca3af",
                            },
                            title: {
                              display: true,
                              text: "Duration (seconds)",
                              color: "#9ca3af",
                            },
                          },
                          y: {
                            grid: {
                              display: false,
                            },
                            ticks: {
                              color: "#9ca3af",
                            },
                          },
                        },
                      }}
                    />
                  </div>
                </>
              ) : (
                <div className="text-center py-10 text-gray-500 text-sm">
                  No pit stop records available for comparison.
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default PitstopAnalysis;

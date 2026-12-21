import React, { useEffect, useState } from "react";
import { Trophy, Timer, TrendingUp, TrendingDown } from "lucide-react";
import {
  getRaces,
  getRaceOverview,
  getRaceResults,
  getQualifyingResults,
  getGridComparison,
  getRaceHighlights,
} from "../../services/raceTraceService";
function RaceExplorer() {
  const [races, setRaces] = useState([]);
  const [selectedRace, setSelectedRace] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [raceOverview, setRaceOverview] = useState(null);
  const [overviewLoading, setOverviewLoading] = useState(false);

  const [raceResults, setRaceResults] = useState([]);
  const [resultsLoading, setResultsLoading] = useState(false);

  const [qualifyingResults, setQualifyingResults] = useState({
    Q1: [],
    Q2: [],
    Q3: [],
  });

  const [activeQualifying, setActiveQualifying] = useState("Q3");
  const [qualifyingLoading, setQualifyingLoading] = useState(false);

  const [gridComparison, setGridComparison] = useState([]);
  const [gridLoading, setGridLoading] = useState(false);

  const [raceHighlights, setRaceHighlights] = useState(null);
  const [highlightsLoading, setHighlightsLoading] = useState(false);

  useEffect(() => {
    const fetchRaces = async () => {
      try {
        const data = await getRaces();
        setRaces(data);
        if (data.length > 0) {
          setSelectedRace(String(data[0].raceId));
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchRaces();
  }, []);

  useEffect(() => {
    if (!selectedRace) return;
    const fetchOverview = async () => {
      try {
        setOverviewLoading(true);
        const data = await getRaceOverview(selectedRace);
        setRaceOverview(data);
      } catch (err) {
        console.error("Failed to fetch race overview:", err);
        setRaceOverview(null);
      } finally {
        setOverviewLoading(false);
      }
    };

    fetchOverview();
  }, [selectedRace]);

  useEffect(() => {
    if (!selectedRace) return;

    const fetchResults = async () => {
      try {
        setResultsLoading(true);

        const data = await getRaceResults(selectedRace);
        setRaceResults(data);
      } catch (err) {
        console.error("Failed to fetch race results:", err);
        setRaceResults([]);
      } finally {
        setResultsLoading(false);
      }
    };

    fetchResults();
  }, [selectedRace]);

  useEffect(() => {
    if (!selectedRace) return;

    const fetchQualifying = async () => {
      try {
        setQualifyingLoading(true);

        const data = await getQualifyingResults(selectedRace);
        setQualifyingResults(data);
      } catch (err) {
        console.error("Failed to fetch qualifying results:", err);
        setQualifyingResults({ Q1: [], Q2: [], Q3: [] });
      } finally {
        setQualifyingLoading(false);
      }
    };

    fetchQualifying();
  }, [selectedRace]);

  useEffect(() => {
    if (!selectedRace) return;

    const fetchGridComparison = async () => {
      try {
        setGridLoading(true);
        const data = await getGridComparison(selectedRace);
        setGridComparison(data);
      } catch (err) {
        console.error("Failed to fetch grid comparison:", err);
        setGridComparison([]);
      } finally {
        setGridLoading(false);
      }
    };

    fetchGridComparison();
  }, [selectedRace]);

  useEffect(() => {
    if (!selectedRace) return;

    const fetchHighlights = async () => {
      try {
        setHighlightsLoading(true);
        const data = await getRaceHighlights(selectedRace);
        setRaceHighlights(data);
      } catch (err) {
        console.error("Failed to fetch race highlights:", err);
        setRaceHighlights(null);
      } finally {
        setHighlightsLoading(false);
      }
    };

    fetchHighlights();
  }, [selectedRace]);
  const currentRace = races.find(
    (race) => String(race.raceId) === selectedRace,
  );

  return (
    <section>
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-400 mt-2">
          Race Explorer
        </h1>
        <p className="text-gray-400 mt-2">
          Explore race results, qualifying sessions and race highlights.
        </p>
      </div>
      {loading ? (
        <p className="text-gray-400">Loading races...</p>
      ) : error ? (
        <p className="text-red-900">{error}</p>
      ) : (
        <>
          {/* Race Selector */}
          <div className="border border-gray-800 rounded-xl p-5 mb-8 flex justify-between items-center">
            <label className="block text-gray-400 text-sm ">
              SELECT GRAND PRIX
            </label>
            <select
              value={selectedRace}
              onChange={(e) => setSelectedRace(e.target.value)}
              className="w-full md:w-96  text-gray-400 border border-gray-700 rounded-lg px-4 py-3 outline-none focus:border-[#E10600]"
            >
              {races.map((race) => (
                <option key={race.raceId} value={race.raceId}>
                  Round {String(race.round).padStart(2, "0")} - {race.name}
                </option>
              ))}
            </select>
          </div>

          {/* Selected Race Information */}
          {overviewLoading ? (
            <p className="text-gray-400">Loading race overview...</p>
          ) : raceOverview ? (
            <div className="border border-gray-800 rounded-xl p-6">
              {/* Header */}
              <div className="mb-8">
                <p className="text-red-800 text-sm font-semibold tracking-widest">
                  ROUND {String(raceOverview.round).padStart(2, "0")}
                </p>

                <h2 className="text-2xl md:text-3xl font-bold text-gray-400 mt-2">
                  {raceOverview.grand_prix}
                </h2>
              </div>

              {/* Race Information */}
              <div className="mb-8">
                <h3 className="text-gray-400 font-semibold text-lg mb-5">
                  Race Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <p className="text-gray-500 text-sm">Circuit</p>
                    <p className="text-gray-400 mt-1">{raceOverview.circuit}</p>
                  </div>

                  <div>
                    <p className="text-gray-500 text-sm">Location</p>
                    <p className="text-gray-400 mt-1">
                      {raceOverview.location}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-500 text-sm">Country</p>
                    <p className="text-gray-400 mt-1">{raceOverview.country}</p>
                  </div>

                  <div>
                    <p className="text-gray-500 text-sm">Race Date</p>
                    <p className="text-gray-400 mt-1">
                      {raceOverview.race_date}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-500 text-sm">Total Laps</p>
                    <p className="text-gray-400 mt-1">
                      {raceOverview.total_laps} Laps
                    </p>
                  </div>
                </div>
              </div>

              {/* Weekend Schedule */}
              <div>
                <h3 className="text-gray-400 font-semibold text-lg mb-5">
                  Weekend Schedule
                </h3>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: "FP1", date: raceOverview.fp1_date },
                    { label: "FP2", date: raceOverview.fp2_date },
                    { label: "FP3", date: raceOverview.fp3_date },
                    { label: "Qualifying", date: raceOverview.qualifying_date },
                  ].map((session) => (
                    <div
                      key={session.label}
                      className="border border-gray-800 rounded-lg p-4"
                    >
                      <p className="text-red-800 text-sm font-semibold">
                        {session.label}
                      </p>
                      <p className="text-gray-400 mt-2">
                        {session.date || "Not available"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {/* Race Highlights */}
          <div className="mt-12">
            <div className="mb-6">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-400 mt-2">
                Race Highlights
              </h2>

              <p className="text-gray-400 text-sm mt-1">
                Standout performances from the Grand Prix
              </p>
            </div>

            {highlightsLoading ? (
              <p className="text-gray-400">Loading race highlights...</p>
            ) : raceHighlights ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Winner */}
                <div className=" border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-sm font-semibold tracking-widest text-gray-400">
                        RACE WINNER
                      </span>

                      <h3 className="text-3xl font-bold text-gray-400">
                        {raceHighlights.winner || "—"}
                      </h3>

                      <p className="text-md text-gray-500 mt-2">
                        Grand Prix Winner
                      </p>
                    </div>
                    <div>
                      <Trophy className="text-yellow-900" size={50} />
                    </div>
                  </div>
                </div>

                {/* Fastest Lap */}
                <div className=" border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-xs font-semibold tracking-widest text-gray-400">
                        FASTEST LAP
                      </span>
                      <h3 className="text-xl font-bold text-gray-400">
                        {raceHighlights.fastest_lap?.driver || "—"}
                      </h3>

                      <p className="text-sm text-gray-400 mt-1">
                        {raceHighlights.fastest_lap?.constructor}
                      </p>

                      <div className="flex items-center gap-3 mt-4">
                        <span className="text-2xl font-bold text-blue-500">
                          {raceHighlights.fastest_lap?.time || "—"}
                        </span>

                        <span className="text-xs text-gray-500">
                          LAP {raceHighlights.fastest_lap?.lap ?? "—"}
                        </span>
                      </div>
                    </div>
                    <div>
                      <Timer className="text-blue-500" size={45} />
                    </div>
                  </div>
                </div>

                {/* Biggest Gainer */}
                <div className="border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-xs font-semibold tracking-widest text-gray-400">
                        BIGGEST GAINER
                      </span>

                      <h3 className="text-xl font-bold text-gray-400 mt-1">
                        {raceHighlights.biggest_gainer?.driver || "—"}
                      </h3>

                      <div className="mt-4">
                        <span className="text-3xl font-bold text-green-800">
                          +
                          {raceHighlights.biggest_gainer?.positions_gained ?? 0}
                        </span>
                        <span className="text-sm text-gray-500 ml-2">
                          positions gained
                        </span>
                      </div>
                    </div>

                    <TrendingUp className="text-green-900 shrink-0" size={50} />
                  </div>
                </div>

                {/* Biggest Loser */}
                <div className="border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-xs font-semibold tracking-widest text-gray-400">
                        BIGGEST LOSER
                      </span>

                      <h3 className="text-xl font-bold text-gray-400 mt-1">
                        {raceHighlights.biggest_loser?.driver || "—"}
                      </h3>

                      <div className="mt-4">
                        <span className="text-3xl font-bold text-red-900">
                          -{raceHighlights.biggest_loser?.positions_lost ?? 0}
                        </span>
                        <span className="text-sm text-gray-500 ml-2">
                          positions lost
                        </span>
                      </div>
                    </div>

                    <TrendingDown className="text-red-900 shrink-0" size={50} />
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-gray-500">No race highlights available.</p>
            )}
          </div>

          {/* Race Results */}
          <div className="mt-10">
            <div className="mb-6">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-400 mt-2">
                Race Results
              </h2>

              <p className="text-gray-400 text-sm mt-1">
                Final classification and driver performance
              </p>
            </div>

            {resultsLoading ? (
              <p className="text-gray-400">Loading race results...</p>
            ) : raceResults.length > 0 ? (
              <div className="overflow-x-auto border border-gray-800 rounded-xl">
                <table className="w-full text-sm text-left gray-400space-nowrap">
                  <thead className="bg-[#030112] text-gray-400 uppercase text-xs">
                    <tr>
                      <th className="px-5 py-4">Pos</th>
                      <th className="px-5 py-4">Driver</th>
                      <th className="px-5 py-4">Constructor</th>
                      <th className="px-5 py-4">Grid</th>
                      <th className="px-5 py-4">Laps</th>
                      <th className="px-5 py-4">Fastest Lap</th>
                      <th className="px-5 py-4">Points</th>
                      <th className="px-5 py-4">Status</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-800">
                    {raceResults.map((result) => (
                      <tr
                        key={result.finish_position}
                        className="text-gray-400 hover:bg-[#20202b] transition-colors"
                      >
                        <td className="px-5 py-4 font-bold text-gray-400">
                          {result.finish_position}
                        </td>

                        <td className="px-5 py-4 font-semibold text-gray-400">
                          {result.driver}
                        </td>

                        <td className="px-5 py-4">{result.constructor}</td>

                        <td className="px-5 py-4">{result.grid}</td>

                        <td className="px-5 py-4">{result.laps}</td>

                        <td className="px-5 py-4">
                          <div>{result.fastest_lap_time || "—"}</div>
                          <div className="text-xs text-gray-500">
                            Lap {result.fastest_lap_number || "—"}
                          </div>
                        </td>

                        <td className="px-5 py-4 font-bold text-gray-400">
                          {result.points}
                        </td>

                        <td className="px-5 py-4">
                          <span className={`px-2 py-1 rounded text-xs `}>
                            {result.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500">No race results available.</p>
            )}
          </div>

          {/* Qualifying Results */}
          <div className="mt-12">
            <div className="mb-6">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-400 mt-2">
                Qualifying Results
              </h2>

              <p className="text-gray-400 text-sm mt-1">
                Session-wise qualifying classification
              </p>
            </div>

            {/* Session Selector */}
            <div className="flex gap-3 mb-6">
              {["Q1", "Q2", "Q3"].map((session) => (
                <button
                  key={session}
                  onClick={() => setActiveQualifying(session)}
                  className={`px-6 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    activeQualifying === session
                      ? "bg-red-950 text-gray-400"
                      : "bg-[#20202b] text-gray-400 hover:text-gray-400"
                  }`}
                >
                  {session}
                </button>
              ))}
            </div>

            {/* Qualifying Table */}
            {qualifyingLoading ? (
              <p className="text-gray-400">Loading qualifying results...</p>
            ) : qualifyingResults[activeQualifying]?.length > 0 ? (
              <div className="overflow-x-auto border border-gray-800 rounded-xl">
                <table className="w-full text-sm text-left gray-400space-nowrap">
                  <thead className="bg-[#030112] text-gray-400 uppercase text-xs">
                    <tr>
                      <th className="px-5 py-4">Driver</th>
                      <th className="px-5 py-4">Constructor</th>
                      <th className="px-5 py-4">Lap Time</th>
                      <th className="px-5 py-4">Gap</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-800">
                    {qualifyingResults[activeQualifying].map(
                      (result, index) => (
                        <tr
                          key={`${result.driver}-${index}`}
                          className="text-gray-300 hover:bg-[#20202b] transition-colors"
                        >
                          <td className="px-5 py-4 font-semibold text-gray-400">
                            {result.driver}
                          </td>

                          <td className="px-5 py-4">{result.constructor}</td>

                          <td className="px-5 py-4 font-mono text-gray-400">
                            {result.lap_time || "—"}
                          </td>

                          <td className="px-5 py-4 text-gray-400 font-mono">
                            {result.gap_seconds === 0
                              ? "—"
                              : `+${Number(result.gap_seconds).toFixed(3)}s`}
                          </td>
                        </tr>
                      ),
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500">
                No {activeQualifying} results available.
              </p>
            )}
          </div>

          {/* Grid Comparison */}
          <div className="mt-12">
            <div className="mb-6">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-400 mt-2">
                Grid vs Finish
              </h2>

              <p className="text-gray-400 text-sm mt-1">
                Every driver's journey from starting grid to final
                classification
              </p>
            </div>

            {gridLoading ? (
              <p className="text-gray-400">Loading grid comparison...</p>
            ) : gridComparison.length > 0 ? (
              <div className=" border border-gray-800 rounded-xl p-4 md:p-6 overflow-x-auto">
                {(() => {
                  const height = Math.max(500, gridComparison.length * 28);
                  const width = 760;
                  const top = 35;
                  const bottom = 20;
                  const chartHeight = height - top - bottom;

                  const leftDrivers = [...gridComparison].sort(
                    (a, b) => a.starting_position - b.starting_position,
                  );

                  const rightDrivers = [...gridComparison].sort(
                    (a, b) => a.finishing_position - b.finishing_position,
                  );

                  const leftPositions = new Map(
                    leftDrivers.map((driver, index) => [
                      driver.driver,
                      top +
                        (index / (leftDrivers.length - 1 || 1)) * chartHeight,
                    ]),
                  );

                  const rightPositions = new Map(
                    rightDrivers.map((driver, index) => [
                      driver.driver,
                      top +
                        (index / (rightDrivers.length - 1 || 1)) * chartHeight,
                    ]),
                  );

                  const getColor = (change) => {
                    if (change > 0) return "#22C55E";
                    if (change < 0) return "#7d0000";
                    return "#9CA3AF";
                  };

                  return (
                    <div className="min-w-162.5">
                      <div className="flex justify-between mb-5 text-xs font-semibold tracking-widest text-gray-400">
                        <span>STARTING GRID</span>
                        <span>FINISHING POSITION</span>
                      </div>

                      <svg
                        viewBox={`0 0 ${width} ${height}`}
                        className="w-full"
                        style={{ height: `${height}px` }}
                      >
                        {leftDrivers.map((driver) => {
                          const y1 = leftPositions.get(driver.driver);
                          const y2 = rightPositions.get(driver.driver);
                          const color = getColor(driver.position_change);

                          return (
                            <g key={driver.driver}>
                              <line
                                x1="115"
                                y1={y1}
                                x2="645"
                                y2={y2}
                                stroke={color}
                                strokeWidth="5"
                                opacity="0.3"
                              />

                              <circle cx="115" cy={y1} r="3" fill={color} />

                              <circle cx="645" cy={y2} r="3" fill={color} />

                              <text
                                x="100"
                                y={y1 + 4}
                                textAnchor="end"
                                fill="#E5E7EB"
                                fontSize="12"
                                fontWeight="600"
                              >
                                {driver.code || driver.driver}
                              </text>
                            </g>
                          );
                        })}

                        {rightDrivers.map((driver) => {
                          const y = rightPositions.get(driver.driver);

                          return (
                            <text
                              key={driver.driver}
                              x="660"
                              y={y + 4}
                              fill="#E5E7EB"
                              fontSize="12"
                              fontWeight="600"
                            >
                              {driver.code || driver.driver}
                            </text>
                          );
                        })}
                      </svg>

                      <div className="flex justify-center gap-6 mt-4 flex-wrap">
                        <span className="flex items-center gap-2 text-xs text-gray-400">
                          <span className="w-3 h-1 bg-green-500 rounded" />
                          Positions gained
                        </span>

                        <span className="flex items-center gap-2 text-xs text-gray-400">
                          <span className="w-3 h-1 bg-red-500 rounded" />
                          Positions lost
                        </span>

                        <span className="flex items-center gap-2 text-xs text-gray-400">
                          <span className="w-3 h-1 bg-gray-400 rounded" />
                          Unchanged
                        </span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            ) : (
              <p className="text-gray-500">No grid comparison available.</p>
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default RaceExplorer;

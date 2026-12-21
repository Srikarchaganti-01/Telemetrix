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
  getDriverChampionship,
  getConstructorChampionship,
} from "../../services/raceTraceService";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  indexAxis: "y",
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
        label: (context) => `${context.parsed.x} points`,
      },
    },
  },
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
        text: "Points",
        color: "#9ca3af",
      },
    },
    y: {
      grid: {
        display: false,
      },
      ticks: {
        color: "#d1d5db",
      },
    },
  },
};

function PodiumCard({ item, type, rank }) {
  const rankStyles = {
    1: {
      border: "border-yellow-700/50",
      text: "text-yellow-400",
      label: "CHAMPION",
    },
    2: {
      border: "border-gray-500/50",
      text: "text-gray-300",
      label: "2ND PLACE",
    },
    3: {
      border: "border-orange-800/50",
      text: "text-orange-400",
      label: "3RD PLACE",
    },
  };

  const style = rankStyles[rank];

  const name = type === "drivers" ? item.driver : item.constructor;

  return (
    <div
      className={`border ${style.border} rounded-xl p-5 flex flex-col justify-between min-h-42.5`}
    >
      <div>
        <p className={`text-xs font-bold tracking-widest ${style.text}`}>
          {style.label}
        </p>

        <h3 className="text-lg md:text-xl font-bold text-gray-200 mt-3">
          {name}
        </h3>

        {type === "drivers" && (
          <p className="text-sm text-gray-500 mt-1">{item.constructor}</p>
        )}
      </div>

      <div className="flex justify-between items-end mt-5">
        <div>
          <p className="text-2xl font-bold text-gray-200">{item.points}</p>
          <p className="text-xs text-gray-500">POINTS</p>
        </div>

        <div className="text-right">
          <p className={`text-lg font-bold ${style.text}`}>{item.wins}</p>
          <p className="text-xs text-gray-500">WINS</p>
        </div>
      </div>
    </div>
  );
}

function StandingsTable({ data, type }) {
  const isDriver = type === "drivers";

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left whitespace-nowrap">
        <thead className="text-xs uppercase tracking-wider text-gray-500 border-b border-gray-800">
          <tr>
            <th className="px-4 py-4">Pos</th>

            <th className="px-4 py-4">{isDriver ? "Driver" : "Constructor"}</th>

            {isDriver && <th className="px-4 py-4">Team</th>}

            <th className="px-4 py-4 text-right">Points</th>
            <th className="px-4 py-4 text-right">Wins</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-800/70">
          {data.map((item) => (
            <tr
              key={item.position}
              className="text-gray-300 hover:bg-white/2 transition-colors"
            >
              <td className="px-4 py-4 font-bold text-gray-400">
                {String(item.position).padStart(2, "0")}
              </td>

              <td className="px-4 py-4 font-semibold text-gray-200">
                <div className="flex items-center gap-3">
                  {isDriver && (
                    <span className="text-xs font-bold text-gray-500 w-8">
                      {item.code}
                    </span>
                  )}

                  {isDriver ? item.driver : item.constructor}
                </div>
              </td>

              {isDriver && (
                <td className="px-4 py-4 text-gray-400">{item.constructor}</td>
              )}

              <td className="px-4 py-4 text-right font-semibold tabular-nums">
                {item.points.toLocaleString()}
              </td>

              <td className="px-4 py-4 text-right tabular-nums">{item.wins}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Championship() {
  const [activeTab, setActiveTab] = useState("drivers");

  const [driverStandings, setDriverStandings] = useState([]);
  const [constructorStandings, setConstructorStandings] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch both championship standings
  useEffect(() => {
    let ignore = false;

    const fetchStandings = async () => {
      try {
        setLoading(true);
        setError("");

        const [drivers, constructors] = await Promise.all([
          getDriverChampionship(),
          getConstructorChampionship(),
        ]);

        if (ignore) return;

        setDriverStandings(drivers);
        setConstructorStandings(constructors);
      } catch (err) {
        if (!ignore) {
          console.error("Failed to fetch championship standings:", err);
          setError("Unable to load championship standings.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchStandings();

    return () => {
      ignore = true;
    };
  }, []);

  const isDriver = activeTab === "drivers";

  const standings = isDriver ? driverStandings : constructorStandings;

  const podium = standings.slice(0, 3);

  // Top 10 points comparison
  const pointsChart = useMemo(() => {
    const topTen = standings.slice(0, 10);

    return {
      labels: topTen.map((item) => (isDriver ? item.code : item.constructor)),
      datasets: [
        {
          label: "Championship Points",
          data: topTen.map((item) => item.points),
          backgroundColor: topTen.map((item, index) =>
            index === 0 ? "#E10600" : "rgba(156, 163, 175, 0.55)",
          ),
          borderRadius: 5,
          barThickness: 20,
        },
      ],
    };
  }, [standings, isDriver]);

  return (
    <div className="space-y-10">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-300">
          CHAMPIONSHIP
        </h1>

        <p className="text-gray-500 text-sm mt-2">
          Final Formula One 2026 championship standings.
        </p>
      </div>

      {/* Championship selector */}
      <div className="flex gap-3 border-b border-gray-800">
        <button
          onClick={() => setActiveTab("drivers")}
          className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
            isDriver
              ? "text-[#E10600] border-[#E10600]"
              : "text-gray-500 border-transparent hover:text-gray-300"
          }`}
        >
          Drivers' Championship
        </button>

        <button
          onClick={() => setActiveTab("constructors")}
          className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
            !isDriver
              ? "text-[#E10600] border-[#E10600]"
              : "text-gray-500 border-transparent hover:text-gray-300"
          }`}
        >
          Constructors' Championship
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="text-center py-16 text-gray-400">
          <div className="w-8 h-8 border-2 border-gray-700 border-t-[#E10600] rounded-full animate-spin mx-auto mb-4" />
          Loading championship standings...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="border border-red-900/50 rounded-xl p-5 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* No data */}
      {!loading && !error && standings.length === 0 && (
        <div className="border border-gray-800 rounded-xl p-8 text-center text-gray-500">
          No championship standings available.
        </div>
      )}

      {/* Standings */}
      {!loading && !error && standings.length > 0 && (
        <>
          {/* Top three */}
          <section>
            <div className="mb-5">
              <h2 className="text-xl md:text-2xl font-bold text-gray-300">
                {isDriver ? "Drivers' Podium" : "Constructors' Top Three"}
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                The leading three in the final championship standings.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {podium.map((item, index) => (
                <PodiumCard
                  key={item.position}
                  item={item}
                  type={activeTab}
                  rank={index + 1}
                />
              ))}
            </div>
          </section>

          {/* Points chart */}
          <section>
            <div className="mb-5">
              <h2 className="text-xl md:text-2xl font-bold text-gray-300">
                Points Comparison
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                Top 10 {isDriver ? "drivers" : "constructors"} by championship
                points.
              </p>
            </div>

            <div className="border border-gray-800 rounded-xl p-4 md:p-6">
              <div className="h-95 md:h-110">
                <Bar data={pointsChart} options={chartOptions} />
              </div>
            </div>
          </section>

          {/* Complete standings */}
          <section>
            <div className="mb-5">
              <h2 className="text-xl md:text-2xl font-bold text-gray-300">
                Final Standings
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                Complete {isDriver ? "driver" : "constructor"} championship
                leaderboard.
              </p>
            </div>

            <div className="border border-gray-800 rounded-xl overflow-hidden">
              <StandingsTable data={standings} type={activeTab} />
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default Championship;

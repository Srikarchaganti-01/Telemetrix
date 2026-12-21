import React, { useEffect, useState } from "react";
import { getSchedule } from "../../services/scheduleService";
import { Link } from "react-router-dom";
import { getCountdown } from "../../Utils/Countdown";

function Hero() {
  const [nextRace, setNextRace] = useState(null);
  const [lastRace, setLastRace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [seasonComplete, setSeasonComplete] = useState(false);

  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    async function fetchNextRace() {
      try {
        const races = await getSchedule();

        const sortedRaces = [...races].sort((a, b) => a.round - b.round);

        const next = sortedRaces.find((race) => !race.status);

        if (next) {
          setNextRace(next);
        } else {
          setLastRace(sortedRaces[sortedRaces.length - 1] ?? null);
          setSeasonComplete(true);
        }
      } catch (error) {
        console.error("Failed to fetch schedule:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchNextRace();
  }, []);

  useEffect(() => {
    if (!nextRace) return;

    const updateCountdown = () => {
      setTimeLeft(getCountdown(nextRace.date));
    };

    updateCountdown();

    const timer = setInterval(updateCountdown, 1000);

    return () => clearInterval(timer);
  }, [nextRace]);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (seasonComplete) {
    return (
      <section className="min-h-[70vh] flex items-center px-8 flex-1">
        <div className="flex flex-col lg:flex-row w-full items-center gap-10">
          <div className="w-full lg:w-1/2">
            <p className="text-red-900 font-semibold mb-4 tracking-widest">
              2026 FORMULA ONE SEASON
            </p>

            <h1 className="font-orbitron text-4xl md:text-5xl lg:text-6xl font-bold mb-5">
              SEASON <span className="text-red-900">COMPLETED.</span>
            </h1>

            <p className="text-gray-400 text-lg mb-8 max-w-xl">
              That's a wrap on the 2026 Formula One season. The championship
              battles are over, the final chequered flag has fallen, and the
              records are set.
            </p>

            {lastRace && (
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 mb-8">
                <p className="text-xs text-gray-500 tracking-widest mb-2">
                  FINAL ROUND · ROUND {lastRace.roundNo}
                </p>

                <h2 className="text-2xl font-bold text-white mb-2">
                  {lastRace.gpName}
                </h2>

                <p className="text-gray-400">{lastRace.circuitName}</p>

                <p className="text-gray-500 text-sm mt-2">{lastRace.country}</p>
              </div>
            )}

            <div className="flex flex-wrap gap-4">
              <Link
                to="/race-trace"
                className="bg-red-950 hover:bg-red-900 px-6 py-3 rounded-lg transition-colors"
              >
                Explore Season Analytics
              </Link>

              <Link
                to="/standings"
                className="border border-red-800 hover:bg-red-950 px-6 py-3 rounded-lg transition-colors"
              >
                Final Standings
              </Link>
            </div>
          </div>

          <div className="w-full lg:w-1/2 flex flex-col items-center justify-center">
            {lastRace?.race_track && (
              <div className="w-full grayscale">
                <img
                  src={lastRace.race_track}
                  alt={lastRace.gpName}
                  className="w-full object-contain rounded-4xl"
                />
              </div>
            )}

            <div className="mt-8 text-center">
              <h2 className="font-orbitron text-3xl md:text-4xl text-red-900">
                2026
              </h2>
              <p className="text-gray-500 tracking-[0.3em] mt-2">
                THAT'S A WRAP
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!nextRace) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-gray-400">
        No season schedule available.
      </div>
    );
  }

  return (
    <section className="min-h-[70vh] flex items-center px-8 flex-1">
      <div className="flex flex-col lg:flex-row w-full items-center gap-8">
        <div className="w-full lg:w-1/2">
          <p className="text-red-900 font-semibold mb-3">NEXT RACE</p>

          <h1 className="font-orbitron text-4xl md:text-5xl lg:text-6xl mb-3">
            {nextRace.gpName}
          </h1>

          <p className="text-gray-400 text-xl mb-8">{nextRace.circuitName}</p>

          <div className="hidden md:flex flex-wrap gap-4 mb-8">
            {Object.entries(timeLeft).map(([unit, value]) => (
              <div
                key={unit}
                className="bg-zinc-900 p-4 rounded-lg text-center"
              >
                <h2 className="text-3xl font-orbitron">{value}</h2>
                <p className="text-sm text-gray-400 capitalize">{unit}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3 mb-5">
            <div>My time : {nextRace.myTime}</div>
            <div>Track time : {nextRace.trackTime}</div>
          </div>

          <div className="flex gap-4">
            <Link to="/schedule" className="bg-red-950 px-6 py-3 rounded-lg">
              View Schedule
            </Link>

            <Link
              to="/standings"
              className="border border-red-800 px-6 py-3 rounded-lg"
            >
              Standings
            </Link>
          </div>
        </div>

        <div className="w-full lg:w-1/2 h-full flex flex-col justify-between items-start gap-5 flex-1">
          <div className="grayscale bg-center bg-cover">
            <img
              src={nextRace.race_track}
              alt={nextRace.gpName}
              className="w-full h-full object-contain rounded-4xl"
            />
          </div>

          <div className="min-h-2/5 w-full flex flex-col items-start justify-between">
            <h1 className="text-red-900 lg:text-3xl text-4xl mb-5 lg:mb-0">
              Round no : {nextRace.roundNo}
            </h1>

            <div className="flex flex-col gap-1 lg:text-base text-gray-400 text-2xl mb-10 lg:mb-0">
              <h2>{nextRace.duration}</h2>
              <h2>Country : {nextRace.country}</h2>
              <h2>Circuit length : {nextRace.circuitLength} Km</h2>
              <h2>Total laps in Race : {nextRace.totalLaps}</h2>
              <h2>Lap Record : {nextRace.lapRecord}</h2>
              <h2>Record Holder: {nextRace.recordHolder}</h2>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;

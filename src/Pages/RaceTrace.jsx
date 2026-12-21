import React, { useState } from "react";
import { Navbar, Footer } from "../Components";
import RaceTraceSelector from "../Components/racetrace/RaceTraceSelector";
import RaceExplorer from "../Components/racetrace/RaceExplorer";
import LapAnalysis from "../Components/racetrace/LapAnalysis";
import PitstopAnalysis from "../Components/racetrace/PitstopAnalysis";
import Championship from "../Components/racetrace/Championship";
import DriverPerformance from "../Components/racetrace/DriverPerformance";

function RaceTrace() {
  const [activeSection, setActiveSection] = useState("race");
  const renderSection = () => {
    switch (activeSection) {
      case "race":
        return <RaceExplorer />;
      case "laps":
        return <LapAnalysis />;
      case "pitstops":
        return <PitstopAnalysis />;
      case "championship":
        return <Championship />;
      case "drivers":
        return <DriverPerformance />;
      default:
        return <RaceExplorer />;
    }
  };

  return (
    <div className="min-h-screen bg-[#15151e]">
      <Navbar />
      <RaceTraceSelector
        activeSection={activeSection}
        onSectionChange={setActiveSection}
      />
      <main className="max-w-400 mx-auto px-4 md:px-8 py-6 min-h-[65vh]">
        {renderSection()}
      </main>

      <Footer />
    </div>
  );
}

export default RaceTrace;

import React from "react";

const sections = [
  { id: "race", label: "Race Explorer" },
  { id: "laps", label: "Lap Analysis" },
  { id: "pitstops", label: "Pit Stops" },
  // { id: "championship", label: "Championship" },
  { id: "drivers", label: "Driver Performance" },
];

function RaceTraceSelector({ activeSection, onSectionChange }) {
  return (
    <div className="w-full">
      <div className="max-w-400 mx-auto px-2 md:px-8">
        <div className="flex gap-6 overflow-x-auto scrollbar-hide">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => onSectionChange(section.id)}
              className={`shrink-0 py-4 text-sm md:text-base font-medium border-b transition-colors duration-200 ${
                activeSection === section.id
                  ? "text-[#E10600] border-[#E10600]"
                  : "text-gray-400 border-transparent hover:text-white"
              }`}
            >
              {section.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default RaceTraceSelector;

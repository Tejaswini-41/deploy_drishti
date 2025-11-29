import { useState, useMemo } from "react";
import { useLocation } from "react-router-dom";

interface TrafficHourData {
  hour: number;
  severity: "LOW" | "MEDIUM" | "HIGH";
  congestion: number; // 0–1
}

export default function AnalyzeAreaTrafficResult() {
  const { state } = useLocation();
  const location = (state?.location as string) || "Unknown Location";
  const [isPM, setIsPM] = useState(false);

  // --- DUMMY DATA GENERATOR ---
    const data: TrafficHourData[] = useMemo(() => {
      const baseCongestion: Record<string, number> = {
        "Koregaon Park, Pune, Maharashtra": 0.4,
        "Kothrud, Pune, Maharashtra": 0.5,
        "Viman Nagar, Pune, Maharashtra": 0.6,
        "Wakad, Pune, Maharashtra": 0.7,
        "Hinjewadi, Pune, Maharashtra": 0.8,
        "Baner, Pune, Maharashtra": 0.6,
        "Aundh, Pune, Maharashtra": 0.5,
        "Hadapsar, Pune, Maharashtra": 0.7,
        "Bibwewadi, Pune, Maharashtra": 0.4,
        "Swargate, Pune, Maharashtra": 0.9,
      };
  
      const base = baseCongestion[location] ?? 0.5;
  
      const hours = Array.from({ length: 24 }, (_, i) => i);

    return hours.map((hour) => {
      let congestion = base;

      if (hour >= 7 && hour <= 10) congestion += 0.3; // morning peak
      if (hour >= 17 && hour <= 20) congestion += 0.35; // evening peak
      if (hour < 6) congestion -= 0.25; // night low

      congestion = Math.min(Math.max(congestion, 0.05), 1); // clamp 0.05–1

      let severity: "LOW" | "MEDIUM" | "HIGH" =
        congestion < 0.33
          ? "LOW"
          : congestion < 0.66
          ? "MEDIUM"
          : "HIGH";

      return {
        hour,
        severity,
        congestion,
      };
    });
  }, [location]);

  // Filter AM/PM
  const filteredData = data.filter((h) => (isPM ? h.hour >= 12 : h.hour < 12));

  const formatHour = (h: number) => {
    const hr = h % 12;
    return hr === 0 ? 12 : hr;
  };

  const getColor = (sev: string) => {
    switch (sev) {
      case "LOW":
        return "#4ade80"; // green
      case "MEDIUM":
        return "#facc15"; // yellow
      case "HIGH":
        return "#ef4444"; // red
      default:
        return "#d1d5db"; // gray
    }
  };

  return (
    <div className="px-10! py-32! rounded-2xl shadow-md bg-white w-full mx-auto!">
      {/* Header */}
      <div className="flex justify-between items-center mb-4!">
        <h2 className="text-xl font-bold">Traffic Clock — {location}</h2>

        {/* PM/AM Switch */}
        <div className="flex items-center gap-2! select-none">
          <span className={!isPM ? "font-semibold" : "text-gray-500"}>AM</span>

          <div
            onClick={() => setIsPM(!isPM)}
            className={`w-12! h-6! rounded-full p-1! cursor-pointer transition-all duration-300 flex items-center ${
              isPM ? "bg-indigo-600" : "bg-gray-400"
            }`}
          >
            <div
              className={`w-4! h-4! bg-white rounded-full shadow-md transform transition-all duration-300 ${
                isPM ? "translate-x-6" : "translate-x-0"
              }`}
            />
          </div>

          <span className={isPM ? "font-semibold" : "text-gray-500"}>PM</span>
        </div>
      </div>

      {/* Clock */}
      <div className="relative w-96 h-96! mx-auto!">
        {/* Inner circle */}
        {/* <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-56 h-56 rounded-full bg-indigo-50 border border-indigo-200" />
        </div> */}

        {/* Hour markers */}
        {filteredData.map((h, idx) => {
          const angle = (idx / filteredData.length) * 360;
          const rotate = `rotate(${angle}deg)`;
          const severityColor = getColor(h.severity);

          return (
            <div
              key={idx}
              className="absolute top-1/2 left-1/2 origin-center"
              style={{ transform: `${rotate} translate(0, -120px)` }}
            >
              <div
                className="w-10! h-10! rounded-full flex items-center justify-center text-xs font-bold text-white shadow-md"
                style={{ backgroundColor: severityColor }}
              >
                {formatHour(h.hour)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const tabs = [
  { label: "일", value: "day" },
  { label: "주", value: "week" },
  { label: "월", value: "month" },
  { label: "3개월", value: "3month" },
  { label: "1년", value: "year" },
] as const;

export type ChartType = (typeof tabs)[number]["value"];

interface ChartTabsProps {
  value: ChartType;
  onChange: (value: ChartType) => void;
}

export default function ChartTabs({ value, onChange }: ChartTabsProps) {
  return (
    <div className="flex justify-center gap-3 py-3">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => onChange(tab.value)}
          className={`px-4 py-1 rounded-full text-sm font-medium transition
          ${
            value === tab.value
              ? "bg-primary text-white shadow"
              : "text-gray-500"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

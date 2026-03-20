const tabs = [
  { label: "1분", value: "1min" },
  { label: "5분", value: "5min" },
  { label: "15분", value: "15min" },
  { label: "일", value: "day" },
  { label: "주", value: "week" },
  { label: "월", value: "month" },
] as const;

export type ChartType = (typeof tabs)[number]["value"];

interface ChartTabsProps {
  value: ChartType;
  onChange: (value: ChartType) => void;
}

export default function ChartTabs({ value, onChange }: ChartTabsProps) {
  const isMinuteTab = (tabValue: string) =>
    ["1min", "5min", "15min"].includes(tabValue);
  return (
    <div className="flex justify-center gap-3 py-3">
      {tabs.map((tab) => {
        const isSelected = value === tab.value;
        const isMinute = isMinuteTab(tab.value);
        let selectedClass = "";
        if (isSelected) {
          selectedClass = isMinute
            ? "bg-secondary text-white shadow"
            : "bg-primary text-white shadow";
        } else {
          selectedClass = "text-gray-500";
        }
        return (
          <button
            key={tab.value}
            onClick={() => onChange(tab.value)}
            className={`px-4 py-1 rounded-full text-sm font-medium transition ${selectedClass}`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

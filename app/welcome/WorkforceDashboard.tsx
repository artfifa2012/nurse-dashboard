// "use client";
import React, { useEffect, useState } from "react";
import { DatePicker } from "antd";
import "antd/dist/reset.css";
// import dayjs, { Dayjs } from "dayjs";
import dayjs from "dayjs";
import { Dayjs } from "dayjs";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadialBarChart,
  RadialBar,
} from "recharts";

const { RangePicker } = DatePicker;

type Workload = {
  date: string;
  patientsTotal: number;
  byCategory: { category: string; count: number }[];
};

type WorkforceSummary = {
  total: number;
  nurses: number;
  nonRn: number;
  onDuty: number;
};

const COLORS = ["#4f46e5", "#06b6d4", "#f59e0b", "#ef4444", "#10b981"];
const productivity = 97.82;

// Generate mock data
const generateMockData = () => {
  const data: Record<string, { workload: Workload; workforce: WorkforceSummary }> = {};
  const categories = ["ICU", "CCU", "Ward A", "Ward B", "ER"];
  const start = new Date();
  start.setMonth(start.getMonth() - 6);

  for (let i = 0; i < 365; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split("T")[0];

    const workload: Workload = {
      date: dateStr,
      patientsTotal: Math.floor(500 + Math.random() * 500),
      byCategory: categories.map((cat) => ({
        category: cat,
        count: Math.floor(Math.random() * 200),
      })),
    };

    const workforce: WorkforceSummary = {
      total: Math.floor(900 + Math.random() * 200),
      nurses: Math.floor(400 + Math.random() * 100),
      nonRn: Math.floor(50 + Math.random() * 50),
      onDuty: Math.floor(150 + Math.random() * 50),
    };

    data[dateStr] = { workload, workforce };
  }

  return data;
};

const mockData = generateMockData();

const staffmixPieData = (summary: WorkforceSummary) => [
  { name: "RN", value: summary.nurses },
  { name: "Non-RN", value: summary.nonRn },
];

type Theme = "dark" | "day" | "neon";

const themeStyles: Record<
  Theme,
  { bg: string; text: string; border: string; card: string }
> = {
  dark: {
    bg: "bg-slate-900",
    text: "text-gray-100",
    border: "border-blue-500/50",
    card: "bg-black/30 backdrop-blur-md border border-blue-500/50",
  },
  day: {
    bg: "bg-white",
    text: "text-gray-900",
    border: "border-gray-300",
    card: "bg-white/70 backdrop-blur-md border border-gray-300",
  },
  neon: {
    bg: "bg-black",
    text: "text-green-400",
    border: "border-pink-500/70",
    card: "bg-black/30 backdrop-blur-md border border-pink-500/70",
  },
};

const WorkforceDashboard: React.FC = () => {
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs]>([dayjs(), dayjs()]);
  const [workload, setWorkload] = useState<Workload | null>(null);
  const [summary, setSummary] = useState<WorkforceSummary | null>(null);
  const [theme, setTheme] = useState<Theme>("dark");

  // Aggregate data for the selected range
  useEffect(() => {
    const [start, end] = dateRange;
    const dates: string[] = [];
    let current = start;
    while (current.isBefore(end.add(1, "day"), "day")) {
      dates.push(current.format("YYYY-MM-DD"));
      current = current.add(1, "day");
    }

    let totalPatients = 0;
    const categoryMap: Record<string, number> = {};
    let totalWorkforce = 0,
      totalNurses = 0,
      totalNonRn = 0,
      totalOnDuty = 0;

    dates.forEach((dateStr) => {
      const dataForDay = mockData[dateStr];
      if (dataForDay) {
        totalPatients += dataForDay.workload.patientsTotal;
        dataForDay.workload.byCategory.forEach((b) => {
          categoryMap[b.category] = (categoryMap[b.category] || 0) + b.count;
        });
        totalWorkforce += dataForDay.workforce.total;
        totalNurses += dataForDay.workforce.nurses;
        totalNonRn += dataForDay.workforce.nonRn;
        totalOnDuty += dataForDay.workforce.onDuty;
      }
    });

    setWorkload({
      date: `${start.format("MM/DD/YYYY")} - ${end.format("MM/DD/YYYY")}`,
      patientsTotal: totalPatients,
      byCategory: Object.entries(categoryMap).map(([category, count]) => ({
        category,
        count,
      })),
    });

    setSummary({
      total: totalWorkforce,
      nurses: totalNurses,
      nonRn: totalNonRn,
      onDuty: totalOnDuty,
    });
  }, [dateRange]);

  if (!workload || !summary) return <div>Loading...</div>;

  const barData = workload.byCategory.map((b) => ({ name: b.category, value: b.count }));
  const gaugeData = [{ name: "productivity", value: productivity }];
  const t = themeStyles[theme];

 return (
  <div className={`${t.bg} ${t.text} min-h-screen p-6 font-sans transition-colors duration-500`}>
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <header className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <div>
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400 glow">
            ภาระงานบุคลากรทางการพยาบาล
          </h1>
          <p className="text-sm mt-1 flex items-center gap-2">
            Nursing Organization Dashboard •
            <RangePicker
              className="ml-2 bg-black/30 backdrop-blur-md border border-blue-500/50 text-gray-200 rounded px-2 py-1 hover:glow transition-all"
              value={dateRange}
              onChange={(dates) => dates && setDateRange([dates[0]!, dates[1]!])}
              format="MM/DD/YYYY"
            />
          </p>
        </div>

        {/* Theme switcher */}
        <div className="flex gap-2 mt-2 md:mt-0">
          <button
            className="px-3 py-1 rounded bg-gray-800 hover:bg-gray-700 transition-all"
            onClick={() => setTheme("dark")}
          >
            Dark
          </button>
          <button
            className="px-3 py-1 rounded bg-yellow-300 hover:bg-yellow-400 text-black transition-all"
            onClick={() => setTheme("day")}
          >
            Day
          </button>
          <button
            className="px-3 py-1 rounded bg-pink-500 hover:bg-pink-600 text-white transition-all"
            onClick={() => setTheme("neon")}
          >
            Neon
          </button>
        </div>
      </header>

      {/* Dashboard content */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="col-span-1 lg:col-span-2 space-y-6">
          {/* Workload */}
          <div className={`${t.card} rounded-2xl p-6 shadow-glow`}>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm text-blue-300">Workload</h2>
                <div className="text-2xl font-bold mt-2 text-white glow">
                  จำนวนผู้ป่วย {workload.patientsTotal} ราย
                </div>
                <div className="text-xs text-gray-400 mt-1">ช่วงวันที่ {workload.date}</div>
              </div>
              <div className="w-40 h-24">
                <ResponsiveContainer width="100%" height={80}>
                  <BarChart data={barData} layout="vertical">
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="name" hide />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'rgba(0,0,0,0.7)', border: '1px solid #4f46e5' }}
                    />
                    <Bar dataKey="value" radius={[6, 6, 6, 6]}>
                      {barData.map((_, idx) => (
                        <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Workforce summary */}
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className={`${t.card} rounded-lg p-4 glow`}>
                <div className="text-xs text-blue-300">Total Workforce</div>
                <div className="text-2xl font-bold text-white mt-1">{summary.total}</div>
                <div className="text-xs text-gray-400 mt-1">รวมช่วงวัน</div>
              </div>
              <div className={`${t.card} rounded-lg p-4 glow`}>
                <div className="text-xs text-blue-300">On Duty</div>
                <div className="text-2xl font-bold text-white mt-1">{summary.onDuty}</div>
                <div className="text-xs text-gray-400 mt-1">รวมช่วงวัน</div>
              </div>
            </div>
          </div>

          {/* Productivity */}
          <div className={`${t.card} rounded-2xl p-6 flex gap-6 items-center shadow-glow`}>
            <div style={{ width: 200, height: 160 }}>
              <ResponsiveContainer width={200} height={160}>
                <RadialBarChart
                  innerRadius="70%"
                  outerRadius="100%"
                  data={gaugeData}
                  startAngle={180}
                  endAngle={0}
                >
                  <RadialBar background dataKey="value" cornerRadius={10} fill="#4f46e5" />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex-1">
              <div className="text-sm text-blue-300">Productivity</div>
              <div className="text-3xl font-bold text-white glow">{productivity}%</div>
              <div className="text-xs text-gray-400 mt-2">ประสิทธิภาพการมอบหมายงานเหมาะสม</div>

              <div className="mt-4">
                <ResponsiveContainer width="100%" height={120}>
                  <BarChart data={barData}>
                    <XAxis dataKey="name" stroke="#8b5cf6" />
                    <YAxis stroke="#8b5cf6" />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'rgba(0,0,0,0.7)', border: '1px solid #4f46e5' }}
                    />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                      {barData.map((_, idx) => (
                        <Cell key={`c-${idx}`} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className={`${t.card} rounded-2xl p-6 shadow-glow`}>
            <h3 className="font-semibold text-blue-300">รายละเอียดแต่ละกลุ่มงาน</h3>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
              {workload.byCategory.map((g) => (
                <div key={g.category} className={`${t.card} rounded-lg p-4 glow`}>
                  <div className="text-xs text-blue-300">{g.category}</div>
                  <div className="text-xl font-bold text-white mt-1">{g.count}</div>
                  <div className="text-xs text-gray-400 mt-1">รายละเอียดเพิ่มเติม...</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column */}
        <aside className="space-y-6">
          {/* Staffmix */}
          <div className={`${t.card} rounded-2xl p-6 shadow-glow`}>
            <h4 className="text-sm text-blue-300">Staffmix</h4>
            <div className="mt-4 flex items-center gap-4">
              <div style={{ width: 140, height: 140 }}>
                <ResponsiveContainer width={140} height={140}>
                  <PieChart>
                    <Pie
                      data={staffmixPieData(summary)}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={30}
                      outerRadius={60}
                      label
                    >
                      {staffmixPieData(summary).map((_, idx) => (
                        <Cell key={`pie-${idx}`} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div>
                <div className="text-xs text-blue-300">RN : Non-RN</div>
                <div className="text-2xl font-bold text-white mt-1">
                  {summary.nurses} : {summary.nonRn}
                </div>
                <div className="text-xs text-gray-400 mt-2">สัดส่วนบุคลากร</div>
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className={`${t.card} rounded-2xl p-6 shadow-glow`}>
            <h4 className="text-sm text-blue-300">สรุปสถิติ</h4>
            <ul className="mt-3 text-sm text-gray-200 space-y-2">
              <li>จำนวนพยาบาลรวม: <strong>{summary.nurses}</strong></li>
              <li>จำนวนบุคลากรที่มีทักษะ: <strong>{summary.nonRn}</strong></li>
              <li>จำนวนผู้ป่วยทั้งหมด: <strong>{workload.patientsTotal}</strong></li>
              <li>Productivity: <strong>{productivity}%</strong></li>
            </ul>
          </div>

          {/* Quick actions */}
          <div className={`${t.card} rounded-2xl p-6 shadow-glow`}>
            <h4 className="text-sm text-blue-300">Quick actions</h4>
            <div className="mt-4 flex flex-col gap-2">
              <button className="px-3 py-2 rounded bg-blue-800/80 hover:bg-blue-600/70 glow transition-all">
                Export CSV
              </button>
              <button className="px-3 py-2 rounded bg-purple-800/80 hover:bg-purple-600/70 glow transition-all">
                ดูรายละเอียดกลุ่มงาน
              </button>
            </div>
          </div>
        </aside>
      </section>

      <footer className="mt-8 text-xs text-gray-500 text-center">
        Mock data generated locally • For demo purposes
      </footer>
    </div>
  </div>
);

};

export default WorkforceDashboard;

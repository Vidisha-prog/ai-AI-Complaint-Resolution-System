import { useEffect, useMemo, useState } from 'react';
import { Activity } from 'lucide-react';
import { getComplaints } from '../../utils/api';

const STATUS_COLORS = {
  Pending: '#ffd166',
  'In Progress': '#6c63ff',
  Resolved: '#00e5a0',
  Closed: '#22c55e'
};

const PRIORITY_COLORS = {
  LOW: '#60a5fa',
  NORMAL: '#6c63ff',
  HIGH: '#f97316',
  URGENT: '#ff4d6d'
};

const formatShortDate = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

const parseIsoDate = (value) => {
  if (!value) return null;
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return null;
  dt.setHours(0, 0, 0, 0);
  return dt;
};

export const Analytics = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await getComplaints(null, true);
        setComplaints(Array.isArray(data) ? data : []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const statusData = useMemo(() => {
    const map = { Pending: 0, 'In Progress': 0, Resolved: 0, Closed: 0 };
    complaints.forEach((c) => {
      if (map[c.status] !== undefined) map[c.status] += 1;
    });
    return Object.entries(map).map(([label, value]) => ({ label, value, color: STATUS_COLORS[label] }));
  }, [complaints]);

  const deptData = useMemo(() => {
    const map = {};
    complaints.forEach((c) => {
      const key = c.department || 'Unassigned';
      map[key] = (map[key] || 0) + 1;
    });
    return Object.entries(map)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);
  }, [complaints]);

  const priorityData = useMemo(() => {
    const map = { LOW: 0, NORMAL: 0, HIGH: 0, URGENT: 0 };
    complaints.forEach((c) => {
      const key = (c.priority || '').toUpperCase();
      if (map[key] !== undefined) map[key] += 1;
    });
    return Object.entries(map).map(([label, value]) => ({ label, value, color: PRIORITY_COLORS[label] }));
  }, [complaints]);

  const trendData = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const buckets = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      buckets.push({ key: d.toISOString().slice(0, 10), label: formatShortDate(d), value: 0 });
    }

    const bucketMap = Object.fromEntries(buckets.map((b) => [b.key, b]));
    complaints.forEach((c) => {
      const parsed = parseIsoDate(c.date);
      if (!parsed) return;
      const key = parsed.toISOString().slice(0, 10);
      if (bucketMap[key]) bucketMap[key].value += 1;
    });

    return buckets;
  }, [complaints]);

  const total = complaints.length;
  const maxDept = Math.max(...deptData.map((d) => d.value), 1);
  const maxPriority = Math.max(...priorityData.map((d) => d.value), 1);
  const maxTrend = Math.max(...trendData.map((d) => d.value), 1);

  const trendPoints = trendData
    .map((p, i) => `${(i / Math.max(trendData.length - 1, 1)) * 100},${100 - (p.value / maxTrend) * 100}`)
    .join(' ');

  const donutStops = (() => {
    const totalCount = Math.max(statusData.reduce((acc, s) => acc + s.value, 0), 1);
    let running = 0;
    return statusData
      .filter((s) => s.value > 0)
      .map((s) => {
        const start = (running / totalCount) * 100;
        running += s.value;
        const end = (running / totalCount) * 100;
        return `${s.color} ${start}% ${end}%`;
      })
      .join(', ');
  })();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[55vh]">
        <Activity className="text-accent animate-spin" size={36} />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <h1 className="text-2xl font-heading font-bold text-white">Analytics Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-surface border border-border rounded-xl p-4">
          <p className="text-xs uppercase tracking-wider text-muted">Total Complaints</p>
          <p className="text-3xl font-heading font-bold mt-2">{total}</p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-4">
          <p className="text-xs uppercase tracking-wider text-muted">Pending + In Progress</p>
          <p className="text-3xl font-heading font-bold mt-2">
            {statusData.find((s) => s.label === 'Pending')?.value + statusData.find((s) => s.label === 'In Progress')?.value}
          </p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-4">
          <p className="text-xs uppercase tracking-wider text-muted">Resolved + Closed</p>
          <p className="text-3xl font-heading font-bold mt-2">
            {statusData.find((s) => s.label === 'Resolved')?.value + statusData.find((s) => s.label === 'Closed')?.value}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-surface border border-border rounded-xl p-6">
          <h2 className="text-lg font-heading font-semibold mb-4">Complaints Trend (Last 7 Days)</h2>
          <div className="h-56 bg-bg/40 border border-border rounded-lg p-4">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <polyline
                fill="none"
                stroke="#6c63ff"
                strokeWidth="2.5"
                points={trendPoints}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {trendData.map((p, i) => (
                <circle
                  key={p.label}
                  cx={(i / Math.max(trendData.length - 1, 1)) * 100}
                  cy={100 - (p.value / maxTrend) * 100}
                  r="1.8"
                  fill="#00e5a0"
                />
              ))}
            </svg>
          </div>
          <div className="grid grid-cols-7 gap-1 text-[11px] mt-3 text-muted">
            {trendData.map((p) => (
              <div key={p.label} className="text-center">
                <div>{p.label}</div>
                <div className="text-white mt-1">{p.value}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-surface border border-border rounded-xl p-6">
          <h2 className="text-lg font-heading font-semibold mb-4">Status Distribution</h2>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div
              className="w-40 h-40 rounded-full relative shrink-0"
              style={{ background: donutStops ? `conic-gradient(${donutStops})` : '#2a2a3d' }}
            >
              <div className="absolute inset-5 rounded-full bg-surface flex items-center justify-center text-sm font-semibold">
                {total} total
              </div>
            </div>
            <div className="w-full space-y-3">
              {statusData.map((s) => (
                <div key={s.label} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                    <span>{s.label}</span>
                  </div>
                  <span className="font-bold">{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-surface border border-border rounded-xl p-6">
          <h2 className="text-lg font-heading font-semibold mb-4">Department Workload</h2>
          <div className="space-y-3">
            {deptData.length === 0 && <p className="text-muted text-sm">No complaint data available.</p>}
            {deptData.map((d) => (
              <div key={d.label}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-[#e8e8f0]">{d.label}</span>
                  <span className="font-bold">{d.value}</span>
                </div>
                <div className="w-full bg-border rounded-full h-2.5">
                  <div
                    className="h-2.5 rounded-full bg-accent transition-all duration-700"
                    style={{ width: `${(d.value / maxDept) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-surface border border-border rounded-xl p-6">
          <h2 className="text-lg font-heading font-semibold mb-4">Priority Split</h2>
          <div className="space-y-3">
            {priorityData.map((p) => (
              <div key={p.label}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{p.label}</span>
                  <span className="font-bold">{p.value}</span>
                </div>
                <div className="w-full bg-border rounded-full h-2.5">
                  <div
                    className="h-2.5 rounded-full transition-all duration-700"
                    style={{ width: `${(p.value / maxPriority) * 100}%`, backgroundColor: p.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

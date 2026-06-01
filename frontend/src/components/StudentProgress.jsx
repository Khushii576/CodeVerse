import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  BookCheck,
  CheckCircle2,
  Flame,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import axiosClient from '../utils/axiosClient';

const DIFFICULTY_COLORS = ['#20a4f3', '#16c79a', '#f59e0b'];
const STATUS_COLORS = ['#16c79a', '#ef4444', '#f59e0b', '#60a5fa'];

const MetricCard = ({ icon: Icon, label, value, helper, accentClass }) => (
  <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4 shadow-lg shadow-black/15 backdrop-blur-sm">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-slate-400">{label}</p>
        <h3 className="mt-2 text-3xl font-semibold text-slate-100">{value}</h3>
        {helper && <p className="mt-1 text-sm text-slate-400">{helper}</p>}
      </div>
      <div className={`rounded-2xl p-3 ${accentClass}`}>
        <Icon size={18} className="text-white" />
      </div>
    </div>
  </div>
);

const ChartCard = ({ title, description, children, emptyState }) => (
  <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-slate-950/80 to-slate-900/70 p-5 shadow-2xl shadow-black/20 backdrop-blur-md">
    <div className="mb-4">
      <h3 className="text-lg font-semibold text-slate-50">{title}</h3>
      <p className="mt-1 text-sm text-slate-400">{description}</p>
    </div>
    <div className="h-72 md:h-80">{emptyState || children}</div>
  </div>
);

function StudentProgress() {
  const { user } = useSelector((state) => state.auth);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSummary = async () => {
      if (!user) {
        setSummary(null);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const { data } = await axiosClient.get('/problem/progressSummary');
        setSummary(data);
        setError('');
      } catch (err) {
        setError('Progress summary load nahi ho paya.');
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, [user]);

  const difficultyData = useMemo(() => {
    if (!summary) return [];

    return [
      { name: 'Easy', value: summary.difficultyBreakdown?.easy || 0 },
      { name: 'Medium', value: summary.difficultyBreakdown?.medium || 0 },
      { name: 'Hard', value: summary.difficultyBreakdown?.hard || 0 },
    ];
  }, [summary]);

  const statusData = useMemo(() => {
    if (!summary) return [];

    return [
      { name: 'Accepted', value: summary.statusBreakdown?.accepted || 0 },
      { name: 'Wrong', value: summary.statusBreakdown?.wrong || 0 },
      { name: 'Error', value: summary.statusBreakdown?.error || 0 },
      { name: 'Pending', value: summary.statusBreakdown?.pending || 0 },
    ];
  }, [summary]);

  const solvedRate = summary?.totalProblems ? Math.round((summary.totalSolved / summary.totalProblems) * 100) : 0;

  if (loading) {
    return (
      <section className="surface-panel p-6 md:p-8 mb-6 animate-pulse">
        <div className="h-7 w-64 rounded bg-slate-700/70" />
        <div className="mt-3 h-4 w-96 max-w-full rounded bg-slate-700/50" />
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="h-28 rounded-2xl bg-slate-800/70" />
          <div className="h-28 rounded-2xl bg-slate-800/70" />
          <div className="h-28 rounded-2xl bg-slate-800/70" />
          <div className="h-28 rounded-2xl bg-slate-800/70" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="surface-panel p-6 md:p-8 mb-6">
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-100">
          {error}
        </div>
      </section>
    );
  }

  if (!summary) return null;

  const hasDifficultyData = difficultyData.some((item) => item.value > 0);
  const hasStatusData = statusData.some((item) => item.value > 0);

  return (
    <section className="surface-panel relative overflow-hidden p-6 md:p-8 mb-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(32,164,243,0.18),transparent_34%),radial-gradient(circle_at_bottom_left,rgba(22,199,154,0.16),transparent_28%)]" />
      <div className="relative z-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.26em] text-cyan-200/80">Student progress</p>
            <h2 className="mt-2 text-3xl md:text-4xl font-bold text-slate-50">
              {user?.firstName ? `${user.firstName}'s coding dashboard` : 'Your coding dashboard'}
            </h2>
            <p className="mt-2 max-w-2xl text-sm md:text-base text-slate-300">
              View solved problems, accuracy, and difficulty distribution in one place. This section provides a clear visual summary of your daily practice.
            </p>
          </div>
          <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-3 text-cyan-100">
            <div className="flex items-center gap-2 text-sm font-medium">
              <TrendingUp size={16} />
              {summary.totalSolved} solved problems
            </div>
            <p className="mt-1 text-xs text-cyan-100/80">{solvedRate}% overall problem coverage</p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            icon={CheckCircle2}
            label="Solved"
            value={summary.totalSolved}
            helper={`${summary.totalProblems || 0} total problems me se`}
            accentClass="bg-gradient-to-br from-cyan-500 to-blue-600"
          />
          <MetricCard
            icon={Target}
            label="Accuracy"
            value={`${summary.accuracy}%`}
            helper={`${summary.acceptedAttempts} accepted out of ${summary.totalAttempts} attempts`}
            accentClass="bg-gradient-to-br from-emerald-500 to-teal-600"
          />
          <MetricCard
            icon={Flame}
            label="Easy Solved"
            value={summary.easySolved}
            helper="A strong foundation in easier problems"
            accentClass="bg-gradient-to-br from-amber-500 to-orange-600"
          />
          <MetricCard
            icon={BookCheck}
            label="Completion"
            value={`${summary.completionRate}%`}
            helper="All available problems ke against"
            accentClass="bg-gradient-to-br from-violet-500 to-fuchsia-600"
          />
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <ChartCard
            title="Difficulty Mix"
            description="A breakdown of your solved problems by difficulty level."
            emptyState={!hasDifficultyData && (
              <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-white/10 bg-slate-950/40 text-slate-400">
                No solved problems yet.
              </div>
            )}
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={difficultyData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={92}
                  paddingAngle={3}
                  stroke="rgba(15, 23, 42, 0.4)"
                >
                  {difficultyData.map((entry, index) => (
                    <Cell key={`difficulty-${entry.name}`} fill={DIFFICULTY_COLORS[index % DIFFICULTY_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: 'rgba(9, 17, 31, 0.96)',
                    border: '1px solid rgba(148, 163, 184, 0.18)',
                    borderRadius: '14px',
                    color: '#e2e8f0',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title="Submission Outcomes"
            description="A live snapshot of your submission outcomes: accepted, wrong, error, and pending."
            emptyState={!hasStatusData && (
              <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-white/10 bg-slate-950/40 text-slate-400">
                No submission history available yet.
              </div>
            )}
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={92}
                  paddingAngle={3}
                  stroke="rgba(15, 23, 42, 0.4)"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`status-${entry.name}`} fill={STATUS_COLORS[index % STATUS_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: 'rgba(9, 17, 31, 0.96)',
                    border: '1px solid rgba(148, 163, 184, 0.18)',
                    borderRadius: '14px',
                    color: '#e2e8f0',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

      </div>
    </section>
  );
}

export default StudentProgress;
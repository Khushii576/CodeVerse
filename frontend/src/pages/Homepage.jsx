import { useEffect, useState } from 'react';
import { NavLink } from 'react-router'; // Fixed import
import { useDispatch, useSelector } from 'react-redux';
import { UserRound, ChevronDown } from 'lucide-react';
import axiosClient from '../utils/axiosClient';
import { logoutUser } from '../authSlice';
import StudentProgress from '../components/StudentProgress';

const statusOptions = [
  { value: 'all', label: 'All Problems' },
  { value: 'solved', label: 'Solved Problems' },
];

const difficultyOptions = [
  { value: 'all', label: 'All Difficulties' },
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

const tagOptions = [
  { value: 'all', label: 'All Tags' },
  { value: 'array', label: 'Array' },
  { value: 'linkedList', label: 'Linked List' },
  { value: 'graph', label: 'Graph' },
  { value: 'dp', label: 'DP' },
];

function Homepage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [problems, setProblems] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [activeView, setActiveView] = useState('practice');
  const [filters, setFilters] = useState({
    difficulty: 'all',
    tag: 'all',
    status: 'all' 
  });
  const [activeDropdown, setActiveDropdown] = useState(null);

  useEffect(() => {
    const fetchProblems = async () => {
      try {
        const { data } = await axiosClient.get('/problem/getAllProblem');
        setProblems(data);
      } catch (error) {
        console.error('Error fetching problems:', error);
      }
    };

    const fetchSolvedProblems = async () => {
      try {
        const { data } = await axiosClient.get('/problem/problemSolvedByUser');
        setSolvedProblems(data);
      } catch (error) {
        console.error('Error fetching solved problems:', error);
      }
    };

    fetchProblems();
    if (user) fetchSolvedProblems();
  }, [user]);

  const handleLogout = () => {
    dispatch(logoutUser());
    setSolvedProblems([]); // Clear solved problems on logout
  };

  const filteredProblems = problems.filter(problem => {
    const difficultyMatch = filters.difficulty === 'all' || problem.difficulty === filters.difficulty;
    const tagMatch = filters.tag === 'all' || problem.tags === filters.tag;
    const statusMatch = filters.status === 'all' || 
                      solvedProblems.some(sp => sp._id === problem._id);
    return difficultyMatch && tagMatch && statusMatch;
  });

  const getLabel = (options, value) => options.find((option) => option.value === value)?.label || '';

  return (
    <div className="app-shell">
      <nav className="glass-nav px-4 md:px-8">
        <div className="navbar max-w-6xl mx-auto">
          <div className="flex-1">
            <NavLink to="/" className="btn btn-ghost text-xl brand-title text-slate-100 hover:bg-slate-800/40">
              AlgoVerse
            </NavLink>
            <span className="hidden md:inline text-sm text-slate-400 ml-3">Sharpen your coding instincts daily</span>
          </div>
          <div className="flex-none gap-4">
            <div className="dropdown dropdown-end relative">
              <div tabIndex={0} className="btn btn-ghost border border-slate-700/60 hover:bg-slate-800/50 text-slate-100 gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-cyan-500/15 text-cyan-200 border border-cyan-400/20">
                  <UserRound size={15} />
                </span>
                {user?.firstName}
                <ChevronDown size={14} className="text-slate-400" />
              </div>
              <ul className="mt-3 p-2 shadow menu menu-sm dropdown-content bg-slate-900 border border-slate-700/70 rounded-box w-52 text-slate-200 !absolute !right-0 !left-auto origin-top-right">
                <li><button onClick={handleLogout} className="justify-start">Logout</button></li>
                {user.role=='admin'&&<li><NavLink to="/admin" className="justify-start">Admin</NavLink></li>}
              </ul>
            </div>
          </div>
        </div>
      </nav>

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-6 md:px-8 md:py-8 fade-up">
        <section className="surface-panel p-4 md:p-5 mb-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.26em] text-cyan-200/80">Workspace</p>
              <h2 className="mt-1 text-lg md:text-xl font-semibold text-slate-50">
                {activeView === 'dashboard' ? 'Student progress dashboard' : 'Problem practice section'}
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                {activeView === 'dashboard'
                  ? 'Track solved problems, accuracy, and difficulty breakdown in a dedicated dashboard.'
                  : 'Practice problems are shown in a dedicated section with filters and solved state.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveView('practice')}
                className={`btn btn-sm ${activeView === 'practice' ? 'btn-primary' : 'btn-outline border-slate-700 text-slate-200 hover:bg-slate-800/60'}`}
              >
                Problem List
              </button>
              <button
                type="button"
                onClick={() => setActiveView('dashboard')}
                className={`btn btn-sm ${activeView === 'dashboard' ? 'btn-primary' : 'btn-outline border-slate-700 text-slate-200 hover:bg-slate-800/60'}`}
              >
                Student Progress
              </button>
            </div>
          </div>
        </section>

        {activeView === 'dashboard' ? (
          <StudentProgress />
        ) : (
          <>
            <section className="surface-panel p-5 md:p-6 mb-6">
              <div className="flex flex-col gap-4 md:gap-5">
                <div className="flex flex-wrap gap-3">
                  <span className="stat-chip">Total: {problems.length}</span>
                  <span className="stat-chip">Solved: {solvedProblems.length}</span>
                  <span className="stat-chip">Visible: {filteredProblems.length}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
                  <div className="dropdown w-full" onBlur={() => setActiveDropdown(null)}>
                    <button
                      type="button"
                      className="w-full h-14 px-4 rounded-lg border border-slate-700 bg-slate-900/60 text-slate-100 text-left flex items-center justify-between"
                      onClick={() => setActiveDropdown(activeDropdown === 'status' ? null : 'status')}
                    >
                      <span>{getLabel(statusOptions, filters.status)}</span>
                      <ChevronDown size={16} className={`text-slate-400 transition-transform ${activeDropdown === 'status' ? 'rotate-180' : ''}`} />
                    </button>
                    {activeDropdown === 'status' && (
                      <ul className="mt-2 p-1 rounded-lg border border-slate-700 bg-slate-900 shadow-xl w-full z-30 absolute">
                        {statusOptions.map((option) => (
                          <li key={option.value}>
                            <button
                              type="button"
                              className={`w-full text-left px-3 py-2 rounded-md transition-colors ${filters.status === option.value ? 'bg-cyan-500/20 text-cyan-200' : 'text-slate-200 hover:bg-slate-800'}`}
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => {
                                setFilters({ ...filters, status: option.value });
                                setActiveDropdown(null);
                              }}
                            >
                              {option.label}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="dropdown w-full" onBlur={() => setActiveDropdown(null)}>
                    <button
                      type="button"
                      className="w-full h-14 px-4 rounded-lg border border-slate-700 bg-slate-900/60 text-slate-100 text-left flex items-center justify-between"
                      onClick={() => setActiveDropdown(activeDropdown === 'difficulty' ? null : 'difficulty')}
                    >
                      <span>{getLabel(difficultyOptions, filters.difficulty)}</span>
                      <ChevronDown size={16} className={`text-slate-400 transition-transform ${activeDropdown === 'difficulty' ? 'rotate-180' : ''}`} />
                    </button>
                    {activeDropdown === 'difficulty' && (
                      <ul className="mt-2 p-1 rounded-lg border border-slate-700 bg-slate-900 shadow-xl w-full z-30 absolute">
                        {difficultyOptions.map((option) => (
                          <li key={option.value}>
                            <button
                              type="button"
                              className={`w-full text-left px-3 py-2 rounded-md transition-colors ${filters.difficulty === option.value ? 'bg-cyan-500/20 text-cyan-200' : 'text-slate-200 hover:bg-slate-800'}`}
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => {
                                setFilters({ ...filters, difficulty: option.value });
                                setActiveDropdown(null);
                              }}
                            >
                              {option.label}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="dropdown w-full" onBlur={() => setActiveDropdown(null)}>
                    <button
                      type="button"
                      className="w-full h-14 px-4 rounded-lg border border-slate-700 bg-slate-900/60 text-slate-100 text-left flex items-center justify-between"
                      onClick={() => setActiveDropdown(activeDropdown === 'tag' ? null : 'tag')}
                    >
                      <span>{getLabel(tagOptions, filters.tag)}</span>
                      <ChevronDown size={16} className={`text-slate-400 transition-transform ${activeDropdown === 'tag' ? 'rotate-180' : ''}`} />
                    </button>
                    {activeDropdown === 'tag' && (
                      <ul className="mt-2 p-1 rounded-lg border border-slate-700 bg-slate-900 shadow-xl w-full z-30 absolute">
                        {tagOptions.map((option) => (
                          <li key={option.value}>
                            <button
                              type="button"
                              className={`w-full text-left px-3 py-2 rounded-md transition-colors ${filters.tag === option.value ? 'bg-cyan-500/20 text-cyan-200' : 'text-slate-200 hover:bg-slate-800'}`}
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => {
                                setFilters({ ...filters, tag: option.value });
                                setActiveDropdown(null);
                              }}
                            >
                              {option.label}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            </section>

            <section className="grid gap-4 md:gap-5">
              {filteredProblems.map(problem => (
                <div key={problem._id} className="card problem-card">
                  <div className="card-body md:p-6">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <h2 className="card-title">
                        <NavLink to={`/problem/${problem._id}`} className="text-slate-100 hover:text-cyan-300 transition-colors duration-200">
                          {problem.title}
                        </NavLink>
                      </h2>
                      {solvedProblems.some(sp => sp._id === problem._id) && (
                        <div className="badge gap-2 border-emerald-400/30 bg-emerald-500/20 text-emerald-200">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          Solved
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <div className={`badge ${getDifficultyBadgeColor(problem.difficulty)} border-none`}>
                        {problem.difficulty}
                      </div>
                      <div className="badge bg-cyan-500/20 text-cyan-100 border-cyan-400/30">
                        {problem.tags}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </section>
          </>
        )}
      </div>
    </div>
  );
}

const getDifficultyBadgeColor = (difficulty) => {
  switch (difficulty.toLowerCase()) {
    case 'easy': return 'badge-success';
    case 'medium': return 'badge-warning';
    case 'hard': return 'badge-error';
    default: return 'badge-neutral';
  }
};

export default Homepage;
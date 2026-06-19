import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import PageLayout from '../../components/layout/PageLayout';
import ProjectCard from '../../components/project/ProjectCard';
import ProjectCardSkeleton from '../../components/project/ProjectCardSkeleton';
import EmptyState from '../../components/ui/EmptyState';
import Button from '../../components/ui/Button';
import { getProjects } from '../../api/projects';
import { CATEGORIES, YEAR_LEVELS } from '../../utils/constants';
import { MOCK_PROJECTS } from '../../utils/mockData';
import { SlidersHorizontal } from 'lucide-react';

const IS_MOCK = import.meta.env.VITE_DEV_MOCK === 'true';

export default function DashboardPage() {
  const [projects, setProjects]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [page, setPage]             = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sort, setSort]             = useState('newest');

  const [filters, setFilters] = useState({
    category: '',
    year_level: '',
    search: '',
  });

  const fetchProjects = useCallback(async (reset = false) => {
    setLoading(true);
    try {
      if (IS_MOCK) {
        // ── Mock mode: filter MOCK_PROJECTS locally ──
        await new Promise((r) => setTimeout(r, 400)); // simulate network delay
        let data = [...MOCK_PROJECTS];

        if (filters.category) {
          data = data.filter((p) => p.tags?.includes(filters.category));
        }
        if (filters.year_level) {
          data = data.filter((p) => p.year_level?.includes(filters.year_level.replace(' Year', '').replace('Masters', 'Masters')));
        }
        if (filters.search) {
          const q = filters.search.toLowerCase();
          data = data.filter((p) =>
            p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
          );
        }
        if (sort === 'popular') {
          data = data.sort((a, b) => b.heart_count - a.heart_count);
        } else {
          data = data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        }
        setProjects(data);
        setTotalPages(1);
        if (reset) setPage(1);
        return;
      }

      // ── Real API ──
      const params = {
        page: reset ? 1 : page,
        limit: 9,
        sort,
        ...(filters.category  && { tags: filters.category }),
        ...(filters.year_level && { year_level: filters.year_level }),
        ...(filters.search     && { search: filters.search }),
      };
      const res = await getProjects(params);
      const data = res.data?.data ?? [];
      const pagination = res.data?.pagination ?? {};
      setProjects(data);
      setTotalPages(pagination.totalPages ?? 1);
      if (reset) setPage(1);
    } catch {
      setProjects([]);
    } finally {
      setLoading(false);
    }
  }, [page, sort, filters]);

  useEffect(() => { fetchProjects(); }, [page, sort]);

  const handleFilterChange = (key, value) => {
    setFilters((p) => ({ ...p, [key]: p[key] === value ? '' : value }));
    setPage(1);
  };

  const handleSearch = (e) => {
    if (e.key === 'Enter') { fetchProjects(true); }
  };

  return (
    <PageLayout>
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Student Showcase</h1>
          <p className="text-gray-500 mt-1">Discover the next generation of academic innovation</p>
        </div>
        <button className="px-4 py-2 border border-gray-300 rounded-xl text-sm text-gray-600 hover:bg-gray-50 flex items-center gap-2">
          <SlidersHorizontal size={14} /> Filters
        </button>
      </div>

      {/* Sort tabs */}
      <div className="flex items-center gap-4 mb-6">
        {[{ value: 'newest', label: 'Newest' }, { value: 'popular', label: 'Most Favorites' }].map((s) => (
          <button
            key={s.value}
            onClick={() => { setSort(s.value); setPage(1); }}
            className={`text-sm font-medium pb-2 border-b-2 transition-colors ${
              sort === s.value
                ? 'border-purple-600 text-purple-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="flex gap-8">
        {/* ── Sidebar filters ── */}
        <aside className="w-52 flex-shrink-0 hidden md:flex flex-col gap-6">
          {/* Category */}
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Category</p>
            <div className="flex flex-col gap-2">
              {CATEGORIES.map((c) => (
                <label key={c.value} className="flex items-center gap-2.5 cursor-pointer group">
                  <div
                    onClick={() => handleFilterChange('category', c.value)}
                    className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors cursor-pointer ${
                      filters.category === c.value
                        ? 'bg-purple-600 border-purple-600'
                        : 'border-gray-300 group-hover:border-purple-400'
                    }`}
                  >
                    {filters.category === c.value && (
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                        <path d="M2 5l2 2 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                    )}
                  </div>
                  <span className="text-sm text-gray-700">{c.label || 'All Projects'}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Year Level */}
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Year / Level</p>
            <div className="flex flex-wrap gap-2">
              {YEAR_LEVELS.map((y) => (
                <button
                  key={y}
                  onClick={() => handleFilterChange('year_level', y)}
                  className={`pill text-xs ${filters.year_level === y ? 'active' : ''}`}
                >
                  {y}
                </button>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="bg-purple-700 rounded-2xl p-4 text-white">
            <p className="font-bold text-sm mb-1">Get a project?</p>
            <p className="text-xs text-purple-200 mb-3">
              Share your research or prototype with the academic community and get feedback.
            </p>
            <Link to="/upload">
              <button className="w-full bg-white text-purple-700 text-xs font-bold py-2 rounded-lg hover:bg-purple-50 transition-colors">
                Upload Now
              </button>
            </Link>
          </div>
        </aside>

        {/* ── Project Grid ── */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => <ProjectCardSkeleton key={i} />)}
            </div>
          ) : projects.length === 0 ? (
            <EmptyState
              icon="🔍"
              title="No projects found"
              description="Try adjusting your filters or search term."
              action={
                <Button variant="outline" onClick={() => { setFilters({ category: '', year_level: '', search: '' }); fetchProjects(true); }}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {projects.map((p) => (
                  <ProjectCard key={p.id} project={p} onHeartToggle={fetchProjects} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <button
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="w-9 h-9 rounded-lg border border-gray-300 text-sm hover:bg-gray-50 disabled:opacity-40"
                  >
                    ‹
                  </button>
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      onClick={() => setPage(n)}
                      className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                        page === n
                          ? 'bg-purple-700 text-white'
                          : 'border border-gray-300 hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                  {totalPages > 5 && <span className="text-gray-400">...</span>}
                  <button
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="w-9 h-9 rounded-lg border border-gray-300 text-sm hover:bg-gray-50 disabled:opacity-40"
                  >
                    ›
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </PageLayout>
  );
}

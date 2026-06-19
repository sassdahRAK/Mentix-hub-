import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PageLayout from '../../components/layout/PageLayout';
import Spinner from '../../components/ui/Spinner';
import { Search, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { MOCK_MENTORS } from '../../utils/mockData';

const IS_MOCK = import.meta.env.VITE_DEV_MOCK === 'true';
const PER_PAGE = 8;

function formatPromotedDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
}

/* ── Mentor Card ── */
function MentorCard({ mentor }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col">
      {/* Portrait photo */}
      <div className="w-full h-52 bg-gray-100 overflow-hidden flex-shrink-0">
        {mentor.photo_url && !imgError ? (
          <img
            src={mentor.photo_url}
            alt={mentor.full_name}
            className="w-full h-full object-cover object-top"
            onError={() => setImgError(true)}
          />
        ) : (
          /* Fallback: colored gradient with initials */
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-100 to-purple-200">
            <span className="text-4xl font-bold text-purple-600">
              {mentor.full_name.split(' ').map(w => w[0]).slice(0, 2).join('')}
            </span>
          </div>
        )}
      </div>

      {/* Card body */}
      <div className="p-4 flex flex-col gap-3 flex-1">
        {/* Name */}
        <div>
          <h3 className="font-bold text-gray-900 text-[15px] leading-snug">{mentor.full_name}</h3>
        </div>

        {/* Promoted date */}
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <Calendar size={12} className="text-gray-400 flex-shrink-0" />
          <span>Promoted: {formatPromotedDate(mentor.promoted_at)}</span>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2 mt-auto pt-1">
          <Link to={`/mentorship/request/${mentor.id}`}>
            <button className="w-full bg-purple-700 hover:bg-purple-800 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors">
              Request for Mentor
            </button>
          </Link>
          <Link to={`/profile/${mentor.id}`}>
            <button className="w-full border-2 border-purple-700 text-purple-700 hover:bg-purple-50 text-sm font-semibold py-2 rounded-xl transition-colors">
              View Profile
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ── Main Page ── */
export default function MentorsPage() {
  const [mentors, setMentors]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [sort, setSort]         = useState('latest');
  const [page, setPage]         = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setLoading(true);

    if (IS_MOCK) {
      setTimeout(() => {
        let data = [...MOCK_MENTORS];

        // Filter by search
        if (search.trim()) {
          const q = search.toLowerCase();
          data = data.filter(m =>
            m.full_name.toLowerCase().includes(q) ||
            m.title.toLowerCase().includes(q) ||
            m.expertise.some(e => e.toLowerCase().includes(q))
          );
        }

        // Sort
        if (sort === 'latest') {
          data.sort((a, b) => new Date(b.promoted_at) - new Date(a.promoted_at));
        } else if (sort === 'oldest') {
          data.sort((a, b) => new Date(a.promoted_at) - new Date(b.promoted_at));
        } else if (sort === 'name') {
          data.sort((a, b) => a.full_name.localeCompare(b.full_name));
        }

        const total = Math.ceil(data.length / PER_PAGE);
        const start = (page - 1) * PER_PAGE;
        setMentors(data.slice(start, start + PER_PAGE));
        setTotalPages(total || 1);
        setLoading(false);
      }, 300);
      return;
    }

    // Real API (future)
    setMentors([]);
    setLoading(false);
  }, [search, sort, page]);

  // Reset to page 1 when search/sort changes
  useEffect(() => { setPage(1); }, [search, sort]);

  /* Pagination helper */
  const pageNumbers = () => {
    const pages = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page > 3) pages.push('...');
      for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
        pages.push(i);
      }
      if (page < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <PageLayout>
      {/* Header */}
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Expert Mentors</h1>

      {/* Search + Sort row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-8">
        {/* Search */}
        <div className="flex-1 flex items-center gap-2 bg-white border border-gray-300 rounded-xl px-4 py-3 focus-within:ring-2 focus-within:ring-purple-500 focus-within:border-transparent transition-all">
          <Search size={16} className="text-gray-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search by name, expertise, or research area..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-sm text-gray-700 outline-none placeholder-gray-400"
          />
        </div>

        {/* Sort */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Sort By</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer min-w-[140px]"
          >
            <option value="latest">Latest</option>
            <option value="oldest">Oldest</option>
            <option value="name">Name (A–Z)</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex justify-center py-24">
          <Spinner size={40} />
        </div>
      ) : mentors.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center gap-3">
          <span className="text-5xl">🔍</span>
          <h3 className="text-lg font-semibold text-gray-700">No mentors found</h3>
          <p className="text-sm text-gray-400">Try a different search term.</p>
          <button
            onClick={() => setSearch('')}
            className="mt-2 text-sm text-purple-600 font-medium hover:text-purple-800"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {mentors.map((m) => (
            <MentorCard key={m.id} mentor={m} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-12">
          {/* Previous */}
          <button
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft size={14} /> Previous
          </button>

          {/* Page numbers */}
          {pageNumbers().map((n, i) =>
            n === '...' ? (
              <span key={`ellipsis-${i}`} className="w-9 h-9 flex items-center justify-center text-gray-400 text-sm">
                ...
              </span>
            ) : (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`w-9 h-9 rounded-xl text-sm font-medium transition-colors ${
                  page === n
                    ? 'bg-purple-700 text-white shadow-sm'
                    : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {n}
              </button>
            )
          )}

          {/* Next */}
          <button
            disabled={page === totalPages}
            onClick={() => setPage(p => p + 1)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Next <ChevronRight size={14} />
          </button>
        </div>
      )}
    </PageLayout>
  );
}

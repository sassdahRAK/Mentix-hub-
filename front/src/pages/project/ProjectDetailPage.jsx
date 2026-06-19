import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import PageLayout from '../../components/layout/PageLayout';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import { getProjectById, toggleHeart, toggleFavorite, getComments, postComment, reportProject } from '../../api/projects';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatNumber, timeAgo } from '../../utils/formatDate';
import { UPLOADS_BASE } from '../../utils/constants';
import { MOCK_PROJECTS, MOCK_COMMENTS } from '../../utils/mockData';
import { Package, Heart, Bookmark, GraduationCap, Handshake, Pencil, Flag } from 'lucide-react';

const IS_MOCK = import.meta.env.VITE_DEV_MOCK === 'true';

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [project, setProject]   = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [hearted, setHearted]   = useState(false);
  const [heartCount, setHeartCount] = useState(0);
  const [bookmarked, setBookmarked] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [posting, setPosting]   = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);

    if (IS_MOCK) {
      const p = MOCK_PROJECTS.find((x) => String(x.id) === String(id)) ?? MOCK_PROJECTS[0];
      setProject(p ?? null);
      setHearted(p?.is_hearted ?? false);
      setHeartCount(p?.heart_count ?? 0);
      setBookmarked(p?.is_favorited ?? false);
      setComments(MOCK_COMMENTS);
      setLoading(false);
      return;
    }

    getProjectById(id)
      .then((res) => {
        const p = res.data?.data;
        setProject(p ?? null);
        setHearted(p?.is_hearted ?? false);
        setHeartCount(p?.heart_count ?? 0);
        setBookmarked(p?.is_favorited ?? false);
      })
      .catch(() => setProject(null))
      .finally(() => setLoading(false));

    getComments(id, { limit: 10 })
      .then((res) => setComments(res.data?.data ?? []))
      .catch(() => setComments([]));
  }, [id]);

  const handleHeart = async () => {
    if (!user) { toast.info('Please login to like projects'); return; }
    setHearted((p) => !p);
    setHeartCount((p) => hearted ? p - 1 : p + 1);
    await toggleHeart(id).catch(() => {
      setHearted((p) => !p);
      setHeartCount((p) => hearted ? p + 1 : p - 1);
    });
  };

  const handleBookmark = async () => {
    if (!user) { toast.info('Please login to save projects'); return; }
    setBookmarked((p) => !p);
    await toggleFavorite(id).catch(() => setBookmarked((p) => !p));
    toast.success(bookmarked ? 'Removed from favorites' : 'Saved to favorites');
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setPosting(true);
    try {
      await postComment(id, { content: commentText });
      setCommentText('');
      const res = await getComments(id, { limit: 10 });
      setComments(res.data?.data ?? []);
      toast.success('Comment posted!');
    } catch {
      toast.error('Failed to post comment');
    } finally {
      setPosting(false);
    }
  };

  if (loading) return (
    <PageLayout>
      <div className="flex justify-center py-24"><Spinner size={40} /></div>
    </PageLayout>
  );

  if (!project) return (
    <PageLayout>
      <EmptyState icon="🔍" title="Project not found" description="This project may have been removed." action={<Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>} />
    </PageLayout>
  );

  const thumbnail = project.thumbnail
    ? (project.thumbnail.startsWith('http') ? project.thumbnail : `${UPLOADS_BASE}/projects/${project.thumbnail}`)
    : null;
  const isOwner = user?.id === project.author_id;

  return (
    <PageLayout maxWidth="1100px">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* ── Main Content ── */}
        <div className="flex-1 flex flex-col gap-6">
          {/* Cover */}
          <div className="rounded-2xl overflow-hidden h-64 bg-gray-100 flex-shrink-0">
            {thumbnail ? (
              <img src={thumbnail} alt={project.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-purple-600 to-indigo-700 flex flex-col items-center justify-center gap-3 px-8 text-center">
                {project.tags?.[0] && (
                  <span className="text-xs font-semibold text-purple-200 bg-white/20 px-3 py-1 rounded-full">
                    {project.tags[0]}
                  </span>
                )}
                <h2 className="text-2xl font-bold text-white leading-tight">{project.title}</h2>
              </div>
            )}
          </div>

          {/* Title + Meta */}
          <div>
            {project.tags?.[0] && (
              <span className="text-xs font-semibold text-purple-700 bg-purple-50 px-3 py-1 rounded-full">
                {project.tags[0]}
              </span>
            )}
            <h1 className="text-2xl font-bold text-gray-900 mt-3">{project.title}</h1>
            <div className="flex items-center gap-2 mt-2">
              <Avatar src={project.avatar_url} name={project.full_name || project.username} size={28} />
              <span className="text-sm text-gray-600">{project.full_name || project.username}</span>
              <span className="text-gray-300">•</span>
              <span className="text-sm text-gray-400">{formatDate(project.created_at)}</span>
            </div>
          </div>

          {/* Description */}
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-3">About the Project</h2>
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{project.description}</p>
          </div>

          {/* Tags */}
          {project.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {project.tags.map((t) => (
                <span key={t} className="pill text-xs">{t}</span>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            {project.file_path && (
              <a href={`${UPLOADS_BASE}/projects/${project.file_name}`} target="_blank" rel="noreferrer">
                <Button variant="outline"><><Package size={14} /> Download ZIP</></Button>
              </a>
            )}
            <button onClick={handleHeart} className={`pill ${hearted ? 'active' : ''}`}>
              <Heart size={14} className={hearted ? 'fill-red-500 text-red-500' : 'text-gray-500'} /> {formatNumber(heartCount)}
            </button>
            <button onClick={handleBookmark} className={`pill ${bookmarked ? 'active' : ''}`}>
              <Bookmark size={14} className={bookmarked ? 'fill-purple-600 text-purple-600' : 'text-gray-500'} /> {bookmarked ? 'Saved' : 'Save'}
            </button>
            {!isOwner && (
              <Link to={`/mentorship/request`} state={{ project }}>
                <Button><><GraduationCap size={14} /> Request Mentorship</></Button>
              </Link>
            )}
            {!isOwner && (
              <Link to={`/collaboration/request/${project.id}`}>
                <Button variant="outline"><><Handshake size={14} /> Request Collaboration</></Button>
              </Link>
            )}
            {isOwner && (
              <Link to={`/upload`} state={{ edit: project }}>
                <Button variant="outline"><><Pencil size={14} /> Edit Project</></Button>
              </Link>
            )}
            {!isOwner && (
              <Link to={`/projects/${project.id}/report`} state={{ project }}>
                <button className="pill flex items-center gap-1.5 text-red-500 border-red-200 hover:border-red-400 hover:bg-red-50">
                  <Flag size={13} /> Report Project
                </button>
              </Link>
            )}
          </div>

          {/* Comments */}
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-4">
              Discussions <span className="text-gray-400 font-normal text-sm">{comments.length} Comments</span>
            </h2>

            {/* Post comment */}
            {user && (
              <form onSubmit={handlePostComment} className="flex gap-3 mb-6">
                <Avatar src={user.avatar_url} name={user.full_name || user.username} size={36} />
                <div className="flex-1 flex gap-2">
                  <input
                    type="text"
                    placeholder="Write a comment..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="flex-1 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <Button type="submit" loading={posting}>Post</Button>
                </div>
              </form>
            )}

            {/* Comment list */}
            {comments.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-6">No comments yet. Be the first!</p>
            ) : (
              <div className="flex flex-col gap-4">
                {comments.map((c) => (
                  <div key={c.id} className="flex gap-3">
                    <Avatar src={c.avatar_url} name={c.full_name || c.username} size={32} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-gray-800">{c.full_name || c.username}</span>
                        {c.user_id === project.author_id && (
                          <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-medium">Author</span>
                        )}
                        <span className="text-xs text-gray-400">{timeAgo(c.created_at)}</span>
                      </div>
                      <p className="text-sm text-gray-700">{c.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Sidebar ── */}
        <aside className="w-full lg:w-72 flex flex-col gap-4">
          {/* Stats */}
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">Project Stats</h3>
            <div className="flex flex-col gap-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Views</span>
                <span className="font-semibold">{formatNumber(project.view_count ?? 0)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Likes</span>
                <span className="font-semibold">{formatNumber(heartCount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Comments</span>
                <span className="font-semibold">{comments.length}</span>
              </div>
            </div>
          </div>

          {/* Author */}
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">About the Author</h3>
            <Link to={`/profile/${project.author_id}`} className="flex items-center gap-3 hover:opacity-80">
              <Avatar src={project.avatar_url} name={project.full_name || project.username} size={44} />
              <div>
                <p className="font-medium text-gray-900 text-sm">{project.full_name || project.username}</p>
                <p className="text-xs text-gray-500">{project.year_level || 'Student'}</p>
              </div>
            </Link>
            {!isOwner && (
              <Link to={`/collaboration/request/${project.id}`} className="mt-4 block">
                <Button fullWidth variant="outline">Request Collaboration</Button>
              </Link>
            )}
          </div>
        </aside>
      </div>
    </PageLayout>
  );
}

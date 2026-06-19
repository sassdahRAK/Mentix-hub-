import { Link } from 'react-router-dom';
import { useState } from 'react';
import { toggleHeart, toggleFavorite } from '../../api/projects';
import { formatNumber, timeAgo } from '../../utils/formatDate';
import { UPLOADS_BASE } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';
import { Heart, MessageCircle, Eye, Bookmark, FolderOpen } from 'lucide-react';

export default function ProjectCard({ project, onHeartToggle }) {
  const { user } = useAuth();
  const [hearted, setHearted]       = useState(project?.is_hearted ?? false);
  const [heartCount, setHeartCount] = useState(project?.heart_count ?? 0);
  const [bookmarked, setBookmarked] = useState(project?.is_favorited ?? false);

  const thumbnail = project?.thumbnail
    ? (project.thumbnail.startsWith('http') ? project.thumbnail : `${UPLOADS_BASE}/projects/${project.thumbnail}`)
    : null;

  const handleHeart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return;
    try {
      setHearted((p) => !p);
      setHeartCount((p) => hearted ? p - 1 : p + 1);
      await toggleHeart(project?.id);
      onHeartToggle?.();
    } catch { setHearted((p) => !p); setHeartCount((p) => hearted ? p + 1 : p - 1); }
  };

  const handleBookmark = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return;
    try {
      setBookmarked((p) => !p);
      await toggleFavorite(project?.id);
    } catch { setBookmarked((p) => !p); }
  };

  if (!project) return null;

  return (
    <Link
      to={`/projects/${project.id}`}
      className="bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-md transition-shadow duration-200 flex flex-col group"
    >
      {/* Thumbnail */}
      <div className="relative h-44 bg-gray-100 overflow-hidden">
        {thumbnail ? (
          <img src={thumbnail} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-50 to-indigo-100">
            <FolderOpen size={40} className="text-purple-300" />
          </div>
        )}
        {/* Category tag */}
        {project.tags?.[0] && (
          <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-xs font-semibold text-purple-700 px-2.5 py-1 rounded-full">
            {project.tags[0]}
          </span>
        )}
        {/* Bookmark button */}
        <button
          onClick={handleBookmark}
          className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm p-1.5 rounded-full hover:bg-white transition-colors"
        >
          <Bookmark
            size={14}
            className={bookmarked ? 'fill-purple-600 text-purple-600' : 'text-gray-500'}
          />
        </button>
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-1 flex-1">
            {project.title}
          </h3>
        </div>

        <p className="text-xs text-gray-500">
          {project.full_name || project.username} • {project.year_level || 'Student'}
        </p>

        <p className="text-xs text-gray-600 line-clamp-2 flex-1">
          {project.description}
        </p>

        {/* Stats */}
        <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-50">
          <div className="flex items-center gap-3 text-xs text-gray-500">
            {/* Heart */}
            <button
              onClick={handleHeart}
              className="flex items-center gap-1 hover:text-red-500 transition-colors"
            >
              <Heart
                size={13}
                className={hearted ? 'fill-red-500 text-red-500' : 'text-gray-400'}
              />
              <span>{formatNumber(heartCount)}</span>
            </button>
            {/* Comments */}
            <span className="flex items-center gap-1">
              <MessageCircle size={13} className="text-gray-400" />
              {formatNumber(project.comment_count ?? 0)}
            </span>
            {/* Views */}
            <span className="flex items-center gap-1">
              <Eye size={13} className="text-gray-400" />
              {formatNumber(project.view_count ?? 0)}
            </span>
          </div>
          <span className="text-xs text-gray-400">{timeAgo(project.created_at)}</span>
        </div>
      </div>
    </Link>
  );
}

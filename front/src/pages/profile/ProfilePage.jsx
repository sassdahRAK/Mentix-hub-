import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import PageLayout from '../../components/layout/PageLayout';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import ProjectCard from '../../components/project/ProjectCard';
import ProjectCardSkeleton from '../../components/project/ProjectCardSkeleton';
import EmptyState from '../../components/ui/EmptyState';
import Spinner from '../../components/ui/Spinner';
import { getProfile, getUserProjects, getFavorites, uploadAvatar, updateProfile } from '../../api/users';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { UPLOADS_BASE } from '../../utils/constants';
import { MOCK_PROJECTS } from '../../utils/mockData';
import { Pencil, LogOut } from 'lucide-react';

const IS_MOCK = import.meta.env.VITE_DEV_MOCK === 'true';

export default function ProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: me, updateUser, logout } = useAuth();
  const toast = useToast();
  const avatarRef = useRef();

  const profileId = id || me?.id;
  const isMe = !id || String(id) === String(me?.id);

  const [profile, setProfile]     = useState(null);
  const [projects, setProjects]   = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [tab, setTab]     = useState('uploaded');
  const [loading, setLoading]     = useState(true);
  const [projLoading, setProjLoading] = useState(false);

  // Edit profile state
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ full_name: '', bio: '' });
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    if (!profileId) return;
    setLoading(true);

    if (IS_MOCK) {
      const mockProfile = {
        id: profileId,
        username: 'dev_user',
        full_name: 'Jordan Lee',
        email: 'dev@mentixhub.com',
        role: 'student',
        year_level: '2nd Year Computer Engineering',
        bio: 'Passionate about AI and robotics. Building things that matter.',
        avatar_url: null,
      };
      setProfile(mockProfile);
      setEditForm({ full_name: mockProfile.full_name, bio: mockProfile.bio });
      setLoading(false);
      return;
    }

    getProfile(profileId)
      .then((res) => {
        const p = res.data?.data ?? null;
        setProfile(p);
        setEditForm({ full_name: p?.full_name || '', bio: p?.bio || '' });
      })
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [profileId]);

  useEffect(() => {
    if (!profileId) return;
    setProjLoading(true);

    if (IS_MOCK) {
      const myProjects = MOCK_PROJECTS.filter((p) => p.author_id === 1);
      const savedProjects = MOCK_PROJECTS.filter((p) => p.is_favorited);
      setTimeout(() => {
        if (tab === 'uploaded') setProjects(myProjects);
        else setFavorites(savedProjects);
        setProjLoading(false);
      }, 300);
      return;
    }

    if (tab === 'uploaded') {
      getUserProjects(profileId, { limit: 12 })
        .then((res) => setProjects(res.data?.data ?? []))
        .catch(() => setProjects([]))
        .finally(() => setProjLoading(false));
    } else {
      getFavorites({ limit: 12 })
        .then((res) => setFavorites(res.data?.data ?? []))
        .catch(() => setFavorites([]))
        .finally(() => setProjLoading(false));
    }
  }, [profileId, tab]);

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('avatar', file);
    try {
      const res = await uploadAvatar(fd);
      const avatarUrl = res.data?.data?.avatar_url;
      updateUser({ avatar_url: avatarUrl });
      setProfile((p) => ({ ...p, avatar_url: avatarUrl }));
      toast.success('Avatar updated!');
    } catch { toast.error('Failed to upload avatar'); }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await updateProfile(editForm);
      updateUser(editForm);
      setProfile((p) => ({ ...p, ...editForm }));
      setEditing(false);
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile'); }
    finally { setSaving(false); }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (loading) return (
    <PageLayout>
      <div className="flex justify-center py-24"><Spinner size={40} /></div>
    </PageLayout>
  );

  if (!profile) return (
    <PageLayout>
      <EmptyState icon="👤" title="User not found" />
    </PageLayout>
  );

  const avatarSrc = profile.avatar_url
    ? `${UPLOADS_BASE}/avatars/${profile.avatar_url}`
    : null;

  const displayProjects = tab === 'uploaded' ? projects : favorites;

  return (
    <PageLayout>
      {/* Profile Header Card */}
      <div className="card flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-8">
        {/* Avatar */}
        <div className="relative flex-shrink-0">
          <Avatar src={avatarSrc} name={profile.full_name || profile.username} size={90} />
          {isMe && (
            <>
              <button
                onClick={() => avatarRef.current?.click()}
                className="absolute bottom-0 right-0 bg-purple-600 text-white rounded-full w-7 h-7 flex items-center justify-center hover:bg-purple-700 shadow"
              >
                <Pencil size={12} />
              </button>
              <input ref={avatarRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
            </>
          )}
        </div>

        {/* Info */}
        <div className="flex-1">
          {editing ? (
            <div className="flex flex-col gap-2 max-w-sm">
              <input
                type="text"
                value={editForm.full_name}
                onChange={(e) => setEditForm((p) => ({ ...p, full_name: e.target.value }))}
                placeholder="Full name"
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <textarea
                value={editForm.bio}
                onChange={(e) => setEditForm((p) => ({ ...p, bio: e.target.value }))}
                placeholder="Bio..."
                rows={2}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
              />
              <div className="flex gap-2">
                <Button onClick={handleSaveProfile} loading={saving}>Save</Button>
                <Button variant="outline" onClick={() => setEditing(false)}>Cancel</Button>
              </div>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-gray-900">{profile.full_name || profile.username}</h1>
              <p className="text-sm text-gray-500 mt-0.5">{profile.year_level || '—'}</p>
              {profile.bio && <p className="text-sm text-gray-600 mt-2">{profile.bio}</p>}
            </>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 flex-shrink-0 flex-wrap">
          {!isMe ? (
            <Link to={`/collaboration/request`} state={{ targetUser: profile }}>
              <Button>Request collaboration</Button>
            </Link>
          ) : (
            <>
              <Button variant="outline" onClick={() => setEditing(true)}>
                <Pencil size={14} /> Edit Profile
              </Button>
              <Button
                variant="danger"
                onClick={handleLogout}
                className="flex items-center gap-2"
              >
                <LogOut size={14} /> Logout
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-6">
        {[
          { id: 'uploaded', label: 'Uploaded Projects' },
          { id: 'favorites', label: 'Saved Favorites' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 pb-3 text-sm font-medium border-b-2 transition-colors ${
              tab === t.id
                ? 'border-purple-600 text-purple-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Projects Grid */}
      {projLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => <ProjectCardSkeleton key={i} />)}
        </div>
      ) : displayProjects.length === 0 ? (
        <EmptyState
          icon={tab === 'uploaded' ? '📁' : '🔖'}
          title={tab === 'uploaded' ? 'No projects yet' : 'No saved projects'}
          description={
            tab === 'uploaded' && isMe
              ? 'Upload your first project to showcase your work.'
              : tab === 'favorites' && isMe
              ? 'Save projects you like to find them here.'
              : undefined
          }
          action={
            tab === 'uploaded' && isMe
              ? <Link to="/upload"><Button>Upload Project</Button></Link>
              : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayProjects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      )}
    </PageLayout>
  );
}

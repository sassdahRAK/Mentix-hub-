import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import PageLayout from '../../components/layout/PageLayout';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import { getCollabById } from '../../api/collaboration';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/formatDate';
import { UPLOADS_BASE } from '../../utils/constants';

export default function CollabDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    getCollabById(id)
      .then((res) => setRequest(res.data?.data ?? null))
      .catch(() => setRequest(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageLayout><div className="flex justify-center py-24"><Spinner size={40} /></div></PageLayout>;
  if (!request) return <PageLayout><EmptyState icon="📭" title="Request not found" /></PageLayout>;

  const benefit = (() => { try { return JSON.parse(request.benefit || '{}'); } catch { return {}; } })();
  const isReceiver = user?.id === request.receiver_id;
  const isSender   = user?.id === request.sender_id;

  const senderAvatar   = request.sender_avatar   ? `${UPLOADS_BASE}/avatars/${request.sender_avatar}`   : null;
  const receiverAvatar = request.receiver_avatar ? `${UPLOADS_BASE}/avatars/${request.receiver_avatar}` : null;

  const statusVariant = { accepted: 'accepted', rejected: 'rejected', pending: 'pending' }[request.status] || 'pending';

  return (
    <PageLayout maxWidth="800px">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6">
        ← Back to Inbox
      </button>

      <div className="card">
        <div className="flex items-start justify-between flex-wrap gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Collaboration Request Details</h1>
            <p className="text-sm text-gray-400 mt-1">Request ID: #CR-{request.id}-TX</p>
          </div>
          <Badge variant={statusVariant} className="capitalize">{request.status}</Badge>
        </div>

        {/* Project Context */}
        <div className="mb-6">
          <p className="section-label">📁 Project Context</p>
          <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-xl p-4">
            <div>
              <p className="text-xs text-gray-500 mb-1">Target Project</p>
              <p className="font-semibold text-gray-900">{request.project_interest}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Recipient</p>
              <Link to={`/profile/${request.receiver_id}`} className="font-semibold text-purple-700 hover:underline">
                {request.receiver_name || 'Recipient'}
              </Link>
            </div>
          </div>
        </div>

        {/* Request Details */}
        <div className="mb-6">
          <p className="section-label">📄 Request Details</p>

          {benefit.own_project_name && (
            <div className="border-l-4 border-purple-500 pl-4 mb-4">
              <p className="font-semibold text-gray-900">{benefit.own_project_name}</p>
            </div>
          )}

          {benefit.own_project_desc && (
            <p className="text-sm text-gray-700 mb-4">{benefit.own_project_desc}</p>
          )}

          {request.why_needed && (
            <div className="mb-4">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Reason for Collaboration</p>
              <p className="text-sm text-gray-700">{request.why_needed}</p>
            </div>
          )}

          {benefit.skills?.length > 0 && (
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Skills Offered</p>
              <div className="flex flex-wrap gap-2">
                {benefit.skills.map((s) => (
                  <span key={s} className="pill text-xs">{s}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Preferred Contact */}
        {benefit.connect_pref && (
          <div className="mb-6">
            <p className="section-label">👤 Preferred Contact</p>
            <div className="flex items-center gap-3 bg-gray-50 p-4 rounded-xl">
              <Avatar src={senderAvatar} name={request.sender_name} size={40} />
              <div>
                <p className="font-semibold text-gray-900">{request.sender_name || 'Sender'}</p>
                <p className="text-xs text-gray-500">Prefers: {benefit.connect_pref}</p>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 flex-wrap">
          {isReceiver && request.status === 'pending' && (
            <Link to={`/collaboration/${id}/accept`}>
              <Button>Accept & Reply</Button>
            </Link>
          )}
          {isSender && request.response_message && (
            <Link to={`/collaboration/${id}/reply`}>
              <Button>View Reply</Button>
            </Link>
          )}
          <Button variant="outline" onClick={() => navigate(-1)}>← Back</Button>
        </div>
      </div>
    </PageLayout>
  );
}

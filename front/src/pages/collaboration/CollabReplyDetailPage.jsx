import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import PageLayout from '../../components/layout/PageLayout';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import { getCollabById } from '../../api/collaboration';
import { formatDate } from '../../utils/formatDate';
import { UPLOADS_BASE } from '../../utils/constants';

export default function CollabReplyDetailPage() {
  const { id } = useParams();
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

  const reply = (() => {
    try { return JSON.parse(request.response_message || '{}'); }
    catch { return { reply_message: request.response_message }; }
  })();

  const receiverAvatar = request.receiver_avatar ? `${UPLOADS_BASE}/avatars/${request.receiver_avatar}` : null;

  return (
    <PageLayout maxWidth="860px">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <button onClick={() => navigate('/inbox')} className="hover:text-gray-700">Inbox</button>
        <span>›</span>
        <span className="text-gray-800">Collaboration Reply</span>
      </div>

      <div className="flex items-start justify-between flex-wrap gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Collaboration Reply Details</h1>
          <p className="text-sm text-gray-500 mt-1">
            Received {formatDate(request.responded_at)} from{' '}
            <Link to={`/profile/${request.receiver_id}`} className="text-purple-700 font-medium hover:underline">
              {request.receiver_name || 'User'}
            </Link>
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">📁 Archive</Button>
          {request.status === 'accepted' && (
            <Button>✓ Accept Collaboration</Button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-5">
        {/* Their Response */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <span>💬</span>
            <h2 className="font-semibold text-gray-900">Their Response</h2>
          </div>

          {reply.reply_message && (
            <div className="mb-4">
              <p className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-2">Message</p>
              <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-xl">
                "{reply.reply_message}"
              </p>
            </div>
          )}

          {reply.first_step && (
            <div>
              <p className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-2">Suggested First Step</p>
              <div className="border-l-4 border-purple-300 pl-4 bg-purple-50/50 py-2 rounded-r-xl">
                <p className="text-sm text-gray-700 italic">"{reply.first_step}"</p>
              </div>
            </div>
          )}
        </div>

        {/* Contact Info */}
        {(reply.contact_platform || reply.contact_username) && (
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <span>📇</span>
              <h2 className="font-semibold text-gray-900">Contact Information</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {reply.contact_platform && (
                <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl">
                  <span className="text-2xl">
                    {reply.contact_platform === 'Discord' ? '💬'
                      : reply.contact_platform === 'Email' ? '✉️'
                      : reply.contact_platform === 'Line' ? '📱'
                      : '🌐'}
                  </span>
                  <div>
                    <p className="text-xs text-gray-500">Preferred Platform</p>
                    <p className="font-semibold text-gray-900 text-sm">{reply.contact_platform}</p>
                  </div>
                </div>
              )}
              {reply.contact_username && (
                <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl">
                  <span className="text-2xl">👤</span>
                  <div>
                    <p className="text-xs text-gray-500">Username / Email</p>
                    <p className="font-semibold text-gray-900 text-sm">{reply.contact_username}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Original Request Summary */}
        <div className="card border border-dashed border-gray-300">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span>🔄</span>
              <p className="font-semibold text-gray-900 text-sm">Original Request Summary</p>
            </div>
            <Link to={`/collaboration/${id}`} className="text-sm text-purple-600 hover:underline">
              View Full Proposal
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-4 text-sm mb-3">
            <div>
              <p className="text-xs text-gray-400">Project Name</p>
              <p className="font-medium text-gray-800">{request.project_interest || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400">Sent Date</p>
              <p className="font-medium text-gray-800">{formatDate(request.created_at)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400">Inquiry Type</p>
              <p className="font-medium text-gray-800">Research Partnership</p>
            </div>
          </div>
          {request.why_needed && (
            <div>
              <p className="text-xs text-gray-400 mb-1">Brief Summary</p>
              <p className="text-sm text-gray-600 italic">{request.why_needed.slice(0, 200)}</p>
            </div>
          )}
        </div>

        {/* Final Actions */}
        <div className="flex gap-3">
          <Button fullWidth>
            Accept &amp; Connect on MENTIX-Hub →
          </Button>
          <Button variant="outline">
            Decline with Message
          </Button>
        </div>
      </div>
    </PageLayout>
  );
}

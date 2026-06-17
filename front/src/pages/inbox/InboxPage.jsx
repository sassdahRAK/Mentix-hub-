import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageLayout from '../../components/layout/PageLayout';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import { getOutgoingMentorship, getIncomingMentorship, respondMentorship } from '../../api/mentorship';
import { getOutgoingCollab, getIncomingCollab, respondCollab } from '../../api/collaboration';
import { useToast } from '../../context/ToastContext';
import { UPLOADS_BASE } from '../../utils/constants';
import { timeAgo } from '../../utils/formatDate';
import { MOCK_INBOX_OUTGOING, MOCK_INBOX_INCOMING } from '../../utils/mockData';

const IS_MOCK = import.meta.env.VITE_DEV_MOCK === 'true';

/* ── Helpers ── */
function statusVariant(s) {
  return { accepted: 'accepted', rejected: 'rejected', pending: 'pending' }[s] ?? 'pending';
}
function statusIcon(s) {
  return s === 'accepted' ? '✓' : s === 'rejected' ? '✕' : '⏱';
}
function statusLabel(s) {
  return s === 'accepted' ? 'Accepted' : s === 'rejected' ? 'Rejected' : 'Pending';
}

/* ── Single Request Card ── */
function RequestCard({ item, type, side, onAccept, onReject }) {
  const isMentorship = type === 'mentorship';
  const isPending = item.status === 'pending';

  const otherName = side === 'outgoing'
    ? (isMentorship ? item.mentor_name  : item.receiver_name)
    : (isMentorship ? item.student_name : item.sender_name);

  const otherAvatar = side === 'outgoing'
    ? (isMentorship ? item.mentor_avatar  : item.receiver_avatar)
    : (isMentorship ? item.student_avatar : item.sender_avatar);

  const avatarSrc = otherAvatar ? `${UPLOADS_BASE}/avatars/${otherAvatar}` : null;

  const context = (() => { try { return JSON.parse(item.project_context || '{}'); } catch { return {}; } })();
  const topic = isMentorship
    ? (context.title || item.help_needed || '—')
    : (item.project_interest || '—');

  const detailPath = isMentorship
    ? `/mentorship/${item.id}`
    : `/collaboration/${item.id}`;

  const respondPath = isMentorship
    ? `/mentorship/${item.id}/respond`
    : `/collaboration/${item.id}/accept`;

  const replyPath = isMentorship
    ? `/mentorship/${item.id}/guidance`
    : `/collaboration/${item.id}/reply`;

  return (
    <div className={`card flex flex-col gap-3 border ${item.status === 'rejected' ? 'border-red-100 opacity-70' : 'border-gray-100'}`}>
      {/* Top row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className={`badge text-xs ${isMentorship ? 'badge-mentorship' : 'badge-collaborate'}`}>
            {isMentorship ? 'MENTORSHIP' : 'COLLABORATE'}
          </span>
          <Badge variant={statusVariant(item.status)}>
            {statusIcon(item.status)} {statusLabel(item.status)}
          </Badge>
        </div>
        <span className="text-xs text-gray-400">{timeAgo(item.created_at)}</span>
      </div>

      {/* Person */}
      <div className="flex items-center gap-3">
        <Avatar src={avatarSrc} name={otherName} size={40} />
        <div>
          <p className="font-semibold text-gray-900">{otherName || '—'}</p>
          <p className="text-xs text-gray-500">
            {isMentorship ? (item.mentor_title || 'Mentor') : (item.receiver_role || 'User')}
          </p>
        </div>
      </div>

      {/* Topic */}
      <p className="text-sm text-gray-600">
        <span className="text-gray-400 text-xs">{isMentorship ? 'Topic: ' : 'Project: '}</span>
        {topic}
      </p>

      {/* Expand / actions */}
      <div className="flex flex-col gap-2 pt-1 border-t border-gray-50">
        <Link to={detailPath} className="text-sm text-purple-600 hover:text-purple-800 font-medium">
          {side === 'outgoing' ? 'What I sent ∨' : 'View detail ∨'}
        </Link>

        {/* Outgoing side */}
        {side === 'outgoing' && item.status === 'accepted' && (
          <Link to={replyPath} className="text-sm text-purple-600 hover:text-purple-800">
            View reply ∨
          </Link>
        )}
        {side === 'outgoing' && item.status === 'pending' && (
          <p className="text-xs text-gray-400 italic">Waiting for response...</p>
        )}
        {side === 'outgoing' && item.status === 'rejected' && (
          <span className="text-xs text-gray-400">View reply (Disabled)</span>
        )}

        {/* Incoming side — pending */}
        {side === 'incoming' && isPending && (
          <div className="flex gap-2">
            <Button variant="success" onClick={() => onAccept(item.id)}>Accept</Button>
            <Button variant="danger"  onClick={() => onReject(item.id)}>Reject</Button>
          </div>
        )}
        {/* Incoming — accepted */}
        {side === 'incoming' && item.status === 'accepted' && isMentorship && (
          <Link to={respondPath} className="text-sm text-purple-600 font-medium">
            Write guidance →
          </Link>
        )}
        {side === 'incoming' && item.status === 'accepted' && !isMentorship && (
          <p className="text-xs text-gray-500">What I replied ∨</p>
        )}
        {side === 'incoming' && item.status === 'rejected' && (
          <span className="text-xs text-gray-400">What I replied (Disabled)</span>
        )}
      </div>
    </div>
  );
}

/* ── Main Page ── */
export default function InboxPage() {
  const toast = useToast();
  const [tab, setTab] = useState('my_request');
  const [loading, setLoading] = useState(true);

  const [outMentorship, setOutMentorship] = useState([]);
  const [outCollab,     setOutCollab]     = useState([]);
  const [inMentorship,  setInMentorship]  = useState([]);
  const [inCollab,      setInCollab]      = useState([]);

  useEffect(() => {
    setLoading(true);

    if (IS_MOCK) {
      setTimeout(() => {
        const outM = MOCK_INBOX_OUTGOING.filter((r) => r._type === 'mentorship');
        const outC = MOCK_INBOX_OUTGOING.filter((r) => r._type === 'collab');
        const inM  = MOCK_INBOX_INCOMING.filter((r) => r._type === 'mentorship');
        const inC  = MOCK_INBOX_INCOMING.filter((r) => r._type === 'collab');
        setOutMentorship(outM);
        setOutCollab(outC);
        setInMentorship(inM);
        setInCollab(inC);
        setLoading(false);
      }, 400);
      return;
    }

    Promise.allSettled([
      getOutgoingMentorship({ limit: 20 }),
      getOutgoingCollab({ limit: 20 }),
      getIncomingMentorship({ limit: 20 }),
      getIncomingCollab({ limit: 20 }),
    ]).then(([om, oc, im, ic]) => {
      setOutMentorship(om.value?.data?.data ?? []);
      setOutCollab(oc.value?.data?.data ?? []);
      setInMentorship(im.value?.data?.data ?? []);
      setInCollab(ic.value?.data?.data ?? []);
    }).finally(() => setLoading(false));
  }, []);

  const handleAcceptMentorship = async (id) => {
    try {
      await respondMentorship(id, { status: 'accepted' });
      setInMentorship((p) => p.map((r) => r.id === id ? { ...r, status: 'accepted' } : r));
      toast.success('Mentorship accepted');
    } catch { toast.error('Failed'); }
  };

  const handleRejectMentorship = async (id) => {
    try {
      await respondMentorship(id, { status: 'rejected' });
      setInMentorship((p) => p.map((r) => r.id === id ? { ...r, status: 'rejected' } : r));
      toast.info('Mentorship rejected');
    } catch { toast.error('Failed'); }
  };

  const handleAcceptCollab = async (id) => {
    try {
      await respondCollab(id, { status: 'accepted' });
      setInCollab((p) => p.map((r) => r.id === id ? { ...r, status: 'accepted' } : r));
      toast.success('Collaboration accepted');
    } catch { toast.error('Failed'); }
  };

  const handleRejectCollab = async (id) => {
    try {
      await respondCollab(id, { status: 'rejected' });
      setInCollab((p) => p.map((r) => r.id === id ? { ...r, status: 'rejected' } : r));
      toast.info('Collaboration rejected');
    } catch { toast.error('Failed'); }
  };

  const outgoing = [
    ...outMentorship.map((r) => ({ ...r, _type: 'mentorship' })),
    ...outCollab.map((r)     => ({ ...r, _type: 'collab' })),
  ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  const incoming = [
    ...inMentorship.map((r) => ({ ...r, _type: 'mentorship' })),
    ...inCollab.map((r)     => ({ ...r, _type: 'collab' })),
  ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  return (
    <PageLayout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">My Requests</h1>
        <div className="flex gap-2">
          {[{ id: 'my_request', label: 'My Request' }, { id: 'my_reply', label: 'My Reply' }].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${
                tab === t.id
                  ? 'bg-white border-purple-600 text-purple-700 shadow-sm'
                  : 'border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-24"><Spinner size={40} /></div>
      ) : tab === 'my_request' ? (
        outgoing.length === 0 ? (
          <EmptyState
            icon="📬"
            title="No requests sent yet"
            description="Send a mentorship or collaboration request to get started."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {outgoing.map((item) => (
              <RequestCard
                key={`${item._type}-${item.id}`}
                item={item}
                type={item._type}
                side="outgoing"
              />
            ))}
          </div>
        )
      ) : (
        incoming.length === 0 ? (
          <EmptyState
            icon="📭"
            title="No incoming requests"
            description="When someone sends you a mentorship or collaboration request, it'll appear here."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {incoming.map((item) => (
              <RequestCard
                key={`${item._type}-${item.id}`}
                item={item}
                type={item._type}
                side="incoming"
                onAccept={item._type === 'mentorship' ? handleAcceptMentorship : handleAcceptCollab}
                onReject={item._type === 'mentorship' ? handleRejectMentorship : handleRejectCollab}
              />
            ))}
          </div>
        )
      )}
    </PageLayout>
  );
}

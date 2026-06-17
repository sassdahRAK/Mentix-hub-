import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import PageLayout from '../../components/layout/PageLayout';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import { getMentorshipById } from '../../api/mentorship';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/formatDate';
import { UPLOADS_BASE } from '../../utils/constants';

export default function MentorshipDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    getMentorshipById(id)
      .then((res) => setRequest(res.data?.data ?? null))
      .catch(() => setRequest(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageLayout><div className="flex justify-center py-24"><Spinner size={40} /></div></PageLayout>;
  if (!request) return <PageLayout><EmptyState icon="📭" title="Request not found" /></PageLayout>;

  const context = (() => {
    try { return JSON.parse(request.project_context || '{}'); } catch { return {}; }
  })();

  const isMentor  = user?.id === request.mentor_id;
  const isStudent = user?.id === request.student_id;

  const mentorAvatar  = request.mentor_avatar  ? `${UPLOADS_BASE}/avatars/${request.mentor_avatar}`  : null;
  const studentAvatar = request.student_avatar ? `${UPLOADS_BASE}/avatars/${request.student_avatar}` : null;

  const statusVariant = { accepted: 'accepted', rejected: 'rejected', pending: 'pending' }[request.status] || 'pending';

  return (
    <PageLayout maxWidth="800px">
      {/* Header */}
      <div className="flex items-start justify-between mb-8 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mentorship Request Details</h1>
          <p className="text-sm text-gray-400 mt-1">
            Submitted on {formatDate(request.created_at)} • Reference ID: MNT-{request.id}
          </p>
        </div>
        <Badge variant={statusVariant} className="capitalize">
          {request.status === 'pending' ? '⏳ Pending Review' : request.status === 'accepted' ? '✓ Accepted' : '✕ Rejected'}
        </Badge>
      </div>

      <div className="flex flex-col gap-5">
        {/* Mentor Context */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-purple-600">👤</span>
            <h2 className="font-semibold text-gray-900">Mentor Context</h2>
          </div>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Target Mentor</p>
          <Link to={`/profile/${request.mentor_id}`} className="text-purple-700 font-semibold text-lg hover:underline">
            {request.mentor_name || 'Mentor'}
          </Link>
          {request.mentor_bio && (
            <>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mt-4 mb-1">Mentor Bio & Expertise</p>
              <p className="text-sm text-gray-600">{request.mentor_bio}</p>
            </>
          )}
        </div>

        {/* Request Submission */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-green-600">📄</span>
            <h2 className="font-semibold text-gray-900">Request Submission</h2>
          </div>

          {context.title && (
            <>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Project Title</p>
              <div className="border-l-4 border-purple-500 pl-4 mb-4">
                <p className="font-semibold text-gray-900 text-lg">{context.title}</p>
              </div>
            </>
          )}

          {context.about && (
            <>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Project Description</p>
              <p className="text-sm text-gray-700 mb-4">{context.about}</p>
            </>
          )}

          <div className="flex flex-wrap gap-6 mb-4">
            {context.stage && (
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Project Stage</p>
                <span className="pill active text-xs">{context.stage}</span>
              </div>
            )}
            {context.guidance_type && (
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Specific Guidance Needed</p>
                <p className="text-sm text-gray-700">{context.guidance_type}</p>
              </div>
            )}
          </div>

          {/* Needs guidance */}
          {request.help_needed && (
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Needs Guidance On</p>
              <p className="text-sm text-gray-700 italic">"{request.help_needed}"</p>
            </div>
          )}

          {/* Already tried */}
          {context.already_tried && (
            <div className="bg-gray-50 rounded-xl p-4 mt-3">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Already Tried</p>
              <p className="text-sm text-gray-700 italic">"{context.already_tried}"</p>
            </div>
          )}
        </div>

        {/* Mentor response (if accepted/rejected) */}
        {request.mentor_response && (
          <div className="card border-l-4 border-purple-500">
            <p className="text-xs font-bold text-purple-700 uppercase tracking-wider mb-3">Mentor's Response</p>
            {(() => {
              try {
                const r = JSON.parse(request.mentor_response);
                return (
                  <div className="flex flex-col gap-3">
                    {r.overall_take && <div><p className="text-xs font-bold text-gray-500 mb-1">Overall Take</p><p className="text-sm text-gray-700">{r.overall_take}</p></div>}
                    {r.considerations && <div><p className="text-xs font-bold text-gray-500 mb-1">Considerations</p><p className="text-sm text-gray-700">{r.considerations}</p></div>}
                    {r.approach && <div><p className="text-xs font-bold text-gray-500 mb-1">Suggested Approach</p><p className="text-sm text-gray-700">{r.approach}</p></div>}
                    {r.resources && <div><p className="text-xs font-bold text-gray-500 mb-1">Resources</p><p className="text-sm text-gray-700">{r.resources}</p></div>}
                  </div>
                );
              } catch { return <p className="text-sm text-gray-700">{request.mentor_response}</p>; }
            })()}
            <Link to={`/mentorship/${id}/guidance`} className="text-purple-600 text-sm font-medium hover:underline mt-3 block">
              View Full Guidance →
            </Link>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          {isMentor && request.status === 'pending' && (
            <Link to={`/mentorship/${id}/respond`}>
              <Button>Write Guidance Response</Button>
            </Link>
          )}
          <Button variant="outline" onClick={() => navigate(-1)}>← Back</Button>
        </div>
      </div>
    </PageLayout>
  );
}

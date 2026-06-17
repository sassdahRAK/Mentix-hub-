import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PageLayout from '../../components/layout/PageLayout';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Textarea from '../../components/ui/Textarea';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import { getMentorshipById, respondMentorship } from '../../api/mentorship';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { UPLOADS_BASE } from '../../utils/constants';

export default function RespondMentorshipPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    overall_take:   '',
    considerations: '',
    approach:       '',
    resources:      '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!id) return;
    getMentorshipById(id)
      .then((res) => setRequest(res.data?.data ?? null))
      .catch(() => setRequest(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setErrors((p) => ({ ...p, [e.target.name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.overall_take.trim())   errs.overall_take   = 'Overall take is required';
    if (!form.considerations.trim()) errs.considerations = 'Please add considerations';
    if (!form.approach.trim())       errs.approach       = 'Suggested approach is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSubmitting(true);
    try {
      await respondMentorship(id, {
        status: 'accepted',
        mentor_response: JSON.stringify(form),
      });
      toast.success('Guidance submitted successfully!');
      navigate(`/mentorship/${id}`);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to submit response');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!window.confirm('Are you sure you want to reject this request?')) return;
    setSubmitting(true);
    try {
      await respondMentorship(id, { status: 'rejected' });
      toast.info('Request rejected');
      navigate('/inbox');
    } catch { toast.error('Failed to reject'); }
    finally { setSubmitting(false); }
  };

  if (loading) return <PageLayout><div className="flex justify-center py-24"><Spinner size={40} /></div></PageLayout>;
  if (!request) return <PageLayout><EmptyState icon="📭" title="Request not found" /></PageLayout>;

  const context = (() => { try { return JSON.parse(request.project_context || '{}'); } catch { return {}; } })();
  const studentAvatar = request.student_avatar ? `${UPLOADS_BASE}/avatars/${request.student_avatar}` : null;

  return (
    <PageLayout maxWidth="1100px">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Respond to Mentorship Request</h1>
      <p className="text-gray-500 mb-8">Share your expertise — your written guidance could shape their entire project.</p>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* ── Left: Request Info ── */}
        <div className="w-full lg:w-96 flex-shrink-0">
          <div className="card">
            <p className="section-label">Mentorship Request From</p>

            {/* Student */}
            <div className="flex items-center gap-3 mb-5">
              <Avatar src={studentAvatar} name={request.student_name} size={44} />
              <div>
                <p className="font-semibold text-gray-900">{request.student_name || 'Student'}</p>
                <span className="badge badge-student">STUDENT</span>
              </div>
            </div>

            {/* Project card */}
            <div className="bg-gray-50 rounded-xl p-4 flex flex-col gap-3">
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Project</p>
                <p className="font-semibold text-gray-900 mt-0.5">{context.title || '—'}</p>
              </div>
              {context.about && (
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">About</p>
                  <p className="text-sm text-gray-600 mt-0.5">{context.about}</p>
                </div>
              )}
              <div className="flex flex-wrap gap-4">
                {context.stage && (
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase">Stage</p>
                    <span className="badge badge-mentorship mt-1">{context.stage}</span>
                  </div>
                )}
                {context.guidance_type && (
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase">Looking For</p>
                    <span className="badge badge-collaborate mt-1">{context.guidance_type}</span>
                  </div>
                )}
              </div>
              {request.help_needed && (
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Needs Guidance On</p>
                  <p className="text-sm text-gray-700 italic mt-1">"{request.help_needed}"</p>
                </div>
              )}
              {context.already_tried && (
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Already Tried</p>
                  <p className="text-sm text-gray-700 italic mt-1">"{context.already_tried}"</p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 mt-4 p-3 bg-blue-50 rounded-xl">
              <span className="text-blue-500">ℹ️</span>
              <p className="text-xs text-blue-700">Read through their request carefully before writing your response.</p>
            </div>
          </div>
        </div>

        {/* ── Right: Response Form ── */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-5">
          <Textarea
            label="Your overall take on this project"
            name="overall_take"
            rows={4}
            placeholder="Initial impressions and potential..."
            value={form.overall_take}
            onChange={handleChange}
            error={errors.overall_take}
          />

          <Textarea
            label="What they should consider before building"
            name="considerations"
            rows={4}
            placeholder="List key risks, ethical dilemmas, or edge cases..."
            value={form.considerations}
            onChange={handleChange}
            error={errors.considerations}
          />

          <Textarea
            label="Suggested approach — how to build this correctly"
            name="approach"
            rows={5}
            placeholder="Recommended tech stack, frameworks, or methodologies..."
            value={form.approach}
            onChange={handleChange}
            error={errors.approach}
          />

          <Textarea
            label="Resources or references (optional)"
            name="resources"
            rows={3}
            placeholder="Links to papers, tools, or similar projects..."
            value={form.resources}
            onChange={handleChange}
          />

          <p className="text-xs text-gray-400 text-center">
            Your response will be saved and visible to the student in their request history. This is document-based guidance only.
          </p>

          <div className="flex gap-3">
            <Button type="submit" fullWidth loading={submitting}>Submit Guidance</Button>
            <Button type="button" variant="danger" onClick={handleReject} disabled={submitting}>Reject</Button>
          </div>
        </form>
      </div>
    </PageLayout>
  );
}

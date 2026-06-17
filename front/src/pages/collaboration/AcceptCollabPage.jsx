import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PageLayout from '../../components/layout/PageLayout';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import Textarea from '../../components/ui/Textarea';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import { getCollabById, respondCollab } from '../../api/collaboration';
import { useToast } from '../../context/ToastContext';
import { CONTACT_PLATFORMS, UPLOADS_BASE } from '../../utils/constants';

export default function AcceptCollabPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    reply_message:    '',
    contact_platform: 'Discord',
    contact_username: '',
    first_step:       '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!id) return;
    getCollabById(id)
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
    if (!form.reply_message.trim())  errs.reply_message  = 'Reply message is required';
    if (!form.contact_username.trim()) errs.contact_username = 'Contact username is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSubmitting(true);
    try {
      await respondCollab(id, {
        status: 'accepted',
        response_message: JSON.stringify({
          reply_message:    form.reply_message,
          contact_platform: form.contact_platform,
          contact_username: form.contact_username,
          first_step:       form.first_step,
        }),
      });
      toast.success('Collaboration accepted! Reply sent.');
      navigate('/inbox');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to send reply');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDecline = async () => {
    if (!window.confirm('Decline this collaboration request?')) return;
    setSubmitting(true);
    try {
      await respondCollab(id, { status: 'rejected' });
      toast.info('Request declined');
      navigate('/inbox');
    } catch { toast.error('Failed to decline'); }
    finally { setSubmitting(false); }
  };

  if (loading) return <PageLayout><div className="flex justify-center py-24"><Spinner size={40} /></div></PageLayout>;
  if (!request) return <PageLayout><EmptyState icon="📭" title="Request not found" /></PageLayout>;

  const senderAvatar = request.sender_avatar ? `${UPLOADS_BASE}/avatars/${request.sender_avatar}` : null;

  return (
    <PageLayout maxWidth="760px">
      <h1 className="text-3xl font-bold text-gray-900 text-center mb-1">Accept Collaboration</h1>
      <p className="text-center text-gray-500 mb-8">Yes, let's do it — here's how to reach me.</p>

      <div className="flex flex-col gap-5">
        {/* Original Request Summary */}
        <div className="card border border-gray-200">
          <p className="section-label">🔄 Original Request</p>
          <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-xl p-4 mb-3">
            <div>
              <p className="text-xs text-gray-500">Sender</p>
              <p className="font-semibold text-gray-900">{request.sender_name || 'Sender'}</p>
              <p className="text-xs text-gray-500">Graduate Student</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Project</p>
              <p className="font-semibold text-purple-700">{request.project_interest}</p>
            </div>
          </div>
          {request.why_needed && (
            <>
              <p className="text-xs text-gray-500 mb-1">Message</p>
              <p className="text-sm text-gray-700 italic bg-gray-50 p-3 rounded-xl">
                "{request.why_needed.slice(0, 160)}{request.why_needed.length > 160 ? '...' : ''}"
              </p>
            </>
          )}
        </div>

        {/* Reply Form */}
        <form onSubmit={handleSubmit} className="card flex flex-col gap-5">
          <div>
            <p className="text-sm font-medium text-gray-700 mb-1">Your Reply Message</p>
            <p className="text-xs text-gray-400 mb-2">Tell them you're in and what you're excited to build together.</p>
            <Textarea
              name="reply_message"
              rows={4}
              placeholder="Sounds great, I think our projects complement each other!"
              value={form.reply_message}
              onChange={handleChange}
              error={errors.reply_message}
            />
          </div>

          {/* Contact Platform */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Preferred Contact Platform</p>
            <div className="flex flex-wrap gap-2">
              {CONTACT_PLATFORMS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, contact_platform: p }))}
                  className={`pill text-xs ${form.contact_platform === p ? 'active' : ''}`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Contact Username */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Contact Username / Email</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">@</span>
              <input
                name="contact_username"
                value={form.contact_username}
                onChange={handleChange}
                placeholder="e.g. creative_mind#1234"
                className={`w-full border border-gray-300 rounded-xl pl-8 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 ${errors.contact_username ? 'border-red-400' : ''}`}
              />
            </div>
            {errors.contact_username && <p className="text-xs text-red-500">{errors.contact_username}</p>}
          </div>

          {/* First Step */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Suggested First Step</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">📅</span>
              <input
                name="first_step"
                value={form.first_step}
                onChange={handleChange}
                placeholder="e.g. DM me this week and we can meet at the library"
                className="w-full border border-gray-300 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <Button type="submit" fullWidth loading={submitting}>
              Send Reply &amp; Connect ▶
            </Button>
            <Button type="button" variant="outline" onClick={handleDecline} disabled={submitting}>
              Decline
            </Button>
          </div>
        </form>
      </div>
    </PageLayout>
  );
}

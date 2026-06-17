import { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import PageLayout from '../../components/layout/PageLayout';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Avatar from '../../components/ui/Avatar';
import { sendMentorshipRequest } from '../../api/mentorship';
import { getProfile } from '../../api/users';
import { useToast } from '../../context/ToastContext';
import { PROJECT_STAGES, GUIDANCE_TYPES, UPLOADS_BASE } from '../../utils/constants';

export default function RequestMentorshipPage() {
  const { mentorId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();

  const prefilledProject = location.state?.project ?? null;
  const prefilledMentor  = location.state?.mentor  ?? null;

  const [mentor, setMentor] = useState(prefilledMentor ?? null);
  const [mentorLoading, setMentorLoading] = useState(false);

  const [form, setForm] = useState({
    mentor_id:    mentorId || prefilledMentor?.id || '',
    project_title:'',
    about:        '',
    stage:        'In development',
    guidance_on:  '',
    already_tried:'',
    guidance_type:'All of the above',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors]   = useState({});

  // Load mentor if mentorId in URL
  useEffect(() => {
    if (mentorId && !mentor) {
      setMentorLoading(true);
      getProfile(mentorId)
        .then((res) => setMentor(res.data?.data ?? null))
        .catch(() => {})
        .finally(() => setMentorLoading(false));
    }
  }, [mentorId]);

  // Prefill project title if coming from project detail
  useEffect(() => {
    if (prefilledProject?.title) {
      setForm((p) => ({ ...p, project_title: prefilledProject.title }));
    }
  }, []);

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setErrors((p) => ({ ...p, [e.target.name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.mentor_id)          errs.mentor_id    = 'Please select a mentor';
    if (!form.project_title.trim()) errs.project_title = 'Project title is required';
    if (!form.about.trim())       errs.about        = 'Project description is required';
    if (!form.guidance_on.trim()) errs.guidance_on  = 'Please describe what guidance you need';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      await sendMentorshipRequest({
        mentor_id:     form.mentor_id,
        project_context: JSON.stringify({
          title:        form.project_title,
          about:        form.about,
          stage:        form.stage,
          guidance_type:form.guidance_type,
          already_tried:form.already_tried,
        }),
        help_needed: form.guidance_on,
      });
      toast.success('Mentorship request sent!');
      navigate('/success', {
        state: {
          title: 'Request Sent Successfully',
          subtitle: `Your project '${form.project_title}' has been shared with the mentor.`,
          tags: [form.guidance_type],
          projectTitle: form.project_title,
        },
      });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to send request');
    } finally {
      setLoading(false);
    }
  };

  const mentorAvatar = mentor?.avatar_url ? `${UPLOADS_BASE}/avatars/${mentor.avatar_url}` : null;

  return (
    <PageLayout maxWidth="960px">
      <h1 className="text-3xl font-bold text-gray-900 mb-1">Request Mentorship</h1>
      <p className="text-gray-500 mb-10">I'm building something and I'd love your direction.</p>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* ── Left Panel ── */}
        <div className="w-full lg:w-80 flex-shrink-0 flex flex-col gap-5">
          {/* Mentor Context */}
          <div className="card">
            <p className="section-label">Mentor Context</p>
            {mentorLoading ? (
              <div className="flex items-center gap-3 animate-pulse">
                <div className="w-12 h-12 rounded-full bg-gray-200" />
                <div className="flex flex-col gap-2 flex-1">
                  <div className="h-3 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ) : mentor ? (
              <div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl mb-3">
                  <Avatar src={mentorAvatar} name={mentor.full_name || mentor.username} size={44} />
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{mentor.full_name || mentor.username}</p>
                    <span className="badge badge-mentor text-xs">MENTOR</span>
                    <p className="text-xs text-gray-500 mt-0.5">{mentor.bio?.slice(0, 50) || 'Expert mentor'}</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600">
                  You're reaching out to <strong>{mentor.full_name || mentor.username}</strong> for guidance on your project.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">Mentor ID</label>
                <input
                  name="mentor_id"
                  placeholder="Enter mentor user ID"
                  value={form.mentor_id}
                  onChange={handleChange}
                  className="border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                {errors.mentor_id && <p className="text-xs text-red-500">{errors.mentor_id}</p>}
              </div>
            )}
          </div>

          {/* Why mentorship */}
          <div className="card bg-gray-50">
            <p className="text-xs font-bold text-purple-700 uppercase tracking-wider mb-2">Why Mentorship Works Here</p>
            <p className="text-sm text-gray-600">
              Mentors on MENTIX-Hub share written guidance based on their experience. You'll receive documented feedback — practical direction you can apply directly to your project.
            </p>
          </div>

          {/* Tip */}
          <div className="flex gap-2 p-3 bg-purple-50 rounded-xl">
            <span className="text-purple-500 mt-0.5">💡</span>
            <p className="text-sm text-purple-700 italic">
              Be specific about where you're stuck. Mentors can give better guidance when they understand exactly what stage your project is at and what you've already tried.
            </p>
          </div>
        </div>

        {/* ── Right Form ── */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-5">
          <Input
            label="Project Title"
            name="project_title"
            placeholder="e.g. Smart Campus Navigation App"
            value={form.project_title}
            onChange={handleChange}
            error={errors.project_title}
          />

          <Textarea
            label="What is your project about?"
            name="about"
            rows={4}
            placeholder="Briefly describe what you're building..."
            value={form.about}
            onChange={handleChange}
            error={errors.about}
          />

          {/* Stage pills */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">What stage is your project at?</p>
            <div className="flex flex-wrap gap-2">
              {PROJECT_STAGES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, stage: s }))}
                  className={`pill ${form.stage === s ? 'active' : ''}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <Textarea
            label="What do you specifically need guidance on?"
            name="guidance_on"
            rows={3}
            placeholder="e.g. I'm not sure how to structure my database schema..."
            value={form.guidance_on}
            onChange={handleChange}
            error={errors.guidance_on}
          />

          <Textarea
            label="What have you already tried or researched?"
            name="already_tried"
            rows={3}
            placeholder="e.g. I watched tutorials on REST APIs..."
            value={form.already_tried}
            onChange={handleChange}
          />

          {/* Guidance type pills */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">What kind of guidance are you looking for?</p>
            <div className="flex flex-wrap gap-2">
              {GUIDANCE_TYPES.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, guidance_type: g }))}
                  className={`pill ${form.guidance_type === g ? 'active' : ''}`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Button type="submit" fullWidth loading={loading}>
              Send Mentorship Request
            </Button>
            <p className="text-xs text-gray-400 text-center mt-3">
              The mentor will review your request and respond with written guidance. No sessions or calls — just documented advice.
            </p>
          </div>
        </form>
      </div>
    </PageLayout>
  );
}

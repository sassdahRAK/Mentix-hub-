import { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import PageLayout from '../../components/layout/PageLayout';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import { sendCollabRequest } from '../../api/collaboration';
import { getProjectById } from '../../api/projects';
import { useToast } from '../../context/ToastContext';
import { SKILL_OPTIONS } from '../../utils/constants';

export default function RequestCollabPage() {
  const { projectId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();

  const prefilledUser = location.state?.targetUser ?? null;

  const [targetProject, setTargetProject] = useState(null);
  const [form, setForm] = useState({
    receiver_id:      prefilledUser?.id || '',
    project_interest: targetProject?.title || '',
    own_project_name: '',
    own_project_desc: '',
    why_needed:       '',
    benefit:          '',
    skills:           [],
    connect_pref:     'Either',
    other_skill:      '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors]   = useState({});

  useEffect(() => {
    if (projectId) {
      getProjectById(projectId)
        .then((res) => {
          const p = res.data?.data;
          setTargetProject(p ?? null);
          setForm((prev) => ({
            ...prev,
            receiver_id: p?.author_id || prev.receiver_id,
            project_interest: p?.title || '',
          }));
        })
        .catch(() => {});
    }
  }, [projectId]);

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setErrors((p) => ({ ...p, [e.target.name]: '' }));
  };

  const toggleSkill = (skill) => {
    setForm((p) => ({
      ...p,
      skills: p.skills.includes(skill)
        ? p.skills.filter((s) => s !== skill)
        : [...p.skills, skill],
    }));
  };

  const validate = () => {
    const errs = {};
    if (!form.receiver_id)              errs.receiver_id      = 'Target user is required';
    if (!form.project_interest.trim())  errs.project_interest = 'Project name is required';
    if (!form.own_project_name.trim())  errs.own_project_name = 'Your project name is required';
    if (!form.why_needed.trim())        errs.why_needed       = 'Please explain why you want to collaborate';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    const allSkills = [...form.skills, ...(form.other_skill ? [form.other_skill] : [])];

    setLoading(true);
    try {
      await sendCollabRequest({
        receiver_id:     form.receiver_id,
        project_interest: form.project_interest,
        why_needed:       form.why_needed,
        benefit: JSON.stringify({
          own_project_name: form.own_project_name,
          own_project_desc: form.own_project_desc,
          benefit:          form.benefit,
          skills:           allSkills,
          connect_pref:     form.connect_pref,
        }),
      });
      toast.success('Collaboration request sent!');
      navigate('/success', {
        state: {
          title: 'Request Sent Successfully',
          subtitle: `Your collaboration request for "${form.project_interest}" has been sent.`,
          tags: allSkills.slice(0, 2),
          projectTitle: form.project_interest,
        },
      });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to send request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout maxWidth="700px">
      <h1 className="text-3xl font-bold text-gray-900 text-center mb-1">Request Collaboration</h1>
      <p className="text-center text-gray-500 mb-8 italic">
        "I saw your project, I have a similar vibe - let's work together."
      </p>

      <form onSubmit={handleSubmit} className="card flex flex-col gap-5">
        {/* Intro */}
        <Textarea
          name="benefit"
          rows={3}
          placeholder="Introduce yourself and your project."
          value={form.benefit}
          onChange={handleChange}
        />

        {/* Project interested in */}
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">Project you're interested in</label>
          <input
            name="project_interest"
            value={form.project_interest}
            onChange={handleChange}
            placeholder="Smart campus navigation"
            className={`border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 ${errors.project_interest ? 'border-red-400' : ''}`}
          />
          {errors.project_interest && <p className="text-xs text-red-500">{errors.project_interest}</p>}
        </div>

        {/* Target user (if not from project page) */}
        {!projectId && !prefilledUser && (
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Recipient User ID</label>
            <input
              name="receiver_id"
              value={form.receiver_id}
              onChange={handleChange}
              placeholder="Enter the user's ID"
              className={`border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 ${errors.receiver_id ? 'border-red-400' : ''}`}
            />
            {errors.receiver_id && <p className="text-xs text-red-500">{errors.receiver_id}</p>}
          </div>
        )}

        {/* About your own project */}
        <div className="flex flex-col gap-3">
          <p className="text-sm font-semibold text-gray-700">About your own project</p>
          <Input
            label="Name of your project"
            name="own_project_name"
            placeholder="e.g., AI powered Study Buddy"
            value={form.own_project_name}
            onChange={handleChange}
            error={errors.own_project_name}
          />
          <Textarea
            name="own_project_desc"
            rows={3}
            placeholder="Brief description of what you are working on"
            value={form.own_project_desc}
            onChange={handleChange}
          />
        </div>

        {/* Why collaborate */}
        <Textarea
          label="Why you want to collaborate?"
          name="why_needed"
          rows={3}
          placeholder="We can combine ...."
          value={form.why_needed}
          onChange={handleChange}
          error={errors.why_needed}
        />

        {/* Skills */}
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">What you bring to the table</p>
          <div className="flex flex-wrap gap-2">
            {SKILL_OPTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => toggleSkill(s)}
                className={`pill text-xs ${form.skills.includes(s) ? 'active' : ''}`}
              >
                {s}
              </button>
            ))}
          </div>
          <input
            name="other_skill"
            value={form.other_skill}
            onChange={handleChange}
            placeholder="Add other skill"
            className="mt-3 w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        {/* Preferred connect */}
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Preferred way to connect</p>
          <div className="flex gap-3 flex-wrap">
            {['Either', 'In Person', 'Online'].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setForm((p) => ({ ...p, connect_pref: opt }))}
                className={`pill ${form.connect_pref === opt ? 'active' : ''}`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <Button type="submit" fullWidth loading={loading}>
          Send collaboration request
        </Button>
      </form>
    </PageLayout>
  );
}

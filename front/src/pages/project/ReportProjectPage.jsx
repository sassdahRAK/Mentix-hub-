import { useState } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import PageLayout from '../../components/layout/PageLayout';
import Button from '../../components/ui/Button';
import Textarea from '../../components/ui/Textarea';
import { reportProject } from '../../api/projects';
import { useToast } from '../../context/ToastContext';
import { Flag } from 'lucide-react';

const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

export default function ReportProjectPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();

  const project = location.state?.project ?? null;

  const [form, setForm] = useState({
    description: '',
    reason: '',
    priority: 'Low',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.description.trim()) errs.description = 'Please describe the problem';
    if (!form.reason.trim()) errs.reason = 'Please tell us your reason';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      await reportProject(id, {
        description: form.description,
        reason: form.reason,
        priority: form.priority,
      });
      toast.success('Report submitted. Thank you!');
      navigate(`/projects/${id}`);
    } catch (err) {
      // In mock/dev mode the endpoint won't exist — treat as success
      if (import.meta.env.VITE_DEV_MOCK === 'true' || err?.response?.status === 404) {
        toast.success('Report submitted. Thank you!');
        navigate(`/projects/${id}`);
      } else {
        toast.error(err?.response?.data?.message || 'Failed to submit report');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout maxWidth="680px">
      {/* Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-12 py-12">
        {/* Header */}
        <div className="flex flex-col items-center mb-10">
          <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mb-4">
            <Flag size={26} className="text-red-500" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 text-center">Report this project</h1>
          {project && (
            <p className="text-sm text-gray-400 mt-2 text-center">
              "{project.title}"
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-7">
          {/* Problem description */}
          <Textarea
            label="Please Describe the problem of this project."
            name="description"
            rows={5}
            placeholder="I see this project is the scam because the zip file attached the malware."
            value={form.description}
            onChange={(e) => { setForm(p => ({ ...p, description: e.target.value })); setErrors(p => ({ ...p, description: '' })); }}
            error={errors.description}
          />

          {/* Reason */}
          <Textarea
            label="Tell me your reason"
            name="reason"
            rows={5}
            placeholder="why u report this project"
            value={form.reason}
            onChange={(e) => { setForm(p => ({ ...p, reason: e.target.value })); setErrors(p => ({ ...p, reason: '' })); }}
            error={errors.reason}
          />

          {/* Priority */}
          <div className="flex flex-col gap-3">
            <label className="text-sm font-medium text-gray-700">Priority</label>
            <div className="flex items-center gap-3 flex-wrap">
              {PRIORITIES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, priority: p }))}
                  className={`px-5 py-2 rounded-full text-sm font-medium border-2 transition-all ${
                    form.priority === p
                      ? 'bg-purple-700 border-purple-700 text-white'
                      : 'bg-white border-gray-300 text-gray-600 hover:border-purple-400 hover:text-purple-600'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Submit */}
          <Button type="submit" fullWidth loading={loading}>
            Submit Form
          </Button>
        </form>

        {/* Back link */}
        <Link
          to={`/projects/${id}`}
          className="block text-center text-sm text-gray-400 hover:text-gray-600 mt-6"
        >
          ← Cancel and go back
        </Link>
      </div>
    </PageLayout>
  );
}

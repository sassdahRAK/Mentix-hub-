import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../../components/layout/PageLayout';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import { createProject, uploadProjectImage, uploadProjectFile } from '../../api/projects';
import { useToast } from '../../context/ToastContext';
import { CATEGORIES } from '../../utils/constants';
import { ImagePlus, Package } from 'lucide-react';

export default function UploadProjectPage() {
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    category: '',
    tags: '',
    description: '',
  });
  const [coverFile, setCoverFile]     = useState(null);
  const [projectFile, setProjectFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [agreed, setAgreed]   = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors]   = useState({});

  const coverRef   = useRef();
  const fileRef    = useRef();

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setErrors((p) => ({ ...p, [e.target.name]: '' }));
  };

  const handleCover = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setCoverFile(f);
    setCoverPreview(URL.createObjectURL(f));
  };

  const handleProjectFile = (e) => {
    const f = e.target.files?.[0];
    if (f) setProjectFile(f);
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim())       errs.title       = 'Project title is required';
    if (!form.category)           errs.category     = 'Please select a category';
    if (!form.description.trim()) errs.description  = 'Description is required';
    if (!agreed)                  errs.agreed       = 'You must agree to the Community Guidelines';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      // 1. Create project
      const tagsArray = form.tags
        ? form.tags.split(',').map((t) => t.trim()).filter(Boolean)
        : [];

      const res = await createProject({
        title: form.title,
        description: form.description,
        tags: [...(form.category ? [form.category] : []), ...tagsArray],
      });

      const projectId = res.data?.data?.id;

      // 2. Upload cover image (if provided)
      if (coverFile && projectId) {
        const fd = new FormData();
        fd.append('image', coverFile);
        await uploadProjectImage(projectId, fd).catch(() => null);
      }

      // 3. Upload project file (if provided)
      if (projectFile && projectId) {
        const fd = new FormData();
        fd.append('file', projectFile);
        await uploadProjectFile(projectId, fd).catch(() => null);
      }

      toast.success('Project submitted successfully!');
      navigate(`/projects/${projectId}`);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to submit project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout maxWidth="760px">
      <h1 className="text-3xl font-bold text-gray-900 text-center mb-2">Share Your Innovation</h1>
      <p className="text-center text-gray-500 mb-10">
        Contribute your research, code, or design projects to the academic community.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* ── Basic Information ── */}
        <div className="card">
          <p className="section-label">Basic Information</p>

          <div className="flex flex-col gap-4">
            <Input
              label="Project Title"
              name="title"
              placeholder="e.g. Neural Network Optimization for Urban Planning"
              value={form.title}
              onChange={handleChange}
              error={errors.title}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Category */}
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">Categories</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className={`border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white ${errors.category ? 'border-red-400' : ''}`}
                >
                  <option value="">Select a category</option>
                  {CATEGORIES.filter((c) => c.value).map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
                {errors.category && <p className="text-xs text-red-500">{errors.category}</p>}
              </div>

              {/* Technical Tags */}
              <Input
                label="Technical Tags"
                name="tags"
                placeholder="Python, TensorFlow, CAD..."
                value={form.tags}
                onChange={handleChange}
              />
            </div>

            <Textarea
              label="Detail Description"
              name="description"
              rows={6}
              placeholder="Describe the problem, methodology, and result of your project..."
              value={form.description}
              onChange={handleChange}
              error={errors.description}
            />
          </div>
        </div>

        {/* ── File Uploads ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Cover Image */}
          <div className="card">
            <p className="section-label">Project Cover</p>
            <div
              onClick={() => coverRef.current?.click()}
              className="border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center gap-2 cursor-pointer hover:border-purple-400 transition-colors"
            >
              {coverPreview ? (
                <img src={coverPreview} alt="cover" className="w-full h-32 object-cover rounded-lg" />
              ) : (
                <>
                  <ImagePlus size={40} className="text-purple-300" />
                  <p className="font-medium text-sm text-gray-700">Upload Cover Image</p>
                  <p className="text-xs text-gray-400">PNG, JPG up to 10MB</p>
                </>
              )}
            </div>
            <input ref={coverRef} type="file" accept="image/*" className="hidden" onChange={handleCover} />
          </div>

          {/* Project File */}
          <div className="card">
            <p className="section-label">Project Files</p>
            <div
              onClick={() => fileRef.current?.click()}
              className="border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center gap-2 cursor-pointer hover:border-purple-400 transition-colors"
            >
              {projectFile ? (
                <div className="text-center">
                  <Package size={40} className="text-purple-600 mx-auto" />
                  <p className="text-sm font-medium text-gray-700 mt-2 truncate max-w-full">{projectFile.name}</p>
                </div>
              ) : (
                <>
                  <Package size={40} className="text-purple-300" />
                  <p className="font-medium text-sm text-gray-700">Attach ZIP Bundle</p>
                  <p className="text-xs text-gray-400">Source code, PDFs, Assets</p>
                </>
              )}
            </div>
            <input ref={fileRef} type="file" accept=".zip,.pdf,.rar" className="hidden" onChange={handleProjectFile} />
          </div>
        </div>

        {/* ── Submit ── */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => { setAgreed(e.target.checked); setErrors((p) => ({ ...p, agreed: '' })); }}
                className="rounded border-gray-300"
              />
              <span className="text-sm text-gray-600">
                I agree to the{' '}
                <span className="text-purple-600 font-medium">Community Guidelines</span>
              </span>
            </label>
            {errors.agreed && <p className="text-xs text-red-500 mt-1">{errors.agreed}</p>}
          </div>

          <Button type="submit" loading={loading}>
            Submit Project
          </Button>
        </div>
      </form>
    </PageLayout>
  );
}

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PageLayout from '../../components/layout/PageLayout';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Button from '../../components/ui/Button';
import { getMentorshipById } from '../../api/mentorship';

export default function MentorshipGuidancePage() {
  const { id } = useParams();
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
  if (!request?.mentor_response) return <PageLayout><EmptyState icon="⏳" title="No guidance yet" description="The mentor hasn't responded yet." action={<Button onClick={() => navigate(-1)}>← Go Back</Button>} /></PageLayout>;

  const response = (() => { try { return JSON.parse(request.mentor_response); } catch { return { overall_take: request.mentor_response }; } })();
  const context  = (() => { try { return JSON.parse(request.project_context || '{}'); } catch { return {}; } })();

  const phases = response.approach
    ? response.approach.split('\n').filter(Boolean).map((p, i) => ({
        number: `0${i + 1}`,
        title: `Phase ${['One', 'Two', 'Three', 'Four'][i] || i + 1}`,
        content: p,
      }))
    : null;

  return (
    <PageLayout maxWidth="840px">
      {/* Breadcrumb */}
      <p className="text-xs text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1">
        📋 <span>Mentorship Archive / Session #{request.id}</span>
      </p>

      <h1 className="text-2xl font-bold text-gray-900 mb-1">Mentorship Guidance Details</h1>
      <p className="text-sm text-gray-500 mb-8">Expert feedback synthesized for academic research acceleration.</p>

      <div className="flex flex-col gap-5">
        {/* Overall Take */}
        {response.overall_take && (
          <div className="card flex gap-3">
            <span className="text-2xl flex-shrink-0">🧠</span>
            <div>
              <h2 className="font-semibold text-gray-900 mb-2">Overall Take</h2>
              <p className="text-sm text-gray-700 italic leading-relaxed">"{response.overall_take}"</p>
            </div>
          </div>
        )}

        {/* Critical Considerations */}
        {response.considerations && (
          <div className="card flex gap-3">
            <span className="text-2xl flex-shrink-0">⚠️</span>
            <div>
              <h2 className="font-semibold text-gray-900 mb-2">Critical Considerations</h2>
              <p className="text-sm text-gray-700 leading-relaxed">{response.considerations}</p>
            </div>
          </div>
        )}

        {/* Suggested Approach */}
        {response.approach && (
          <div className="bg-purple-700 rounded-2xl p-6 text-white">
            <div className="flex items-center gap-2 mb-5">
              <span className="text-xl">📊</span>
              <h2 className="font-semibold text-lg">Suggested Approach</h2>
            </div>
            {phases && phases.length > 1 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {phases.map((ph) => (
                  <div key={ph.number} className="bg-white/10 rounded-xl p-4">
                    <p className="text-xs text-purple-200 font-bold uppercase tracking-wider mb-1">
                      {ph.number} {ph.title}
                    </p>
                    <p className="text-sm text-purple-100">{ph.content}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-purple-100 leading-relaxed">{response.approach}</p>
            )}
          </div>
        )}

        {/* Resources */}
        {response.resources && (
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-2">📚 Resources & References</h2>
            <p className="text-sm text-gray-700 whitespace-pre-line">{response.resources}</p>
          </div>
        )}

        <Button variant="outline" onClick={() => navigate(-1)}>← Back to Request</Button>
      </div>
    </PageLayout>
  );
}

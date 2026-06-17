import { useLocation, useNavigate, Link } from 'react-router-dom';
import PageLayout from '../../components/layout/PageLayout';
import Button from '../../components/ui/Button';

export default function SuccessPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    title        = 'Request Sent Successfully',
    subtitle     = 'Your request has been submitted.',
    projectTitle = '',
    tags         = [],
    requestId    = null,
  } = location.state ?? {};

  return (
    <PageLayout maxWidth="700px">
      <div className="flex flex-col items-center justify-center py-12">
        {/* Check icon */}
        <div className="w-20 h-20 rounded-full bg-purple-100 flex items-center justify-center mb-6">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="11" stroke="#6B21E8" strokeWidth="1.5" />
            <path d="M7 12.5l3.5 3.5 6.5-7" stroke="#6B21E8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        {/* Content card */}
        <div className="card w-full text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{title}</h1>
          <p className="text-sm text-gray-500 mb-6">
            {subtitle.includes("'") ? (
              <>
                {subtitle.split("'")[0]}
                <span className="text-purple-700 font-medium">'{projectTitle || subtitle.split("'")[1]}'</span>
                {subtitle.split("'").slice(2).join("'")}
              </>
            ) : subtitle}
          </p>

          {/* Summary card */}
          {(projectTitle || tags.length > 0) && (
            <div className="bg-gray-50 rounded-xl p-4 flex items-center gap-4 text-left mb-6">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center text-lg flex-shrink-0">
                🎓
              </div>
              <div className="flex-1">
                {projectTitle && (
                  <>
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-bold">Project Title</p>
                    <p className="font-semibold text-gray-900">{projectTitle}</p>
                  </>
                )}
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {tags.filter(Boolean).map((t) => (
                      <span key={t} className="badge badge-collaborate text-xs">{t}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 justify-center">
            <Button onClick={() => navigate('/dashboard')}>
              Return to Dashboard →
            </Button>
            <Link to="/inbox">
              <Button variant="outline">View My Requests</Button>
            </Link>
          </div>

          {/* Request ID */}
          {requestId && (
            <p className="text-xs text-gray-400 mt-6 flex items-center justify-center gap-1">
              🔒 Request ID: #{requestId}
            </p>
          )}
        </div>
      </div>
    </PageLayout>
  );
}

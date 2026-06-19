import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from './PrivateRoute';

// Auth
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage';
import VerifyOtpPage from '../pages/auth/VerifyOtpPage';

// Main
import DashboardPage from '../pages/dashboard/DashboardPage';
import UploadProjectPage from '../pages/project/UploadProjectPage';
import ProjectDetailPage from '../pages/project/ProjectDetailPage';
import ReportProjectPage from '../pages/project/ReportProjectPage';

// Profile
import ProfilePage from '../pages/profile/ProfilePage';

// Mentorship
import MentorsPage from '../pages/mentorship/MentorsPage';
import RequestMentorshipPage from '../pages/mentorship/RequestMentorshipPage';
import MentorshipDetailPage from '../pages/mentorship/MentorshipDetailPage';
import RespondMentorshipPage from '../pages/mentorship/RespondMentorshipPage';
import MentorshipGuidancePage from '../pages/mentorship/MentorshipGuidancePage';

// Collaboration
import RequestCollabPage from '../pages/collaboration/RequestCollabPage';
import CollabDetailPage from '../pages/collaboration/CollabDetailPage';
import AcceptCollabPage from '../pages/collaboration/AcceptCollabPage';
import CollabReplyDetailPage from '../pages/collaboration/CollabReplyDetailPage';

// Inbox
import InboxPage from '../pages/inbox/InboxPage';

// Success
import SuccessPage from '../pages/success/SuccessPage';

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-otp" element={<VerifyOtpPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Protected */}
        <Route path="/" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
        <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
        <Route path="/upload" element={<PrivateRoute><UploadProjectPage /></PrivateRoute>} />
        <Route path="/projects/:id" element={<PrivateRoute><ProjectDetailPage /></PrivateRoute>} />
        <Route path="/projects/:id/report" element={<PrivateRoute><ReportProjectPage /></PrivateRoute>} />
        <Route path="/profile/:id?" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />

        {/* Mentors directory */}
        <Route path="/mentors" element={<PrivateRoute><MentorsPage /></PrivateRoute>} />

        {/* Mentorship flow */}
        <Route path="/mentorship/request/:mentorId?" element={<PrivateRoute><RequestMentorshipPage /></PrivateRoute>} />
        <Route path="/mentorship/:id" element={<PrivateRoute><MentorshipDetailPage /></PrivateRoute>} />
        <Route path="/mentorship/:id/respond" element={<PrivateRoute><RespondMentorshipPage /></PrivateRoute>} />
        <Route path="/mentorship/:id/guidance" element={<PrivateRoute><MentorshipGuidancePage /></PrivateRoute>} />

        {/* Collaboration */}
        <Route path="/collaboration/request/:projectId?" element={<PrivateRoute><RequestCollabPage /></PrivateRoute>} />
        <Route path="/collaboration/:id" element={<PrivateRoute><CollabDetailPage /></PrivateRoute>} />
        <Route path="/collaboration/:id/accept" element={<PrivateRoute><AcceptCollabPage /></PrivateRoute>} />
        <Route path="/collaboration/:id/reply" element={<PrivateRoute><CollabReplyDetailPage /></PrivateRoute>} />

        {/* Inbox */}
        <Route path="/inbox" element={<PrivateRoute><InboxPage /></PrivateRoute>} />

        {/* Success */}
        <Route path="/success" element={<PrivateRoute><SuccessPage /></PrivateRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

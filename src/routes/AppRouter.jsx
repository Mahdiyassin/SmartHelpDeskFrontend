import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ROUTES } from '../config/routes'
import { ADMIN_ROLES, STAFF_ROLES, STUDENT_ROLES } from '../config/roles'
import ProtectedRoute from './ProtectedRoute'
import GuestRoute from './GuestRoute'
import AppLayout from '../components/layout/AppLayout'
import PageLoader from '../components/common/PageLoader'

// Pages are loaded on demand (smaller first download)
const LoginPage = lazy(() => import('../pages/auth/LoginPage'))
const RegisterPage = lazy(() => import('../pages/auth/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('../pages/auth/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('../pages/auth/ResetPasswordPage'))
const AcceptInvitationPage = lazy(() => import('../pages/auth/AcceptInvitationPage'))
const DashboardPage = lazy(() => import('../pages/DashboardPage'))
const ProfilePage = lazy(() => import('../pages/ProfilePage'))
const UsersPage = lazy(() => import('../pages/users/UsersPage'))
const MasterDataPage = lazy(() => import('../pages/masterData/MasterDataPage'))
const TeamsPage = lazy(() => import('../pages/masterData/TeamsPage'))
const CategoriesPage = lazy(() => import('../pages/masterData/CategoriesPage'))
const PrioritiesPage = lazy(() => import('../pages/masterData/PrioritiesPage'))
const SlaPoliciesPage = lazy(() => import('../pages/masterData/SlaPoliciesPage'))
const MyTicketsPage = lazy(() => import('../pages/tickets/MyTicketsPage'))
const NewTicketPage = lazy(() => import('../pages/tickets/NewTicketPage'))
const TicketSubmittedPage = lazy(() => import('../pages/tickets/TicketSubmittedPage'))
const TicketDetailsPage = lazy(() => import('../pages/tickets/TicketDetailsPage'))
const QueuePage = lazy(() => import('../pages/agent/QueuePage'))
const AgentTicketPage = lazy(() => import('../pages/agent/AgentTicketPage'))
const KnowledgeBasePage = lazy(() => import('../pages/knowledgeBase/KnowledgeBasePage'))
const AnalyticsPage = lazy(() => import('../pages/analytics/AnalyticsPage'))
const ForbiddenPage = lazy(() => import('../pages/ForbiddenPage'))
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'))

/** All routes of the app. */
export default function AppRouter() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Guests only */}
        <Route element={<GuestRoute />}>
          <Route path={ROUTES.login} element={<LoginPage />} />
          <Route path={ROUTES.register} element={<RegisterPage />} />
          <Route path={ROUTES.forgotPassword} element={<ForgotPasswordPage />} />
        </Route>

        {/* Links from the emails: open for everyone */}
        <Route path={ROUTES.resetPassword} element={<ResetPasswordPage />} />
        <Route path={ROUTES.acceptInvitation} element={<AcceptInvitationPage />} />

        {/* Signed-in users */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path={ROUTES.home} element={<DashboardPage />} />
            <Route path={ROUTES.profile} element={<ProfilePage />} />
            <Route path={ROUTES.forbidden} element={<ForbiddenPage />} />

            <Route element={<ProtectedRoute roles={STUDENT_ROLES} />}>
              <Route path={ROUTES.myTickets} element={<MyTicketsPage />} />
              <Route path={ROUTES.newTicket} element={<NewTicketPage />} />
              <Route path={ROUTES.ticketSubmitted} element={<TicketSubmittedPage />} />
              <Route path={ROUTES.ticket} element={<TicketDetailsPage />} />
            </Route>

            <Route element={<ProtectedRoute roles={STAFF_ROLES} />}>
              <Route path={ROUTES.queue} element={<QueuePage />} />
              <Route path={ROUTES.queueTicket} element={<AgentTicketPage />} />
              <Route path={ROUTES.knowledgeBase} element={<KnowledgeBasePage />} />
            </Route>

            <Route element={<ProtectedRoute roles={ADMIN_ROLES} />}>
              <Route path={ROUTES.analytics} element={<AnalyticsPage />} />
              <Route path={ROUTES.users} element={<UsersPage />} />
              <Route path={ROUTES.masterData} element={<MasterDataPage />}>
                <Route index element={<Navigate to={ROUTES.teams} replace />} />
                <Route path={ROUTES.teams} element={<TeamsPage />} />
                <Route path={ROUTES.categories} element={<CategoriesPage />} />
                <Route path={ROUTES.priorities} element={<PrioritiesPage />} />
                <Route path={ROUTES.slaPolicies} element={<SlaPoliciesPage />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  )
}

import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { lazy, Suspense } from 'react';
import { Center, Loader } from '@mantine/core';
import { AnimatePresence, motion } from 'framer-motion';
import { ProfileCard } from './components/ProfileCard';
import { ErrorBoundary } from './components/ErrorBoundary';

const Home = lazy(() => import('./pages/Home').then(m => ({ default: m.Home })));
const TourDetail = lazy(() => import('./pages/TourDetail').then(m => ({ default: m.TourDetail })));
const Login = lazy(() => import('./pages/Login').then(m => ({ default: m.Login })));
const Register = lazy(() => import('./pages/Register').then(m => ({ default: m.Register })));
const OrganizerRegister = lazy(() => import('./pages/OrganizerRegister').then(m => ({ default: m.OrganizerRegister })));
const Profile = lazy(() => import('./pages/Profile').then(m => ({ default: m.Profile })));
const AddTour = lazy(() => import('./pages/AddTour').then(m => ({ default: m.AddTour })));
const GuideDashboard = lazy(() => import('./pages/GuideDashboard').then(m => ({ default: m.GuideDashboard })));
const ManageTourDetail = lazy(() => import('./pages/ManageTourDetail').then(m => ({ default: m.ManageTourDetail })));
const About = lazy(() => import('./pages/About').then(m => ({ default: m.About })));
const NotFound = lazy(() => import('./pages/NotFound').then(m => ({ default: m.NotFound })));

function PageWrapper({ children }: { children: React.ReactNode }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
        >
            {children}
        </motion.div>
    );
}

import { ProtectedRoute } from './components/ProtectedRoute';
const GuideProfile = lazy(() => import('./pages/GuideProfile').then(m => ({ default: m.GuideProfile })));
const VerifyAccountPage = lazy(() => import('./pages/VerifyAccountPage').then(m => ({ default: m.VerifyAccountPage })));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword').then(m => ({ default: m.ForgotPassword })));

function AnimatedRoutes() {
    const location = useLocation();
    return (
        <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
                {/* Public Routes */}
                <Route path="/" element={<PageWrapper><Home /></PageWrapper>} />
                <Route path="/tour/:id" element={<PageWrapper><TourDetail /></PageWrapper>} />
                <Route path="/login" element={<PageWrapper><Login /></PageWrapper>} />
                <Route path="/register" element={<PageWrapper><Register /></PageWrapper>} />
                <Route path="/organizer-register" element={<PageWrapper><OrganizerRegister /></PageWrapper>} />
                <Route path="/forgot-password" element={<PageWrapper><ForgotPassword /></PageWrapper>} />
                <Route path="/about" element={<PageWrapper><About /></PageWrapper>} />
                <Route path="/guide/:id" element={<PageWrapper><GuideProfile /></PageWrapper>} />
                <Route path="/test-ui" element={<ProfileCard guide={{ name: 'Test Guide', profilePictureUrl: '' }} />} />
                {/* Protected Routes (Everyone logged in) */}
                <Route element={<ProtectedRoute />}>
                    <Route path="/verify-page" element={<PageWrapper><VerifyAccountPage /></PageWrapper>} />
                    <Route path="/profile" element={<PageWrapper><Profile /></PageWrapper>} />
                </Route>

                {/* Protected Routes (Guides/Companies only) */}
                <Route element={<ProtectedRoute allowedRoles={['TourGuide', 'TourCompany']} />}>
                    <Route path="/add-tour" element={<PageWrapper><AddTour /></PageWrapper>} />
                    <Route path="/guide-dashboard" element={<PageWrapper><GuideDashboard /></PageWrapper>} />
                    <Route path="/manage-tour/:id" element={<PageWrapper><ManageTourDetail /></PageWrapper>} />
                </Route>

                {/* Fallback 404 Route */}
                <Route path="*" element={<PageWrapper><NotFound /></PageWrapper>} />
            </Routes>
        </AnimatePresence>
    );
}

function App() {
    return (
        <ErrorBoundary>
            <BrowserRouter>
                <Layout>
                    <Suspense fallback={<Center style={{ height: '50vh' }}><Loader color="brand" variant="dots" /></Center>}>
                        <AnimatedRoutes />
                    </Suspense>
                </Layout>
            </BrowserRouter>
        </ErrorBoundary>
    );
}

export default App;

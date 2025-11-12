import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import Home from './pages/Home.jsx'
import MoodJournal from './pages/MoodJournal.jsx'
import Chat from './pages/Chat.jsx'
import Analytics from './pages/Analytics.jsx'
import Login from './pages/Login.jsx'
import AuthCallback from './pages/AuthCallback.jsx'
import ResetPassword from './pages/ResetPassword.jsx'
import Drawing from './pages/Drawing.jsx'
import Voice from './pages/Voice.jsx'
import WebcamPage from './pages/Webcam.jsx'
import Settings from './pages/Settings.jsx'
import OCR from './pages/OCR.jsx'
import ObjectCounting from './pages/ObjectCounting.jsx'
import BackgroundRemoval from './pages/BackgroundRemoval.jsx'
import FingerCounter from './pages/FingerCounter.jsx'
import GestureRecognition from './pages/GestureRecognition.jsx'
import BreathingExercise from './pages/BreathingExercise.jsx'
import Meditation from './pages/Meditation.jsx'
import SelfCare from './pages/SelfCare.jsx'
import Resources from './pages/Resources.jsx'
import Affirmations from './pages/Affirmations.jsx'
import Community from './pages/Community.jsx'
import NotFound from './pages/NotFound.jsx'
import { AuthProvider } from './store/AuthContext.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

// Apply dark mode on initial load
(function() {
  const saved = JSON.parse(localStorage.getItem('settings') || '{}')
  if (saved.dark) {
    document.documentElement.classList.add('dark-mode')
    document.documentElement.setAttribute('data-theme', 'dark')
  }
})()

const router = createBrowserRouter([
  {
    path: '/',
    element: <Home />
  },
  {
    path: '/app',
    element: <ProtectedRoute><App /></ProtectedRoute>,
    children: [
      { path: 'journal', element: <MoodJournal /> },
      { path: 'chat', element: <Chat /> },
      { path: 'analytics', element: <Analytics /> },
      { path: 'drawing', element: <Drawing /> },
      { path: 'voice', element: <Voice /> },
      { path: 'webcam', element: <WebcamPage /> },
      { path: 'ocr', element: <OCR /> },
      { path: 'object-counting', element: <ObjectCounting /> },
      { path: 'background-removal', element: <BackgroundRemoval /> },
      { path: 'finger-counter', element: <FingerCounter /> },
      { path: 'gesture-recognition', element: <GestureRecognition /> },
      { path: 'breathing', element: <BreathingExercise /> },
      { path: 'meditation', element: <Meditation /> },
      { path: 'self-care', element: <SelfCare /> },
      { path: 'resources', element: <Resources /> },
      { path: 'affirmations', element: <Affirmations /> },
      { path: 'community', element: <Community /> },
      { path: 'settings', element: <Settings /> },
      { index: true, element: <MoodJournal /> }
    ]
  },
  { path: '/login', element: <Login /> },
  { path: '/auth/callback', element: <AuthCallback /> },
  { path: '/reset-password', element: <ResetPassword /> },
  { path: '*', element: <NotFound /> }
])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </StrictMode>,
)

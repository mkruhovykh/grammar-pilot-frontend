import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { SessionProvider } from './hooks/useSession';
import { Dashboard } from './pages/Dashboard';
import { Generate } from './pages/Generate';
import { Exercise } from './pages/Exercise';
import { Result } from './pages/Result';
import { Library } from './pages/Library';
import { History } from './pages/History';
import { Profile } from './pages/Profile';
import { WeakSpots } from './pages/WeakSpots';
import { SessionReview } from './pages/SessionReview';
import { Onboarding } from './pages/Onboarding';

function App() {
  return (
    <BrowserRouter>
      <SessionProvider>
        <Routes>
          <Route path="/onboarding" element={<Onboarding />} />
          <Route element={<AppLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/generate" element={<Generate />} />
            <Route path="/exercise" element={<Exercise />} />
            <Route path="/exercise/:id" element={<Exercise />} />
            <Route path="/result" element={<Result />} />
            <Route path="/result/:id" element={<Result />} />
            <Route path="/library" element={<Library />} />
            <Route path="/history" element={<History />} />
            <Route path="/sessions/:id/review" element={<SessionReview />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/weak-spots" element={<WeakSpots />} />
          </Route>
        </Routes>
      </SessionProvider>
    </BrowserRouter>
  );
}

export default App;

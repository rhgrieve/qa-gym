import { useEffect } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { dueReviews } from './engine/progress';
import { Dashboard } from './pages/Dashboard';
import { Home } from './pages/Home';
import { LessonPage } from './pages/Lesson';
import { Review } from './pages/Review';
import { useProgress } from './store';

export function App() {
  const progress = useProgress();
  const due = dueReviews(progress).length;
  const { pathname } = useLocation();
  useEffect(() => {
    // Braces matter: newer browsers return a Promise from scrollTo, which React would take for a cleanup.
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <Link to="/" className="brand" aria-label="QA Gym home">
          <span className="brand-mark" aria-hidden="true">
            ✓
          </span>
          QA Gym
        </Link>
        <nav aria-label="Main">
          <NavLink to="/" end>
            Path
          </NavLink>
          <NavLink to="/review">
            Review{due > 0 && <span className="badge">{due}</span>}
          </NavLink>
          <NavLink to="/progress">Progress</NavLink>
        </nav>
        <span className="xp" title="Experience points">
          {progress.xp} XP
        </span>
      </header>
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/lesson/:id" element={<LessonPage />} />
          <Route path="/review" element={<Review />} />
          <Route path="/progress" element={<Dashboard />} />
          <Route
            path="*"
            element={
              <div className="page narrow">
                <h1>Page not found</h1>
                <p>
                  <Link to="/">Back to the path</Link>
                </p>
              </div>
            }
          />
        </Routes>
      </main>
      <footer className="site-footer">Your progress is stored in this browser only.</footer>
    </>
  );
}

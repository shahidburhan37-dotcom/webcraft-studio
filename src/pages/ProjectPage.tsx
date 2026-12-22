import { Link, useParams } from 'react-router-dom';
import { projects } from '../data/projects';
import { BrowserFrame, ProjectArt, Reveal } from '../components/ui';
import Footer from '../sections/Footer';
import NotFound from './NotFound';

export default function ProjectPage() {
  const { slug } = useParams();
  const idx = projects.findIndex((p) => p.slug === slug);
  if (idx === -1) return <NotFound />;

  const project = projects[idx];
  const next = projects[(idx + 1) % projects.length];

  return (
    <>
      <article className="container page-top">
        <Link to="/" state={{ scrollTo: 'work' }} className="back mono" data-cursor="hover">
          ← BACK TO WORK
        </Link>

        <h1 className="pj-title">
          <Reveal immediate>{project.title}</Reveal>
        </h1>

        <div className="pj-meta">
          <div>
            <span className="mono muted">YEAR</span>
            <span>{project.year}</span>
          </div>
          <div>
            <span className="mono muted">ROLE</span>
            <span>{project.role}</span>
          </div>
          <div>
            <span className="mono muted">STACK</span>
            <span>{project.tech.join(', ')}</span>
          </div>
          <div>
            <span className="mono muted">LINKS</span>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <a href={project.url} target="_blank" rel="noopener noreferrer" className="signal mono" data-cursor="hover">
                LIVE SITE ↗
              </a>
              {project.repo && (
                <a href={project.repo} target="_blank" rel="noopener noreferrer" className="muted mono" data-cursor="hover">
                  CODE ↗
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Hero browser frame (auto-plays smooth live scroll tour video, with STILL toggle) */}
        <BrowserFrame project={project} full video />

        <div className="pj-body">
          <div>
            <span className="mono signal">[ OVERVIEW ]</span>
            <h2 style={{ marginTop: '0.8rem' }}>{project.summary}</h2>
            {project.outcome && (
              <div className="zig-outcome" style={{ marginTop: '1.2rem' }}>
                <b>IMPACT</b>
                <span>{project.outcome}</span>
              </div>
            )}
          </div>
          <p>{project.body ?? 'A custom web experience built for performance, responsiveness, and tactile motion.'}</p>
        </div>

        {/* Desktop + Mobile mockups */}
        <div className="pj-devices">
          <BrowserFrame project={project} />
          <div className="phone" aria-label={`Mobile preview of ${project.title}`}>
            <div className="phone-view">
              {project.imageMobile ? (
                <img src={project.imageMobile} alt={`Mobile screenshot of ${project.title}`} loading="lazy" />
              ) : (
                <ProjectArt project={project} />
              )}
            </div>
          </div>
        </div>

        <Link to={`/work/${next.slug}`} className="next-pj" data-cursor-label="NEXT">
          <span className="mono muted">[ NEXT_PROJECT ]</span>
          <h3>{next.title} →</h3>
        </Link>
      </article>
      <Footer />
    </>
  );
}

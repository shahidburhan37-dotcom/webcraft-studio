import { Link } from 'react-router-dom';
import { posts } from '../lib/blog';
import { Reveal, SectionHead } from '../components/ui';

export default function BlogPreview() {
  const latest = posts.slice(0, 3);

  return (
    <section id="blog" className="section">
      <div className="container">
        <SectionHead label="WRITING" index={7} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: 'clamp(2rem, 4vw, 3rem)' }}>
          <h2 className="sec-title" style={{ marginBottom: 0 }}>
            <Reveal>
              Notes &amp; <em>articles</em>
            </Reveal>
          </h2>
          <Link to="/blog" className="btn btn-ghost" data-cursor="hover">
            All posts ({posts.length}) →
          </Link>
        </div>

        <div>
          {latest.map((post, i) => (
            <Link to={`/blog/${post.slug}`} className="blog-row" key={post.slug} data-cursor-label="READ">
              <span className="mono signal">0{i + 1}</span>
              <div>
                <h3>{post.title}</h3>
                <p className="muted" style={{ fontSize: '0.92rem', marginTop: '0.2rem' }}>
                  {post.summary}
                </p>
              </div>
              <span className="mono muted meta">
                {post.minutes} MIN · {post.date.slice(0, 4)}
              </span>
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

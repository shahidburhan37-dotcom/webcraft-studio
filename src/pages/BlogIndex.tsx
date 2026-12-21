import { Link } from 'react-router-dom';
import { posts } from '../lib/blog';
import { Reveal, SectionHead } from '../components/ui';
import Footer from '../sections/Footer';

export default function BlogIndex() {
  return (
    <>
      <section className="container page-top" style={{ paddingBottom: 'clamp(4rem, 10vw, 8rem)' }}>
        <Link to="/" className="back mono" data-cursor="hover">
          ← HOME
        </Link>
        <SectionHead label="ALL_ARTICLES" index={posts.length} />
        <h1 className="sec-title">
          <Reveal immediate>
            Notes &amp; <em>writing</em>
          </Reveal>
        </h1>

        <div>
          {posts.map((post, i) => (
            <Link to={`/blog/${post.slug}`} className="blog-row" key={post.slug} data-cursor-label="READ">
              <span className="mono signal">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3>{post.title}</h3>
                <p className="muted" style={{ fontSize: '0.95rem', marginTop: '0.25rem' }}>
                  {post.summary}
                </p>
              </div>
              <span className="mono muted meta">
                {post.minutes} MIN · {post.date}
              </span>
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </Link>
          ))}
        </div>
      </section>
      <Footer />
    </>
  );
}

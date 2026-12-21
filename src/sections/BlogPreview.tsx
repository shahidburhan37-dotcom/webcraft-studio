import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { posts } from '../lib/blog';
import { Reveal } from '../components/ui';

/** Unique Section 8: Magazine Editorial Grid (Featured Lead Story + Side Stack) */
export default function BlogPreview() {
  const [featured, ...rest] = posts.slice(0, 3);

  return (
    <section id="blog" className="sec-journal">
      <div className="container">
        <div className="jrn-head">
          <div>
            <span className="mono signal">06 — STUDIO JOURNAL</span>
            <h2 className="sec-title" style={{ marginTop: '0.6rem', marginBottom: 0 }}>
              <Reveal>
                Insights &amp; <em>notes</em>
              </Reveal>
            </h2>
          </div>
          <Link to="/blog" className="btn btn-ghost" data-cursor="hover">
            All articles ({posts.length}) →
          </Link>
        </div>

        <div className="jrn-grid">
          {featured && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6 }}
            >
              <Link to={`/blog/${featured.slug}`} className="jrn-feat" data-cursor-label="READ">
                <div className="jrn-meta mono">
                  <span className="signal">FEATURED ARTICLE</span>
                  <span className="muted">
                    {featured.minutes} MIN · {featured.date}
                  </span>
                </div>
                <h3>{featured.title}</h3>
                <p className="muted">{featured.summary}</p>
                <span className="mono signal jrn-link">READ FULL STORY →</span>
              </Link>
            </motion.div>
          )}

          <div className="jrn-side">
            {rest.map((post, i) => (
              <motion.div
                key={post.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.6, delay: (i + 1) * 0.08 }}
              >
                <Link to={`/blog/${post.slug}`} className="jrn-card" data-cursor-label="READ">
                  <div className="jrn-meta mono">
                    <span className="signal">0{i + 2}</span>
                    <span className="muted">
                      {post.minutes} MIN · {post.date}
                    </span>
                  </div>
                  <h3>{post.title}</h3>
                  <p className="muted">{post.summary}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

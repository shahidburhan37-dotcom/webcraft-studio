import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { posts } from '../lib/blog';
import { useReducedMotion } from '../lib/hooks';
import { Reveal } from '../components/ui';
import Tilt3D from '../components/Tilt3D';

/** Section 8: Magazine Editorial Grid with 3D Pop-Out Cards & Curtain Wipe */
export default function BlogPreview() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [featured, ...rest] = posts.slice(0, 3);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'start 35%'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 24, mass: 0.35 });
  const wipeClip = useTransform(smooth, [0, 1], ['inset(100% 0% 0% 0% round 16px)', 'inset(0% 0% 0% 0% round 16px)']);
  const featY = useTransform(smooth, [0, 1], [40, 0]);

  return (
    <section id="blog" className="sec-journal" ref={sectionRef}>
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
              style={reduced ? undefined : { clipPath: wipeClip, y: featY, willChange: 'clip-path, transform' }}
            >
              <Tilt3D className="slab-3d jrn-feat" maxTilt={7}>
                <Link to={`/blog/${featured.slug}`} className="jrn-inner pop-z" data-cursor-label="READ">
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
              </Tilt3D>
            </motion.div>
          )}

          <div className="jrn-side">
            {rest.map((post, i) => (
              <motion.div
                key={post.slug}
                initial={reduced ? undefined : { opacity: 0, x: 55, rotate: i % 2 === 0 ? 2.5 : -2.5, scale: 0.92 }}
                whileInView={reduced ? undefined : { opacity: 1, x: 0, rotate: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ type: 'spring', stiffness: 160, damping: 20, delay: 0.12 + i * 0.14 }}
              >
                <Tilt3D className="slab-3d jrn-card" maxTilt={8}>
                  <Link to={`/blog/${post.slug}`} className="jrn-inner pop-z" data-cursor-label="READ">
                    <div className="jrn-meta mono">
                      <span className="signal">0{i + 2}</span>
                      <span className="muted">
                        {post.minutes} MIN · {post.date}
                      </span>
                    </div>
                    <h3>{post.title}</h3>
                    <p className="muted">{post.summary}</p>
                  </Link>
                </Tilt3D>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

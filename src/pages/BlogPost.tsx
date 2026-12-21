import { Link, useParams } from 'react-router-dom';
import { posts } from '../lib/blog';
import { Reveal } from '../components/ui';
import Footer from '../sections/Footer';
import NotFound from './NotFound';

export default function BlogPost() {
  const { slug } = useParams();
  const post = posts.find((p) => p.slug === slug);
  if (!post) return <NotFound />;

  return (
    <>
      <article className="container page-top" style={{ paddingBottom: 'clamp(4rem, 10vw, 8rem)' }}>
        <Link to="/blog" className="back mono" data-cursor="hover">
          ← ALL POSTS
        </Link>
        <div className="mono signal" style={{ marginBottom: '1rem' }}>
          {post.date} · {post.minutes} MIN READ
        </div>
        <h1 className="sec-title" style={{ maxWidth: '58rem' }}>
          <Reveal immediate>{post.title}</Reveal>
        </h1>
        <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
      </article>
      <Footer />
    </>
  );
}

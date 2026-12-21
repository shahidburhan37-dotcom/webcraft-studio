import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { scrollToTarget } from '../lib/lenis';
import Hero from '../sections/Hero';
import About from '../sections/About';
import Skills from '../sections/Skills';
import Work from '../sections/Work';
import WhatsAppCta from '../sections/WhatsAppCta';
import Experience from '../sections/Experience';
import Testimonials from '../sections/Testimonials';
import BlogPreview from '../sections/BlogPreview';
import Contact from '../sections/Contact';
import Footer from '../sections/Footer';

export default function Home({ ready }: { ready: boolean }) {
  const loc = useLocation();

  useEffect(() => {
    const target = (loc.state as { scrollTo?: string } | null)?.scrollTo;
    if (!target) return;
    const id = setTimeout(() => scrollToTarget(`#${target}`), 420);
    return () => clearTimeout(id);
  }, [loc.state]);

  return (
    <>
      <Hero ready={ready} />
      <About />
      <Skills />
      <Work />
      <WhatsAppCta />
      <Experience />
      <Testimonials />
      <BlogPreview />
      <Contact />
      <Footer />
    </>
  );
}

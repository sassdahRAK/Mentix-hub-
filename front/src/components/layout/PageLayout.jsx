import Navbar from './Navbar';
import Footer from './Footer';

export default function PageLayout({ children, maxWidth = '1200px' }) {
  return (
    <div className="page-wrapper">
      <Navbar />
      <main style={{ maxWidth, margin: '0 auto', width: '100%', padding: '40px 24px', flex: 1 }}>
        {children}
      </main>
      <Footer />
    </div>
  );
}

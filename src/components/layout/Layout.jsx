import Navbar from './Navbar';
import Footer from './Footer';
import ParticleField from '../interactive/ParticleField';

export default function Layout({ children }) {
    return (
        <div className="min-h-screen flex flex-col font-sans antialiased bg-background text-foreground relative transition-colors duration-300">
            {/* Living particle background */}
            <ParticleField />
            <Navbar />
            <main className="flex-grow relative z-10">
                {children}
            </main>
            <Footer />
        </div>
    );
}

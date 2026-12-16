import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Shield, Ticket, Users } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useLanguageStore } from '../store/useLanguageStore';
import LanguageSelector from '../components/common/LanguageSelector';

export default function Welcome() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const { t } = useLanguageStore();

  const handlePortalEntry = (mode: 'employee' | 'admin') => {
    if (isAuthenticated && mode === 'employee') {
      navigate('/dashboard');
    } else if (isAuthenticated && user?.role === 'Admin') {
      navigate('/admin');
    } else {
      navigate('/login', { state: { adminMode: mode === 'admin', adminRequired: isAuthenticated && mode === 'admin' } });
    }
  };

  const portals = [
    { mode: 'employee' as const, icon: Users, title: t.welcome.employeeTitle, description: t.welcome.employeeDesc },
    { mode: 'admin' as const, icon: Shield, title: t.welcome.adminTitle, description: t.welcome.adminDesc },
  ];

  const features = [
    { number: '01', title: t.welcome.overviewRequests, description: t.welcome.overviewRequestsDesc },
    { number: '02', title: t.welcome.overviewProgress, description: t.welcome.overviewProgressDesc },
    { number: '03', title: t.welcome.overviewTeam, description: t.welcome.overviewTeamDesc },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 h-20 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 text-foreground">
            <span className="w-9 h-9 bg-primary text-primary-foreground rounded-md flex items-center justify-center">
              <Ticket className="w-5 h-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight">SupportDesk</span>
          </Link>
          <div className="flex items-center gap-3 sm:gap-5">
            <LanguageSelector />
            {isAuthenticated ? (
              <button onClick={() => handlePortalEntry(user?.role === 'Admin' ? 'admin' : 'employee')} className="text-sm font-semibold text-primary hover:underline underline-offset-4">
                {t.welcome.goToPortal}
              </button>
            ) : (
              <Link to="/login" className="text-sm font-semibold text-foreground hover:text-primary">
                {t.common.login}
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="max-w-7xl mx-auto px-6 lg:px-10 py-16 md:py-24 lg:py-32 grid lg:grid-cols-2 gap-12 lg:gap-24 items-center">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-[0.16em] text-primary mb-6">{t.welcome.tagline}</p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.12] text-foreground">
              {t.welcome.title}
            </h1>
            <p className="mt-6 max-w-lg text-base sm:text-lg leading-8 text-muted-foreground">
              {t.welcome.subtitle}
            </p>
          </div>

          <div className="bg-card border border-border rounded-lg">
            <div className="px-6 sm:px-8 pt-7 pb-6 border-b border-border">
              <h2 className="text-lg font-semibold">{t.welcome.portalHeading}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t.welcome.portalDescription}</p>
            </div>
            <div className="px-6 sm:px-8">
              {portals.map(({ mode, icon: Icon, title, description }) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => handlePortalEntry(mode)}
                  className="group w-full flex items-start gap-4 py-6 text-left border-b border-border last:border-b-0 hover:text-primary transition-colors"
                >
                  <span className="shrink-0 w-10 h-10 rounded-md bg-muted text-primary flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold text-sm sm:text-base">{title}</span>
                    <span className="block mt-1 text-sm leading-6 text-muted-foreground">{description}</span>
                  </span>
                  <ArrowRight className="w-5 h-5 mt-2.5 text-muted-foreground group-hover:text-primary shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-card border-y border-border">
          <div className="max-w-7xl mx-auto px-6 lg:px-10 py-12 md:py-14">
            <h2 className="text-sm font-semibold text-foreground">{t.welcome.overview}</h2>
            <div className="grid md:grid-cols-3 gap-8 md:gap-12 mt-8">
              {features.map((feature) => (
                <div key={feature.number} className="border-t border-border pt-5">
                  <span className="text-xs font-semibold text-primary">{feature.number}</span>
                  <h3 className="mt-3 text-sm font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="max-w-7xl w-full mx-auto px-6 lg:px-10 py-6 text-xs text-muted-foreground">
        &copy; {new Date().getFullYear()} SupportDesk
      </footer>
    </div>
  );
}

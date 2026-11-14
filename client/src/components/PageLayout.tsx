import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { BiangMark } from './BiangMark';

interface PageLayoutProps {
  /** Shown next to the site title (the dish search on S2). */
  headerContent?: ReactNode;
  children: ReactNode;
}

/** Every screen except Home: compact header with the site title, content below. */
export function PageLayout({ headerContent, children }: PageLayoutProps) {
  return (
    <div className="page">
      <header className="page__header">
        <h1 className="site-title">
          <Link to="/">
            <BiangMark />
            Best Biang Bang
          </Link>
        </h1>
        {headerContent}
      </header>
      <main className="page__main">{children}</main>
    </div>
  );
}

/** "Not found" content with a way back to Home (UI.md §2, §4). */
export function NotFoundMessage() {
  return (
    <p className="message" role="alert">
      This page doesn’t exist. <Link to="/">Go to the home page</Link>
    </p>
  );
}

/** A whole "Not found" screen, for unknown URLs and missing resources. */
export function NotFoundPage() {
  return (
    <PageLayout>
      <NotFoundMessage />
    </PageLayout>
  );
}

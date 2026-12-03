import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { HomeFeed } from "@/components/HomeFeed";
import { HomeOverview } from "@/components/HomeOverview";
import { Intro } from "@/components/Intro";
import { JsonLd } from "@/components/JsonLd";
import { PortfolioLaunch } from "@/components/PortfolioLaunch";
import { RowList } from "@/components/RowList";
import { HeroWave } from "@/components/home/HeroWave";
import { getBadgeStickers, getComments, getExperience, getGallery, getSettings } from "@/lib/content";
import { person, profilePath, profileTitle, releasesPath, siteDescription, siteName } from "@/lib/site";
import { homeSchema } from "@/lib/structured-data";
import { HomeContactLink } from "./HomeContactLink";
import styles from "./home.module.css";

export const metadata: Metadata = {
  description: siteDescription,
  alternates: { canonical: "/" },
};

const footerPages = [
  { href: profilePath, label: profileTitle },
  { href: "/writing", label: "Writing" },
  { href: "/fun", label: "Fun" },
  { href: "/components", label: "Components" },
  { href: releasesPath, label: "Releases" },
];

/** / — home is the Gallery, the left-most tab. */
export default async function HomePage() {
  const [entries, settings, comments, experience] = await Promise.all([
    getGallery("home"),
    getSettings(),
    getComments(),
    getExperience(),
  ]);
  return (
    <>
      <JsonLd data={homeSchema(settings)} />
      <PortfolioLaunch name={person.name} role={settings.role || person.jobTitle} stickers={getBadgeStickers(settings.recognitions)}>
        <RowList rows={experience} />
      </PortfolioLaunch>
      <Header name={settings.name} role={settings.role} />
      <div className="mt-15 max-w-home-intro text-balance">
        <Intro
          paragraphs={settings.intro}
          socials={settings.socials}
          email={settings.email}
        />
      </div>
      <main id="portfolio-home" tabIndex={-1} className="mt-6 outline-none">
        <HomeOverview comments={comments} />
        <HomeFeed entries={entries} />
        <div className={styles.wave}>
          <HeroWave showPlaybackControl={false} />
        </div>
      </main>
      <footer className={styles.footer}>
        <HomeContactLink />
        <nav className={styles.footerNav} aria-label="Footer">
          <div>
            <h2 className={styles.footerHeading}>Explore</h2>
            <ul className={styles.footerLinks} role="list">
              {footerPages.map(({ href, label }) => (
                <li key={href}><Link href={href}>{label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className={styles.footerHeading}>Connect</h2>
            <ul className={styles.footerLinks} role="list">
              {settings.socials.map(({ url, label }) => (
                <li key={url}><a href={url}>{label}</a></li>
              ))}
              <li><a href={`mailto:${settings.email}`}>Email</a></li>
            </ul>
          </div>
        </nav>
        <p className={styles.copyright}>© {new Date().getUTCFullYear()} {siteName}</p>
      </footer>
    </>
  );
}

import type { Metadata } from "next";
import localFont from "next/font/local";
import Image from "next/image";
import { SiteLink as Link } from "@/components/site/SiteLink";
import { BadgeStickers } from "@/components/BadgeStickers";
import { ExperienceLogo } from "@/components/ExperienceLogo";
import { HeroWave } from "@/components/home/HeroWave";
import { HomeWalkthrough } from "@/components/home/HomeWalkthrough";
import { PreviewGallery } from "@/components/home/PreviewGallery";
import { Intro } from "@/components/Intro";
import { SiteSquircle } from "@/components/SiteSquircle";
import { getBadgeStickers, getExperience, getGallery, getSettings, getWriting } from "@/lib/content";
import { letsWorkPath, profilePath, siteDescription } from "@/lib/site";
import styles from "./home.module.css";

export const metadata: Metadata = {
  title: "Homepage v2 preview",
  description: siteDescription,
  alternates: { canonical: "/" },
};

const geistSerif = localFont({
  src: "./fonts/GeistSerif-Regular.woff2",
  weight: "400",
  display: "swap",
  adjustFontFallback: "Times New Roman",
  variable: "--font-v2-hero",
});

const clients = [
  { name: "Two Sigma", file: "two-sigma", width: 2880, height: 768, className: styles.twoSigma },
  { name: "McKinsey & Company", file: "mckinsey", width: 1280, height: 396, className: styles.mckinsey },
  { name: "HSBC", file: "hsbc", width: 1280, height: 345, className: styles.hsbc },
  { name: "Pfizer", file: "pfizer", width: 640, height: 261, className: styles.pfizer },
];

export default async function HomePreviewPage() {
  const [entries, settings, experience, posts] = await Promise.all([
    getGallery(),
    getSettings(),
    getExperience(),
    getWriting(),
  ]);

  const groups = [...Map.groupBy(experience, (row) => row.group)].sort(
    ([a], [b]) => (Number(b) || 0) - (Number(a) || 0),
  );
  const stickers = getBadgeStickers(settings.recognitions);

  return (
    <div className="pb-32">
      <div className={styles.home}>
        <main id="portfolio-home" tabIndex={-1} className={styles.main}>
          <div className={styles.masthead}>
            <section className={`${styles.hero} ${geistSerif.variable}`} aria-labelledby="home-title">
              <p className={styles.title} id="home-title">
                <span>Unique</span>{" "}
                <span>in</span>{" "}
                <span>harmony</span>
              </p>
              <div className={styles.heroAside}>
                <p>Designing and building digital products and brand identities.</p>
                <HomeWalkthrough />
              </div>
              <HeroWave />
            </section>

            <section className={styles.clients} aria-labelledby="clients-title">
              <h2 id="clients-title">Clients from</h2>
              <Link className={styles.sectionAction} href={`${profilePath}#comments`}>Read testimonials</Link>
              <ul className={styles.clientList} role="list">
                {clients.map(({ name, file, width, height, className }) => (
                  <SiteSquircle asChild key={file} cornerRadius={4}>
                    <li className={styles.clientTile}>
                      <Image
                        src={`/images/clients/${file}.png`}
                        alt={name}
                        width={width}
                        height={height}
                        className={className}
                        loading="eager"
                        unoptimized
                      />
                    </li>
                  </SiteSquircle>
                ))}
              </ul>
            </section>
          </div>

          <section className={styles.editorial} aria-labelledby="experience-title">
            <div className={styles.sectionLabel}>
              <h2 id="experience-title">Experience</h2>
              <Link className={styles.sectionAction} href={profilePath}>About Matt</Link>
            </div>
            <dl className={styles.editorialList}>
              {groups.map(([group, rows]) => (
                <div className={`${styles.experienceGroup} divider-sweep`} key={group}>
                  <dt>{group || "Work"}</dt>
                  <dd>
                    <ul>
                      {rows.map(({ title, href, slug }) => {
                        const external = href?.startsWith("http");
                        const label = (
                          <>
                            <ExperienceLogo slug={slug} title={title} />
                            <span>{title}</span>
                          </>
                        );
                        return (
                          <li key={slug} className="divider-sweep">
                            {external ? (
                              <a href={href} target="_blank" rel="noopener noreferrer" data-cursor="View website">{label}</a>
                            ) : href ? (
                              <Link href={href} data-cursor="View project">{label}</Link>
                            ) : (
                              <span>{label}</span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
            <BadgeStickers stickers={stickers} className={styles.stickerStack} />
          </section>

          {posts.length > 0 && (
            <section className={styles.editorial} aria-labelledby="writing-title">
              <div className={styles.sectionLabel}>
                <h2 id="writing-title">Writing</h2>
                <Link className={styles.sectionAction} href="/writing">All writing</Link>
              </div>
              <ul className={styles.editorialList}>
                {posts.slice(0, 4).map(({ slug, title, lang }) => (
                  <li className={`${styles.writingItem} divider-sweep`} key={slug}>
                    <Link href={`/writing/${slug}`} data-cursor="Read article">
                      <span lang={lang === "zh" ? "zh-Hant" : undefined}>{title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className={styles.projects} id="work" aria-labelledby="work-title">
            <h2 id="work-title">Selected work</h2>
            <PreviewGallery entries={entries} />
          </section>
        </main>

        <footer className={styles.footer}>
          <h2>About Matt</h2>
          <Intro paragraphs={settings.intro} socials={settings.socials} email={settings.email} />
          <Link href={letsWorkPath}>Let’s work</Link>
        </footer>
      </div>
    </div>
  );
}

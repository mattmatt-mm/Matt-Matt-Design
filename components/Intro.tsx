import { ShimmerLink } from "@/components/ShimmerLink";
import { SiteLink } from "@/components/site/SiteLink";

type Social = { label: string; url: string };

const projectLinks = new Map([
  ["HKUST", "/work/hkust-ais"],
  ["Project Melo", "/work/project-melo"],
  ["Kedonia", "/work/kedonia"],
]);
const projectNames = new RegExp(`\\b(${[...projectLinks.keys()].join("|")})\\b`);

export function Intro({
  paragraphs,
  socials,
  email,
}: {
  paragraphs: string[];
  socials: Social[];
  email: string;
}) {
  return (
    <div className="flex flex-col gap-4">
      {paragraphs.map((text) => (
        <p key={text}>
          {text.split(projectNames).map((part, index) => {
            const href = projectLinks.get(part);
            return href ? <SiteLink key={index} href={href}>{part}</SiteLink> : part;
          })}
        </p>
      ))}
      <p>
        You can find me on{" "}
        {socials.map((social, i) => (
          <span key={social.url}>
            <ShimmerLink href={social.url}>{social.label}</ShimmerLink>
            {i < socials.length - 1 ? ", " : ""}
          </span>
        ))}
        , or reach me via{" "}
        <ShimmerLink href={`mailto:${email}`}>email</ShimmerLink>.
      </p>
    </div>
  );
}

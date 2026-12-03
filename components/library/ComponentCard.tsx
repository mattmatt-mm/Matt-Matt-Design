import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { SiteSquircle } from "@/components/SiteSquircle";
import { SiteLink } from "@/components/site/SiteLink";
import { componentsPath, getLibraryModule } from "@/lib/component-library";

export function ComponentCard({ slug }: { slug: string }) {
  const component = getLibraryModule(slug);
  if (!component) return null;

  return (
    <SiteLink href={`${componentsPath}/${component.slug}`} className="group press-shrink block no-underline">
      <SiteSquircle className="flex items-center gap-4 bg-surface-active p-4">
        <span className="min-w-0 flex-1">
          <span className="block text-section font-bold transition-opacity group-hover:opacity-60">
            {component.title}
          </span>
          <span className="mt-1 block text-muted-readable">{component.description}</span>
        </span>
        <ArrowRight size={20} aria-hidden="true" className="shrink-0" />
      </SiteSquircle>
    </SiteLink>
  );
}

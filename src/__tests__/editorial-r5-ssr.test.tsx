import { readFileSync } from "node:fs";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { EditorialPillarLink } from "@/components/editorial/EditorialPillarLink";

vi.mock("@/lib/router-compat", () => ({
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
}));

const qualifiedSlugs = [
  "windows-11-vale-a-pena-atualizar",
  "como-configurar-cron-jobs-linux",
  "como-configurar-rede-linux-netplan",
  "como-usar-systemd-linux",
  "como-monitorar-servidor-linux",
  "como-instalar-postgresql-linux",
  "como-usar-docker-linux-guia-completo"
];

describe("R5 editorial wiring — preserve the existing fail-closed gate", () => {
  it.each(qualifiedSlugs)("%s renders the declared pillar in SSR", slug => {
    const html = renderToStaticMarkup(<EditorialPillarLink slug={slug} />);
    expect(html).toContain('href="/guia-tecnico-informatica"');
  });

  it("unapproved and unknown slugs cannot render a promotion link", () => {
    expect(renderToStaticMarkup(<EditorialPillarLink slug="synthetic-unapproved" />)).toBe("");
  });

  it("the seven approvals belong to a wave recognized by the existing governance parser", () => {
    const src = readFileSync("src/lib/blogEditorialRegistry.ts", "utf8");
    const blocks = [...src.matchAll(/WAVE_[0-9A-Z]+:\s*EditorialApproval\[\]\s*=\s*\[([\s\S]*?)\n\];/g)];
    for (const slug of qualifiedSlugs) {
      expect(blocks.filter(([, block]) => block.includes(`slug: "${slug}"`))).toHaveLength(1);
    }
  });
});

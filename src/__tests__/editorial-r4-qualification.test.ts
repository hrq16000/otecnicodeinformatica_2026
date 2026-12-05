import { describe, expect, it } from "vitest";
import { atlasPonteDoArtigo } from "@/lib/atlasPontesArtigos";
import { aprofundamentoDoTema } from "@/lib/atlasAprofundamento";
import { getEditorialApproval, isEditorialApproved } from "@/lib/blogEditorialRegistry";
import { EDITORIAL_COVERS } from "@/lib/blogEditorialCovers";
import { getArticleSources } from "@/lib/blogEditorialSources";
import { EDITORIAL_HUB_SUMMARIES } from "@/lib/editorialHubSummaries";
import { findEditorialEntry } from "@/lib/editorialWavesRegistry";

const recuperados = [
  "como-trocar-tela-notebook-passo-a-passo",
  "fila-de-impressao-travada-spooler-windows",
  "fone-de-ouvido-nao-e-reconhecido-no-pc",
  "servico-de-audio-do-windows-nao-esta-em-execucao",
  "permissoes-de-camera-no-windows",
  "limpar-cache-do-windows-update-softwaredistribution",
  "ordem-de-boot-na-bios-como-configurar",
  "windows-reparo-automatico-em-loop"
];
const onda = [
  "windows-11-vale-a-pena-atualizar",
  "como-configurar-cron-jobs-linux",
  "como-configurar-rede-linux-netplan",
  "como-usar-systemd-linux",
  "como-monitorar-servidor-linux",
  "como-instalar-postgresql-linux",
  "como-usar-docker-linux-guia-completo"
];

describe("R4 F4: recuperação editorial verificável", () => {
  it.each([...recuperados, ...onda])("%s tem ponte bidirecional no Atlas", (slug) => {
    const ponte = atlasPonteDoArtigo(slug);
    expect(ponte).not.toBeNull();
    expect(aprofundamentoDoTema(ponte!.temaId)?.proximosPassos.some(
      (p) => p.to === `/blog/${slug}`,
    )).toBe(true);
    expect(isEditorialApproved(slug)).toBe(true);
  });

  it.each(onda)("%s tem aprovação, fonte, capa licenciada, owner e resumo SSR", (slug) => {
    const approval = getEditorialApproval(slug);
    expect(approval?.status).toBe("approved");
    expect(approval?.imageOrigin).toBe("licensed");
    expect(approval?.imageAttribution).toMatch(/https:\/\/commons\.wikimedia\.org\//);
    expect(EDITORIAL_COVERS[slug]?.src).toMatch(/^\/blog\/.+\.jpg$/);
    expect(getArticleSources(slug).length).toBeGreaterThan(0);
    expect(findEditorialEntry(`/blog/${slug}`)?.ownerId).toBeTruthy();
    expect(EDITORIAL_HUB_SUMMARIES[slug]?.excerpt).toBeTruthy();
  });
});

import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { guideIsComplete } from "@/lib/editorialGuide";
import type { Database } from "@/integrations/supabase/types";
import {
  createPublicSupabaseFetch,
  resolvePublicSupabaseConfig,
} from "@/integrations/supabase/publicConfig";

export type PaginaEditorial = {
  id: string;
  slug: string;
  tipo: "sintoma" | "solucao" | "cidade";
  titulo: string;
  meta_description: string;
  palavras_chave: string[];
  resumo: string;
  conteudo: string;
  publicado: boolean;
  indexavel: boolean;
  updated_at: string;
};

const CAMPOS =
  "id, slug, tipo, titulo, meta_description, palavras_chave, resumo, conteudo, publicado, indexavel, updated_at";

/** Não emitir meta/schema indexável a partir de payload inconsistente. */
function paginaPublicadaValida(row: unknown, slug?: string): row is PaginaEditorial {
  if (!row || typeof row !== "object") return false;
  const p = row as Record<string, unknown>;
  return typeof p.id === "string" && p.id.length > 0 &&
    typeof p.slug === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug) &&
    p.slug.length <= 180 && (slug == null || p.slug === slug) &&
    typeof p.tipo === "string" && ["sintoma", "solucao", "cidade"].includes(p.tipo) &&
    typeof p.resumo === "string" && typeof p.updated_at === "string" &&
    p.publicado === true && typeof p.indexavel === "boolean" &&
    Array.isArray(p.palavras_chave) && p.palavras_chave.every((k) => typeof k === "string") &&
    guideIsComplete({ titulo: p.titulo, meta_description: p.meta_description, conteudo: p.conteudo });
}

/** Cliente publicável somente-leitura (RLS anon: apenas páginas publicadas). */
function clientePublico() {
  // The server-side read boundary is public-only and project-bound, just
  // like the lazy browser facade. Do not initialize a client for invalid env.
  let config: ReturnType<typeof resolvePublicSupabaseConfig>;
  try {
    config = resolvePublicSupabaseConfig(
      process.env["SUPABASE_URL"],
      process.env["SUPABASE_PUBLISHABLE_KEY"],
    );
  } catch {
    throw new Error("Conteúdo editorial indisponível");
  }
  if (!config) throw new Error("Conteúdo editorial indisponível");
  const { url, key } = config;
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: createPublicSupabaseFetch(config) },
  });
}

export const obterPaginaEditorial = createServerFn({ method: "GET" })
  .validator((data: { slug: string }) => ({ slug: String(data.slug ?? "") }))
  .handler(async ({ data }): Promise<PaginaEditorial | null> => {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug) || data.slug.length > 180)
      return null;
    const { data: linha, error } = await clientePublico()
      .from("paginas_editoriais")
      .select(CAMPOS)
      .eq("slug", data.slug)
      .eq("publicado", true)
      .maybeSingle();
    if (error) throw new Error("Conteúdo editorial indisponível");
    if (linha == null) return null;
    if (!paginaPublicadaValida(linha, data.slug)) throw new Error("Conteúdo editorial indisponível");
    return linha;
  });

export const listarPaginasEditoriais = createServerFn({
  method: "GET",
}).handler(async (): Promise<PaginaEditorial[]> => {
  const { data, error } = await clientePublico()
    .from("paginas_editoriais")
    .select(CAMPOS)
    .eq("publicado", true)
    .order("updated_at", { ascending: false });
  if (error) throw new Error("Conteúdo editorial indisponível");
  if (data == null || !Array.isArray(data) || !data.every((row) => paginaPublicadaValida(row)))
    throw new Error("Conteúdo editorial indisponível");
  return data;
});

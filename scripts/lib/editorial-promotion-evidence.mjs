/** Helpers do gate de promoção existente; não decidem indexabilidade. */
function blocks(section) {
  const starts = [...section.matchAll(/^ {2}"([^"]+)":\s*\{/gm)];
  return new Map(
    starts.map((match, index) => [
      match[1],
      section.slice(match.index, starts[index + 1]?.index ?? section.length),
    ]),
  );
}

export function readEditorialEvidence(sourceCode) {
  const sourceStart = sourceCode.indexOf("export const EDITORIAL_SOURCES:");
  const manifestStart = sourceCode.indexOf(
    "export const ARTICLE_SOURCE_MANIFEST:",
  );
  if (sourceStart < 0 || manifestStart <= sourceStart) {
    return { sources: new Map(), manifests: new Map() };
  }
  return {
    sources: blocks(sourceCode.slice(sourceStart, manifestStart)),
    manifests: blocks(sourceCode.slice(manifestStart)),
  };
}

export function articleEvidenceIssues(evidence, slug) {
  const manifest = evidence.manifests.get(slug) ?? "";
  const errors = [];
  if (
    !/technicalReview:\s*"reviewed"/.test(manifest) ||
    !/factChecked:\s*true/.test(manifest)
  ) {
    errors.push("revisão técnica não concluída");
  }
  if (!/factCheckedAt:\s*"\d{4}-\d{2}-\d{2}"/.test(manifest)) {
    errors.push("data de checagem ausente");
  }
  const refs = [
    ...(manifest.match(/sources:\s*\[([\s\S]*?)\]/)?.[1] ?? "").matchAll(
      /"([^"]+)"/g,
    ),
  ].map((match) => match[1]);
  if (
    !refs.length &&
    !(/stableKnowledge:\s*true/.test(manifest) && /notes:\s*"/.test(manifest))
  ) {
    errors.push(
      "sem fontes ou justificativa explícita de conhecimento estável",
    );
  }
  for (const ref of refs) {
    const source = evidence.sources.get(ref) ?? "";
    if (!source) errors.push(`fonte inexistente: ${ref}`);
    else if (
      !/url:\s*"https:\/\/[^"]+"/.test(source) ||
      !/supports:\s*\[\s*"[^"]+/.test(source)
    ) {
      errors.push(`fonte sem URL HTTPS e afirmação sustentada: ${ref}`);
    }
  }
  return errors;
}

/** GitHub não é um domínio de fonte permitido genericamente. A exceção é
 * específica do arquivo de documentação oficial consultado e do blob registrado. */
export function repositorySourceIssues(evidence, registry) {
  const errors = [];
  const registrations = new Map();
  for (const item of registry) {
    if (
      !item.id ||
      !/^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/blob\/[^?#]+$/.test(
        item.url,
      ) ||
      !/^[0-9a-f]{40}$/.test(item.blobSha) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(item.consultedAt) ||
      registrations.has(item.id)
    ) {
      errors.push(`registro de origem inválido ou repetido: ${item.id}`);
    }
    registrations.set(item.id, item);
  }
  for (const [id, source] of evidence.sources) {
    const url = source.match(/url:\s*"([^"]+)"/)?.[1] ?? "";
    if (!url.startsWith("https://github.com/")) continue;
    const registered = registrations.get(id);
    if (
      !registered ||
      registered.url !== url ||
      source.match(/accessedAt:\s*"([^"]+)"/)?.[1] !== registered.consultedAt
    ) {
      errors.push(`fonte GitHub sem consulta documental exata: ${id}`);
    }
    registrations.delete(id);
  }
  for (const id of registrations.keys())
    errors.push(`registro de consulta sem fonte correspondente: ${id}`);
  return errors;
}

/** Uma colisão envolvendo slug novo nunca é dívida só porque o outro é legado. */
export const isInheritedPromotionDebt = (slugs, baseline) =>
  slugs.length > 0 && slugs.every((slug) => baseline.has(slug));

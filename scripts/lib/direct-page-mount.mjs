import ts from "typescript";

// A literal slug is only a distinct mount when the implementation demonstrably
// indexes content by that prop. Arbitrary props, spread attributes, dynamic
// expressions and ambiguous mounts keep the original module identity.
export function directPageMountIdentity({
  source,
  moduleSource,
  modulePath,
  route,
}) {
  const fallback = { identity: modulePath };
  if (!/const\s+\w+\s*=\s*[A-Z][A-Z0-9_]*\[slug\]\s*;/.test(moduleSource))
    return fallback;
  const tree = ts.createSourceFile(
    "route.tsx",
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const declaration = tree.statements.find(
    (node) =>
      ts.isImportDeclaration(node) &&
      ts.isStringLiteral(node.moduleSpecifier) &&
      node.moduleSpecifier.text === modulePath &&
      node.importClause?.name,
  );
  const symbol = declaration?.importClause?.name?.text;
  if (!symbol) return fallback;
  const elements = [];
  function visit(node) {
    if (
      (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) &&
      ts.isIdentifier(node.tagName) &&
      node.tagName.text === symbol
    )
      elements.push(node);
    ts.forEachChild(node, visit);
  }
  visit(tree);
  if (elements.length !== 1) return fallback;
  const attrs = elements[0].attributes.properties;
  if (
    attrs.length !== 1 ||
    !ts.isJsxAttribute(attrs[0]) ||
    attrs[0].name.getText(tree) !== "slug" ||
    !attrs[0].initializer ||
    !ts.isStringLiteral(attrs[0].initializer)
  )
    return fallback;
  const slug = attrs[0].initializer.text;
  if (!/^[a-z0-9-]+$/.test(slug)) return fallback;
  if (route.split("/").at(-1) !== slug) return { ...fallback, mismatch: slug };
  return { identity: `${modulePath} slug=${slug}` };
}

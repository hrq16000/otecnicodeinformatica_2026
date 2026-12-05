import ts from "typescript";

// Exclude only regex literals immediately called as a predicate. They inspect
// input, not rendered contact copy. Preserve every other character and line.
export function maskRegexPredicates(source, file) {
  const tree = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const spans = [];
  function visit(node) {
    if (
      node.kind === ts.SyntaxKind.RegularExpressionLiteral &&
      ts.isPropertyAccessExpression(node.parent) &&
      node.parent.expression === node &&
      node.parent.name.text === "test" &&
      ts.isCallExpression(node.parent.parent) &&
      node.parent.parent.expression === node.parent
    ) {
      spans.push([node.getStart(tree), node.end]);
    }
    ts.forEachChild(node, visit);
  }
  visit(tree);
  let result = source;
  for (const [start, end] of spans.reverse()) {
    result =
      result.slice(0, start) +
      result.slice(start, end).replace(/[^\r\n]/g, " ") +
      result.slice(end);
  }
  return result;
}

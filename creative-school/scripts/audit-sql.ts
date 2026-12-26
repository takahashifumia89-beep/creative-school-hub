import { readFileSync, readdirSync } from "node:fs";
import ts from "typescript";

// D1 accepts SQL syntax separately from bound values. Detect accidental interpolation
// before deployment. The migration exceptions below use repository-owned statements only.
const migrationArguments = new Set(["sql", "`PRAGMA table_info(${alter[1]})`"]);
const root = new URL("../worker/", import.meta.url);
let checked = 0;
const failures: string[] = [];
for (const file of readdirSync(root).filter((file) => file.endsWith(".ts"))) {
  const source = ts.createSourceFile(
    file,
    readFileSync(new URL(file, root), "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  const constants = new Map<string, ts.Expression>();
  function collect(node: ts.Node) {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.initializer &&
      ts.isVariableDeclarationList(node.parent) &&
      node.parent.flags & ts.NodeFlags.Const
    ) {
      constants.set(node.name.text, node.initializer);
    }
    ts.forEachChild(node, collect);
  }
  collect(source);
  function staticSql(node: ts.Expression, seen = new Set<string>()): boolean {
    if (ts.isStringLiteralLike(node)) return true;
    if (ts.isConditionalExpression(node))
      return (
        staticSql(node.whenTrue, new Set(seen)) &&
        staticSql(node.whenFalse, new Set(seen))
      );
    if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.PlusToken
    )
      return (
        staticSql(node.left, new Set(seen)) &&
        staticSql(node.right, new Set(seen))
      );
    if (ts.isIdentifier(node) && !seen.has(node.text)) {
      seen.add(node.text);
      const value = constants.get(node.text);
      return !!value && staticSql(value, seen);
    }
    return false;
  }
  function visit(node: ts.Node) {
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      ["prepare", "exec"].includes(node.expression.name.text)
    ) {
      checked++;
      const sql = node.arguments[0];
      if (
        !sql ||
        !(
          staticSql(sql) ||
          (file === "schema.ts" && migrationArguments.has(sql.getText(source)))
        )
      ) {
        const { line } = source.getLineAndCharacterOfPosition(
          node.getStart(source),
        );
        failures.push(
          `${file}:${line + 1}: use static SQL and bind user values`,
        );
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}
if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`SQL audit checked ${checked} statements.`);
}

export default {
  meta: {
    type: "layout",
    docs: {
      description: "Use next-line braces for declarations and same-line braces for function expressions"
    },
    fixable: "whitespace",
    schema: [],
    messages: {
      declaration: "Put the opening brace of a function declaration on the next line.",
      expression: "Keep the opening brace of a function expression on the same line."
    }
  },

  create(context) {
    const sourceCode = context.sourceCode;
    const newline = sourceCode.text.match(/\r\n|\n|\r/);
    const lineEnding = newline ? newline[0] : "\n";

    function check(node, style) {
      if (node.body.type !== "BlockStatement") {
        return;
      }

      const previousToken = sourceCode.getTokenBefore(node.body);
      if (!previousToken) {
        return;
      }

      const range = [previousToken.range[1], node.body.range[0]];
      const actual = sourceCode.text.slice(range[0], range[1]);
      const indent = sourceCode.lines[node.loc.start.line - 1].match(/^[\t ]*/)[0];
      const expected = style === "declaration"
        ? lineEnding + indent
        : " ";

      if (actual === expected) {
        return;
      }

      const report = {
        node: node.body,
        messageId: style,
      };

      if (/^[\t \r\n]*$/.test(actual)) {
        report.fix = fixer => {
          const fixes = [fixer.replaceTextRange(range, expected)];

          if (style === "declaration" && node.body.body.length === 0) {
            const innerRange = [node.body.range[0] + 1, node.body.range[1] - 1];
            const innerText = sourceCode.text.slice(innerRange[0], innerRange[1]);

            if (/^[\t \r\n]*$/.test(innerText)) {
              fixes.push(fixer.replaceTextRange(innerRange, lineEnding + indent));
            }
          }

          return fixes;
        };
      }

      context.report(report);
    }

    return {
      FunctionDeclaration(node) {
        check(node, "declaration");
      },
      FunctionExpression(node) {
        check(node, "expression");
      },
      ArrowFunctionExpression(node) {
        check(node, "expression");
      }
    };
  }
};

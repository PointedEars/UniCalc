export default {
  meta: {
    type: "layout",
    docs: {
      description: "Use one-line braces for short single-statement declarations and next-line braces otherwise"
    },
    fixable: "whitespace",
    schema: [],
    messages: {
      declaration: "Put the opening brace of a function declaration on the next line.",
      declarationBodyStart: "Start a function declaration body on the line after its opening brace.",
      declarationBodyEnd: "Put the closing brace of a function declaration on its own line.",
      declarationInline: "Keep a short single-statement function declaration on one line.",
      declarationBodyInline: "Keep a short single-statement function body on one line.",
      expression: "Keep the opening brace of a function expression on the same line."
    }
  },

  create(context) {
    const maxLineLength = 72;
    const sourceCode = context.sourceCode;
    const newline = sourceCode.text.match(/\r\n|\n|\r/);
    const lineEnding = newline ? newline[0] : "\n";

    function reportWhitespace(node, range, expected, messageId) {
      const actual = sourceCode.text.slice(range[0], range[1]);
      if (actual === expected) {
        return;
      }

      const report = {
        node,
        messageId
      };

      if (/^[\t \r\n]*$/.test(actual)) {
        report.fix = fixer => fixer.replaceTextRange(range, expected);
      }

      context.report(report);
    }

    function canBeSingleLine(node) {
      if (node.body.body.length !== 1) {
        return false;
      }

      const block = node.body;
      const openingBrace = sourceCode.getFirstToken(block);
      const statement = node.body.body[0];
      const header = sourceCode.text.slice(node.range[0], openingBrace.range[0]).trim();
      const statementText = sourceCode.getText(statement).trim();
      const hasComments = sourceCode.getAllComments().some(comment =>
        comment.range[0] >= node.range[0] && comment.range[1] <= node.range[1]);

      if (hasComments || /[\r\n]/.test(header) || /[\r\n]/.test(statementText)) {
        return false;
      }

      const linePrefix = sourceCode.lines[node.loc.start.line - 1].slice(0, node.loc.start.column);
      const lineSuffix = sourceCode.lines[node.loc.end.line - 1].slice(node.loc.end.column);
      const candidate = `${header} { ${statementText} }`;

      return (linePrefix + candidate + lineSuffix).length <= maxLineLength;
    }

    function checkDeclarationBody(node, singleLine) {
      const block = node.body;
      const openingBrace = sourceCode.getFirstToken(block);
      const closingBrace = sourceCode.getLastToken(block);
      const firstContent = sourceCode.getTokenAfter(openingBrace, { includeComments: true });
      const indent = sourceCode.lines[node.loc.start.line - 1].match(/^[\t ]*/)[0];

      if (singleLine) {
        const lastContent = sourceCode.getTokenBefore(closingBrace, { includeComments: true });
        reportWhitespace(
          block,
          [openingBrace.range[1], firstContent.range[0]],
          " ",
          "declarationBodyInline"
        );
        reportWhitespace(
          block,
          [lastContent.range[1], closingBrace.range[0]],
          " ",
          "declarationBodyInline"
        );
        return;
      }

      if (firstContent === closingBrace) {
        reportWhitespace(
          block,
          [openingBrace.range[1], closingBrace.range[0]],
          lineEnding + indent,
          "declarationBodyStart"
        );
        return;
      }

      const lastContent = sourceCode.getTokenBefore(closingBrace, { includeComments: true });
      const innerIndent = indent + "  ";

      reportWhitespace(
        block,
        [openingBrace.range[1], firstContent.range[0]],
        lineEnding + innerIndent,
        "declarationBodyStart"
      );
      reportWhitespace(
        block,
        [lastContent.range[1], closingBrace.range[0]],
        lineEnding + indent,
        "declarationBodyEnd"
      );
    }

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
        report.fix = fixer => fixer.replaceTextRange(range, expected);
      }

      context.report(report);
    }

    return {
      FunctionDeclaration(node) {
        const singleLine = canBeSingleLine(node);
        check(node, singleLine ? "declarationInline" : "declaration");
        checkDeclarationBody(node, singleLine);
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

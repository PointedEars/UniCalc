import js from "@eslint/js";
import globals from "globals";
import stylistic from "@stylistic/eslint-plugin";
import functionBraceStyle from "./eslint-rules/function-brace-style.mjs";

export default [
  {
    ...js.configs.recommended,
    files: [
      "**/*.{js,mjs,cjs}"
    ],
    languageOptions: {
      globals: globals.browser
    }
  },
  {
    files: ["**/*.js"],
    languageOptions: {
      sourceType: "script",
      globals: {
        jsx: "readonly"
      }
    },
    plugins: {
      "@stylistic": stylistic,
      local: {
        meta: {
          name: "unicalc-local"
        },
        rules: {
          "function-brace-style": functionBraceStyle
        }
      }
    },
    rules: {
      "@stylistic/space-before-function-paren": [
        "error",
        {
          anonymous: "always",
          named: "always",
          asyncArrow: "ignore",
          catch: "ignore"
        }
      ],
      "local/function-brace-style": "error"
    }
  },
];

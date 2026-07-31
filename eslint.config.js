import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import jsxA11y from "eslint-plugin-jsx-a11y";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      // Git worktrees live under .claude/ and are separate checkouts with their
      // own eslint.config.js. Linting into them reports another branch's code
      // (and its build output) against this branch's rules.
      ".claude/**",
      // Anchored patterns only match at the config root, so nested build output
      // needs the ** prefix.
      "**/dist",
      "**/dist-e2e",
      "bootstrap",
      "node_modules",
      "worker-configuration.d.ts",
      "**/playwright-report",
      "**/test-results",
      "**/coverage",
    ],
  },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2022,
      globals: { ...globals.browser, __E2E__: "readonly" },
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
      "jsx-a11y": jsxA11y,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.flatConfigs.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
    },
  },

  // TODO(first exhibit): restore the exhibit-isolation rule here, enforcing
  // CLAUDE.md's "Project exhibits must not directly depend on each other".
  // It was removed from the bootstrap because src/experience/ does not exist
  // yet and a rule matching no files is dead config. See docs/adr/0001.

  // PERFORMANCE RULE: drei pulls large transitive subtrees. Only the three
  // allowlisted imports are permitted until a budget measurement says otherwise.
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@react-three/drei",
              importNames: ["Html", "Text", "OrbitControls", "useKeyboardControls"],
              message:
                "Not allowed: Html/Text break the semantic-HTML rule, OrbitControls/useKeyboardControls bypass the CameraRig and InputManager contracts.",
            },
          ],
        },
      ],
    },
  },

  // Node-side config and tooling files.
  {
    files: ["*.config.{ts,js,mts}", "scripts/**/*.ts", "e2e/**/*.ts"],
    languageOptions: { globals: globals.node },
  },
);

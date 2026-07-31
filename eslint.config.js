import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import jsxA11y from "eslint-plugin-jsx-a11y";
import tseslint from "typescript-eslint";

/**
 * PERFORMANCE RULE: drei pulls large transitive subtrees. These four imports
 * are blocked outright; the rest of drei stays permitted until a budget
 * measurement says otherwise. This is a blocklist, not an allowlist.
 *
 * Shared as a constant because ESLint flat config replaces a rule's options
 * wholesale when a later block re-declares it. Every `no-restricted-imports`
 * block below must therefore re-state this, or the drei restriction silently
 * disappears for the files that block matches.
 */
const DREI_RESTRICTED_PATHS = [
  {
    name: "@react-three/drei",
    importNames: ["Html", "Text", "OrbitControls", "useKeyboardControls"],
    message:
      "Not allowed: Html/Text break the semantic-HTML rule, OrbitControls/useKeyboardControls bypass the CameraRig and InputManager contracts.",
  },
];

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
      // A leading underscore is the conventional marker for a binding kept for
      // signature or destructuring reasons but deliberately unused.
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
    },
  },

  // R3F MUTATION MODEL. react-hooks/immutability forbids mutating props and
  // hook arguments, which is correct for ordinary React. React Three Fiber is
  // the opposite: per-frame work mutates Three.js objects and materials in
  // place inside useFrame, and this project's architecture *requires* it —
  // per-frame values must never reach React state or the store. Satisfying the
  // rule here would mean routing positions and uniforms through React, which is
  // the precise failure mode the architecture exists to prevent.
  //
  // Scoped to src/experience/** only. The rule stays fully active for
  // src/app/**, src/ui/**, src/state/** and everything else.
  {
    files: ["src/experience/**/*.{ts,tsx}"],
    rules: {
      "react-hooks/immutability": "off",
    },
  },

  // Baseline drei restriction for all source. More specific blocks below
  // re-state DREI_RESTRICTED_PATHS so it survives their rule override.
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", { paths: DREI_RESTRICTED_PATHS }],
    },
  },

  // ARCHITECTURE RULE (CLAUDE.md): "Project exhibits must not directly depend
  // on each other."
  //
  // This is NOT expressible with no-restricted-imports. That rule matches the
  // import string rather than the resolved path, and ESLint's matcher lets `*`
  // consume a `..` segment — so "../*/**" flags legitimate "../../core/**" and
  // "../../../contracts/**" imports, while "**/exhibits/*/**" never fires on a
  // relative specifier at all. Both were measured against this codebase.
  //
  // The rule is enforced instead by src/experience/exhibits/exhibitIsolation.test.ts,
  // which resolves each import to a real path — the same source-scanning
  // approach already used by noMetricLiterals.test.ts.

  // BOUNDARY RULE: the 3D runtime is behind exactly one code-split point.
  // src/app/** and src/ui/** must never import src/experience/** statically —
  // the single permitted dynamic import lives in ui/facility/ExperienceMount.tsx
  // and carries a documented eslint-disable. This keeps the /facility chunk
  // boundary mechanical rather than aspirational, and is what keeps
  // e2e/shell.spec.ts ("HTML routes never request the 3D runtime") passing.
  {
    files: ["src/app/**/*.{ts,tsx}", "src/ui/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: DREI_RESTRICTED_PATHS,
          patterns: [
            {
              group: ["**/experience/**"],
              message:
                "Do not import the 3D runtime from app/ui code. Route it through ui/facility/ExperienceMount.tsx, which owns the one lazy() boundary.",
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

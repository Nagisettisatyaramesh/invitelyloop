import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

// Next.js's own rules (React, hooks, accessibility basics, Core Web Vitals) and TypeScript.
const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) });

const config = [
  { ignores: [".next/**", ".next-*/**", ".open-next/**", ".wrangler/**", "node_modules/**", "public/**", "cloudflare-env.d.ts", "next-env.d.ts", "backend/**"] },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      // Plain <img> on purpose: next/image's optimizer needs a paid image service on Cloudflare
      // Workers; artwork is pre-sized instead (scripts/artwork-sizes.mjs) and given its size.
      "@next/next/no-img-element": "off",
      // A Pages Router rule (pages/_document). In the App Router a stylesheet <link> in a
      // component is hoisted into <head> by React, and invitations load only their own fonts.
      "@next/next/no-page-custom-font": "off",
      // `_name` marks a value left out on purpose, e.g. `const { key: _key, ...rest } = row`.
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_", ignoreRestSiblings: true }],
      // Links come from src/components/Link, which doesn't prefetch server-rendered pages.
      "no-restricted-imports": ["error", { paths: [{ name: "next/link", message: "Use @/components/Link, which doesn't prefetch pages that cost a server render." }] }],
    },
  },
  { files: ["src/components/Link.tsx"], rules: { "no-restricted-imports": "off" } },
];

export default config;

// Bootstrap's CSS starts with `@charset "UTF-8"`. Tailwind inlines that file
// inside `@layer bootstrap { … }` (see globals.css), where @charset isn't
// allowed, so the CSS parser warns on every compile. The rule has no effect
// there (the file is UTF-8 and already decoded), so drop it once Tailwind has
// inlined the imports.
const stripCharset = {
  postcssPlugin: "strip-charset",
  OnceExit(root) {
    root.walkAtRules("charset", (rule) => rule.remove());
  },
};

const config = {
  plugins: [["@tailwindcss/postcss", {}], stripCharset],
};

export default config;

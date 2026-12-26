/**
 * Turns rem into px (1rem = 16px). In a page, rem follows the page's root font
 * size, which would shrink or grow the panel.
 */
const remToPx = {
  postcssPlugin: "rem-to-px",
  Declaration(decl) {
    if (!decl.value.includes("rem")) return;
    const value = decl.value.replace(
      /(\d*\.?\d+)rem\b/g,
      (_, n) => `${Number((Number(n) * 16).toFixed(4))}px`
    );
    if (value !== decl.value) decl.value = value;
  },
};

module.exports = {
  plugins: [require("tailwindcss"), require("autoprefixer"), remToPx],
};

/* Builds portfolio-single-file.html by inlining styles.css and script.js
   into index.html. Run: node build-single-file.js */
const fs = require("fs");
const path = require("path");

const root = __dirname;
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");
const js = fs.readFileSync(path.join(root, "script.js"), "utf8");

const styleTag = '<link rel="stylesheet" href="styles.css" />';
const scriptTag = '<script src="script.js"></script>';

if (!html.includes(styleTag) || !html.includes(scriptTag)) {
  throw new Error("index.html is missing the expected stylesheet or script tag");
}

const output = html
  .replace(styleTag, "<style>\n" + css + "\n</style>")
  .replace(scriptTag, "<script>\n" + js + "\n</script>");

fs.writeFileSync(path.join(root, "portfolio-single-file.html"), output);
console.log("Wrote portfolio-single-file.html (" + Math.round(output.length / 1024) + " KB)");

import MarkdownIt from "markdown-it";
import texmath from "markdown-it-texmath";
import katex from "katex";
import "katex/dist/katex.min.css";
import DOMPurify from "dompurify";

const md = new MarkdownIt({ linkify: true, typographer: true }).use(texmath, {
  engine: katex,
  delimiters: "brackets",
  katexOptions: { output: "html" },
});

export const renderMarkdown = (src: string) => DOMPurify.sanitize(md.render(src));
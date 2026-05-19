import { codeToHtml } from "shiki";

let cachedTheme: "github-dark-default" | null = null;

export async function highlightLua(code: string): Promise<string> {
  if (!code) return "";
  cachedTheme = "github-dark-default";
  return codeToHtml(code, {
    lang: "lua",
    theme: cachedTheme,
  });
}

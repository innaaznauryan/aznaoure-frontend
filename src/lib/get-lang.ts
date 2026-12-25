type Lang = "en" | "hy"

export function getLang(i18nLang?: string): Lang {
  if (!i18nLang) return "en"
  const lang = i18nLang.split("-")[0]
  return lang === "hy" ? "hy" : "en"
}
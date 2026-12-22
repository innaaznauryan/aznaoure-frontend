import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";

interface SEOProps {
  title: string;
  description: string;
  path?: string;
  image?: string;
  imageAlt?: string;
  noindex?: boolean;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

function SEO({
  title,
  description,
  path = "/",
  image = "/hero-jewelry.webp",
  imageAlt = "Aznaoure Art Armenian silver jewelry",
  noindex = false,
  jsonLd,
}: SEOProps) {
  const { i18n } = useTranslation();
  const siteUrl = (import.meta.env.VITE_CLIENT_URL || "https://aznaoure.com").replace(/\/+$/, "");
  const language = i18n.language?.startsWith("hy") ? "hy" : "en";
  const locale = language === "hy" ? "hy_AM" : "en_US";
  const normalizedPath = path === "/"
    ? "/"
    : `/${path.replace(/^\/+|\/+$/g, "")}`;
  const canonicalUrl = `${siteUrl}${normalizedPath}`;
  const imageUrl = image.startsWith("http")
    ? image
    : `${siteUrl}${image.startsWith("/") ? image : `/${image}`}`;
  const fullTitle = title === "Aznaoure Art" || title.startsWith("Aznaoure Art")
    ? title
    : `${title} | Aznaoure Art`;

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {noindex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <>
          <meta name="robots" content="index, follow" />
          <meta property="og:type" content="website" />
          <meta property="og:site_name" content="Aznaoure Art" />
          <meta property="og:title" content={fullTitle} />
          <meta property="og:description" content={description} />
          <meta property="og:image" content={imageUrl} />
          <meta property="og:image:alt" content={imageAlt} />
          <meta property="og:url" content={canonicalUrl} />
          <meta property="og:locale" content={locale} />

          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content={fullTitle} />
          <meta name="twitter:description" content={description} />
          <meta name="twitter:image" content={imageUrl} />
          <meta name="twitter:url" content={canonicalUrl} />

          <link rel="canonical" href={canonicalUrl} />
        </>
      )}
      {jsonLd && (
        <script type="application/ld+json">
          {JSON.stringify(jsonLd)}
        </script>
      )}
    </Helmet>
  );
}

export default SEO;
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { useTranslation } from "react-i18next";
import SEO from "@/components/SEO";
import { getLang } from "@/lib/get-lang";

interface PolicyProps {
  policy: "privacy" | "terms";
}

const Policy = ({ policy }: PolicyProps) => {
  const { t, i18n } = useTranslation();
  const lang = getLang(i18n.language);
  const [content, setContent] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const loadPolicy = async () => {
      setContent("");
      setError(false);

      try {
        const response = await fetch(`/policies/${policy}-${lang}.md`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Policy could not be loaded");
        }

        setContent(await response.text());
      } catch (loadError) {
        if (!controller.signal.aborted) {
          setError(true);
        }
      }
    };

    void loadPolicy();

    return () => controller.abort();
  }, [policy, lang]);

  const isTerms = policy === "terms";

  return (
    <div id="main-content" className="min-h-[60vh] bg-background">
      <SEO
        title={isTerms ? t("footer.termsAndConditions") : t("footer.privacyPolicy")}
        description={isTerms ? t("footer.termsAndConditions") : t("footer.privacyPolicy")}
        path={isTerms ? "/terms-and-conditions" : "/privacy-policy"}
      />

      <article className="container mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        {error ? (
          <p className="text-center text-muted-foreground" role="alert">
            {t("footer.loadError")}
          </p>
        ) : content ? (
          <div className="prose prose-sm sm:prose-base lg:prose-lg max-w-none prose-headings:font-serif prose-headings:text-foreground prose-p:text-foreground/80 prose-li:text-foreground/80 prose-strong:text-foreground prose-blockquote:text-foreground/80 prose-a:text-primary">
            <ReactMarkdown>{content}</ReactMarkdown>

            {isTerms && (
              <p className="mt-8 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
                <strong>{t("policies.business.legalNameLabel")}:</strong>{" "}
                {t("policies.business.legalName")}
                <span className="mx-2">·</span>
                <strong>{t("policies.business.tinLabel")}:</strong>{" "}
                26784115
                <span className="mx-2">·</span>
                <strong>{t("policies.business.addressLabel")}:</strong>{" "}
                {t("policies.business.address")}
              </p>
            )}
          </div>
        ) : (
          <p className="text-center text-muted-foreground" role="status" aria-live="polite">
            {t("footer.loading")}
          </p>
        )}
      </article>
    </div>
  );
};

export default Policy;

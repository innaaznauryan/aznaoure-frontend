import { Link } from "react-router-dom";
import { Facebook, Instagram } from "lucide-react";
import { useTranslation } from "react-i18next";
import { categories } from "@/lib/products";
import { getLang } from "@/lib/get-lang.ts";

const logo = "/images/logo.webp";

export const Footer = () => {
  const { t, i18n } = useTranslation();
  const lang = getLang(i18n.language);

  return (
    <footer className="site-footer bg-foreground text-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-8 lg:gap-12">
          {/* Brand */}
          <div className="space-y-3 sm:space-y-4">
            <h2>
              <img src={logo} alt="logo" className="w-28 sm:w-32 object-cover"/>
            </h2>
            <p className="hidden sm:block text-background/70 font-light leading-relaxed text-sm sm:text-base max-w-sm">
              {t("footer.description")}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:contents">
          {/* Collections */}
          <div className="space-y-1.5 sm:space-y-4">
            <h3 className="font-sans text-xs tracking-widest uppercase text-background/50">
              {t("navigation.collections")}
            </h3>
            <ul className="space-y-1 sm:space-y-3">
              {Object.entries(categories).map(([id, category]) => (
                <li key={id}>
                  <Link
                    to={`/collections?category=${id}`}
                    className="text-background/70 hover:text-background transition-colors duration-300 text-sm sm:text-sm lg:text-base"
                  >
                    {category.name[lang]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="space-y-1.5 sm:space-y-4">
            <h3 className="font-sans text-xs tracking-widest uppercase text-background/50">
              {t("footer.company")}
            </h3>
            <ul className="space-y-1 sm:space-y-3">
              {[
                { label: t("about.title"), href: "/about" },
                { label: t("footer.termsAndConditions"), href: "/terms-and-conditions" },
                { label: t("footer.privacyPolicy"), href: "/privacy-policy" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.href}
                    className="text-background/70 hover:text-background transition-colors duration-300 text-sm sm:text-sm lg:text-base"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          </div>

          {/* Contact */}
          <div className="space-y-2 sm:space-y-4">
            <h3 className="font-sans text-xs tracking-widest uppercase text-background/50">
              {t("navigation.contact")}
            </h3>
            <address className="text-background/70 not-italic space-y-1 sm:space-y-2 text-sm sm:text-sm lg:text-base break-words">
              <p>
                <a
                  href="tel:+37493629370"
                  className="hover:text-background transition-colors duration-300"
                >
                  (+374) 93 629 370
                </a>
              </p>
              <p>
                <a
                  href="mailto:aznaoure@gmail.com"
                  className="hover:text-background transition-colors duration-300"
                >
                  aznaoure@gmail.com
                </a>
              </p>
            </address>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-5 sm:mt-16 pt-4 sm:pt-8 border-t border-background/10 flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-4">
          <p className="text-background/50 text-xs sm:text-sm text-center sm:text-left">
            <span className="sm:whitespace-normal">
              © {new Date().getFullYear()} {t("footer.copyright")}
            </span>
            <span className="block sm:inline">
              {" "}
              {t("footer.copyrightRights")}
            </span>
          </p>

          <div className="flex flex-wrap justify-center gap-4 sm:gap-6 text-xs sm:text-sm">
            <Link
                to="https://www.instagram.com/aznaoure"
                target="_blank"
                className="text-background/50 hover:text-background transition-colors duration-300"
            >
              <Instagram />
            </Link>
            <Link
                to="https://www.facebook.com/aznaoure"
                target="_blank"
                className="text-background/50 hover:text-background transition-colors duration-300"
            >
              <Facebook />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

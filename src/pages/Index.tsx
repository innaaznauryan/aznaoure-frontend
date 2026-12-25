import { useLayoutEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import SEO from "@/components/SEO";
import { ProductGrid } from "@/components/products/ProductGrid";
import { categories } from "@/lib/products.ts";
import { getLang } from "@/lib/get-lang.ts";
import { useProducts } from "@/hooks/use-products.ts";
import { ArrowRight, Diamond, Shield, Truck } from "lucide-react";

const Index = () => {
  const { t, i18n } = useTranslation();
  const lang = getLang(i18n.language);
  const { loading, error, getFeaturedProducts } = useProducts();
  const featuredProducts = getFeaturedProducts();

  const renderFeatureDescription = (description: string) => {
    const amount = description.match(/25[․.]000(?:\s|\u00a0)(?:AMD|դրամից)/)?.[0];

    if (!amount) return description;

    const amountIndex = description.indexOf(amount);
    return (
      <>
        {description.slice(0, amountIndex)}
        <span className="whitespace-nowrap">{amount}</span>
        {description.slice(amountIndex + amount.length)}
      </>
    );
  };

  useLayoutEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const duration = 800;
    const gestureGap = 180;
    let homeY = 0;
    const sections = document.querySelectorAll<HTMLElement>(
      "#main-content .home-snap-section, .site-footer",
    );
    let animation = 0;
    let lastWheel = -Infinity;
    let distance = 0;
    let lastDelta = 0;
    let snapDirection = 0;

    const cancel = () => {
      cancelAnimationFrame(animation);
      animation = 0;
      snapDirection = 0;
      root.removeAttribute("data-section-transition");
    };

    const showHero = () => {
      cancel();
      homeY = 0;
      window.scrollTo({ top: 0, behavior: "instant" });
    };

    const animateTo = (target: number) => {
      const from = window.scrollY;
      const start = performance.now();
      root.setAttribute("data-section-transition", "");

      const step = (now: number) => {
        const elapsed = Math.min(1, Math.max(0, (now - start) / duration));
        const progress = (1 - Math.cos(Math.PI * elapsed)) / 2;
        window.scrollTo({
          top: from + (target - from) * progress,
          behavior: "instant",
        });

        if (elapsed < 1) {
          animation = requestAnimationFrame(step);
        } else {
          animation = 0;
          root.removeAttribute("data-section-transition");
        }
      };

      animation = requestAnimationFrame(step);
    };

    const onHomeLink = (event: MouseEvent) => {
      if (
        event.button === 0 &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey &&
        event.target instanceof Element &&
        event.target.closest('a[href="/"]')
      ) {
        showHero();
      }
    };

    const onWheel = (event: WheelEvent) => {
      if (
        reduced.matches ||
        event.defaultPrevented ||
        !event.cancelable ||
        event.ctrlKey ||
        event.shiftKey ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX) ||
        !(event.target instanceof Element) ||
        !event.target.closest("main, .site-footer") ||
        event.target.closest("dialog, textarea, select, [role=dialog]")
      ) {
        return;
      }

      const now = performance.now();
      const delta = event.deltaY;
      const momentum =
        now - lastWheel <= gestureGap &&
        delta * snapDirection > 0 &&
        Math.abs(delta) < Math.max(8, Math.abs(lastDelta) * 2);
      if (now - lastWheel > gestureGap || delta * lastDelta < 0) {
        distance = 0;
      }
      lastWheel = now;
      lastDelta = delta;
      if (animation || momentum) {
        event.preventDefault();
        return;
      }
      snapDirection = 0;

      const inset = parseFloat(getComputedStyle(root).scrollPaddingTop);
      const down = event.deltaY > 0;
      const limit = root.scrollHeight - root.clientHeight;
      const y = window.scrollY;
      let target = down ? limit : 0;
      for (const section of sections) {
        const rect = section.getBoundingClientRect();
        if (
          rect.top <= inset + 1 &&
          rect.bottom >= root.clientHeight - 1 &&
          (down ? rect.bottom > root.clientHeight + 1 : rect.top < inset - 1)
        )
          return;
        const edge = down ? rect.top - inset : rect.bottom - root.clientHeight;
        if (down && edge > 1) target = Math.min(target, y + edge);
        if (!down && edge < -1) target = Math.max(target, y + edge);
      }
      if (Math.abs(target - y) < 1) return;
      event.preventDefault();
      distance += delta;
      if (event.deltaMode === 0 && Math.abs(distance) < 12) return;
      distance = 0;
      animateTo(target);
      snapDirection = Math.sign(delta);
    };

    const listeners = new AbortController();
    const { signal } = listeners;
    const frame = requestAnimationFrame(() => {
      if (homeY && !location.hash) {
        window.scrollTo({ top: homeY, behavior: "instant" });
      }
      window.addEventListener("scroll", () => {
        homeY = window.scrollY;
      }, { signal });
    });

    document.addEventListener("click", onHomeLink, { capture: true, signal });
    window.addEventListener("wheel", onWheel, { passive: false, signal });
    for (const type of [
      "pointerdown",
      "touchstart",
      "keydown",
      "resize",
      "pagehide",
    ]) {
      window.addEventListener(type, cancel, { passive: true, signal });
    }
    reduced.addEventListener("change", cancel, { signal });

    return () => {
      listeners.abort();
      cancelAnimationFrame(frame);
      cancel();
    };
  }, []);

  return (
    <div id="main-content" className="min-h-screen">
      {/* Meta tags */}
      <SEO
        title="Aznaoure Art | Authentic Jewelry"
        description="Discover Aznaoure Art, an Armenian jewelry brand creating unique, author-designed 925 sterling silver jewelry inspired by Armenian heritage, symbols and stories."
        path="/"
        image="/hero-jewelry.webp"
        imageAlt="Aznaoure Art Armenian silver jewelry collection"
      />

      {/* Hero Section */}
      <section className="screen hero relative min-h-[calc(100vh-4rem)] sm:min-h-[calc(100vh-5rem)] xl:h-[calc(100vh-5rem)] snap-start home-snap-section flex items-center py-20 sm:py-0">
        <div className="absolute inset-0">
          <img
            src="/hero.webp"
            alt="Luxury jewelry"
            className="w-full h-full object-cover object-[60%_center]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/80 to-transparent" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-xl"
          >
            <p className="text-xs font-sans tracking-widest uppercase mb-3 sm:mb-4">
              {t("home.subtitle")}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-4xl lg:text-6xl leading-tight mb-4 sm:mb-6">
              {t("home.title1")}
              <br />
              {t("home.title2")}
            </h1>
            <p className="w-4/5 sm:w-full text-sm sm:text-base lg:text-lg mb-6 sm:mb-8 leading-relaxed">
              {t("home.description")}
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4">
              <Button variant="hero" size="lg" className="sm:size-xl w-full sm:w-auto" asChild>
                <Link to="/collections">
                  {t("home.exploreCollections")}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button variant="heroOutline" size="lg" className="sm:size-xl w-full sm:w-auto" asChild>
                <Link to="/about">{t("home.story")}</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="screen min-h-[calc(100vh-4rem)] sm:min-h-[calc(100vh-5rem)] xl:h-[calc(100vh-5rem)] snap-start home-snap-section flex items-center py-12 sm:py-16 lg:py-24 bg-secondary">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-8 sm:mb-12 lg:mb-16"
          >
            <p className="luxury-subheading mb-3 sm:mb-4">{t("home.explore")}</p>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl">
              {t("collections.title")}
            </h2>
            <div className="luxury-divider mt-4 sm:mt-6" />
          </motion.div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {Object.entries(categories).map(([id, category], index) => (
              <motion.div
                key={id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Link
                  to={`/collections?category=${id}`}
                  className="h-full group block text-center p-4 sm:p-6 lg:p-8 bg-background rounded-sm hover:shadow-card transition-all duration-300"
                >
                  <h3 className="font-serif text-lg sm:text-xl lg:text-2xl mb-1 sm:mb-2 group-hover:text-primary transition-colors">
                    {category.name[lang]}
                  </h3>
                  <p className="text-muted-foreground text-xs sm:text-sm">
                    {category.description[lang]}
                  </p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="screen h-[calc(100vh-4rem)] sm:h-[calc(100vh-5rem)] overflow-hidden snap-start home-snap-section flex items-center py-4 sm:py-6 lg:py-12">
        <div className="container mx-auto px-3 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-2 sm:mb-3 md:mb-5 lg:mb-8"
          >
            <p className="luxury-subheading mb-1 sm:mb-2">{t("home.selection")}</p>
            <h2 className="font-serif text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl">
              {t("home.featured")}
            </h2>
            <div className="luxury-divider mt-4 sm:mt-6" />
          </motion.div>

          <ProductGrid
            products={featuredProducts}
            loading={loading}
            error={error}
            columns="grid-cols-2 sm:[grid-template-columns:repeat(4,minmax(0,1fr))] md:grid-cols-4 lg:grid-cols-4"
          />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-3 sm:mt-5 lg:mt-8"
          >
            <Button variant="luxuryOutline" size="sm" className="w-full sm:w-auto" asChild>
              <Link to="/collections">{t("home.view")}</Link>
            </Button>
          </motion.div>
        </div>
      </section>

      <div className="screen h-[calc(100dvh-4rem)] sm:h-[calc(100dvh-5rem)] max-h-[calc(100dvh-4rem)] sm:max-h-[calc(100dvh-5rem)] overflow-hidden snap-start home-snap-section flex flex-col">
      {/* Features */}
      <section className="min-h-0 flex-1 flex items-center py-3 sm:py-4 lg:py-8 bg-foreground text-background overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 gap-2 sm:gap-4 md:gap-6 lg:gap-10 items-start">
            {[
              {
                icon: Diamond,
                title: t("home.quality.title"),
                description:
                  t("home.quality.description"),
              },
              {
                icon: Shield,
                title: t("home.warranty.title"),
                description:
                  t("home.warranty.description"),
              },
              {
                icon: Truck,
                title: t("home.shipping.title"),
                description:
                  t("home.shipping.description"),
              },
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <feature.icon className="h-7 w-7 sm:h-9 sm:w-9 md:h-10 md:w-10 mx-auto mb-2 sm:mb-2 md:mb-4 text-gold" />
                <h3 className="font-serif text-sm sm:text-lg md:text-xl lg:text-2xl mb-1 sm:mb-2 md:mb-3 leading-tight">{feature.title}</h3>
                <p className="text-background/70 leading-[1.25] sm:leading-relaxed text-xs sm:text-sm md:text-base line-clamp-none">
                  {renderFeatureDescription(feature.description)}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonial */}
      <section className="min-h-0 flex-1 flex items-center py-2 sm:py-4 lg:py-8 overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto text-center"
          >
            <p className="luxury-subheading mb-2 sm:mb-4 lg:mb-6">{t("home.clients")}</p>
            <blockquote className="font-serif text-sm sm:text-lg md:text-xl lg:text-2xl xl:text-3xl italic leading-tight sm:leading-relaxed mb-2 sm:mb-4 lg:mb-6 px-2 sm:px-4 line-clamp-4 sm:line-clamp-none">
              {t("home.quote")}
            </blockquote>
            <cite className="not-italic">
              <span className="font-medium">{t("home.client")}</span>
              <span className="text-muted-foreground"> - {t("home.city")}</span>
            </cite>
          </motion.div>
        </div>
      </section>
      </div>
    </div>
  );
};

export default Index;

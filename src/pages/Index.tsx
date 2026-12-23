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
    const wheelGestureGap = 250;
    let animation = 0;
    let wheelConsumed = false;
    let wheelResetTimer: ReturnType<typeof setTimeout> | undefined;
    let touchStartY = 0;
    let touchStartX = 0;
    let touchStartedInFooter = false;
    let touchStartedInSnapSection = false;

    const cancel = () => {
      cancelAnimationFrame(animation);
      animation = 0;
      root.removeAttribute("data-section-transition");
    };

    const showHero = () => {
      cancel();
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
          cancel();
        }
      };

      animation = requestAnimationFrame(step);
    };

    const scheduleWheelUnlock = () => {
      if (wheelResetTimer) clearTimeout(wheelResetTimer);

      wheelResetTimer = setTimeout(() => {
        if (animation) {
          scheduleWheelUnlock();
        } else {
          wheelConsumed = false;
          wheelResetTimer = undefined;
        }
      }, wheelGestureGap);
    };

    const getSections = () => Array.from(
      document.querySelectorAll<HTMLElement>(".home-snap-section"),
    );

    const navigate = (down: boolean, preventNative?: () => void) => {
      if (reduced.matches || animation) return false;

      const sections = getSections();
      const footer = document.querySelector<HTMLElement>("footer");
      if (!sections.length) return false;

      const inset = window.innerWidth < 640 ? 64 : 80;
      const y = window.scrollY;
      const limit = root.scrollHeight - root.clientHeight;
      const footerTop = footer
        ? footer.getBoundingClientRect().top + y
        : undefined;

      for (const section of sections) {
        const rect = section.getBoundingClientRect();
        const spansViewport = rect.top <= inset + 1 && rect.bottom >= window.innerHeight - 1;

        if (
          spansViewport &&
          (down
            ? rect.bottom > window.innerHeight + 1
            : rect.top < inset - 1)
        ) {
          return false;
        }
      }

      let target = down ? limit : 0;

      if (down) {
        const nextSection = sections.find((section) => {
          const rect = section.getBoundingClientRect();
          return rect.top - inset > 1;
        });

        if (nextSection) {
          target = Math.min(target, y + nextSection.getBoundingClientRect().top - inset);
        } else if (footerTop !== undefined) {
          target = Math.min(target, footerTop - inset);
        }
      } else {
        const footerIsVisible = footerTop !== undefined
          ? y >= footerTop - inset - 20
          : false;

        if (footerIsVisible) {
          target = sections[sections.length - 1].offsetTop - inset;
        } else {
          let previousSection: HTMLElement | undefined;

          sections.forEach((section) => {
            const sectionTop = section.offsetTop - inset;
            if (sectionTop < y - 1) previousSection = section;
          });

          if (previousSection) {
            target = previousSection.offsetTop - inset;
          }
        }
      }

      if (Math.abs(target - y) < 1) return false;

      preventNative?.();
      animateTo(target);
      return true;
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
        !event.target.closest("main, footer") ||
        event.target.closest("dialog, textarea, select, [role=dialog]")
      ) {
        return;
      }

      if (animation || wheelConsumed) {
        event.preventDefault();
        wheelConsumed = true;
        scheduleWheelUnlock();
        return;
      }

      wheelConsumed = true;
      scheduleWheelUnlock();
      navigate(event.deltaY > 0, () => event.preventDefault());
    };

    const onTouchStart = (event: TouchEvent) => {
      cancel();
      const touch = event.changedTouches[0];
      if (!touch) return;
      touchStartY = touch.clientY;
      touchStartX = touch.clientX;
      touchStartedInFooter = event.target instanceof Element && Boolean(event.target.closest("footer"));
      touchStartedInSnapSection = event.target instanceof Element && Boolean(event.target.closest(".home-snap-section"));
    };

    const onTouchMove = (event: TouchEvent) => {
      if (
        reduced.matches ||
        !touchStartedInSnapSection ||
        touchStartedInFooter ||
        !event.cancelable
      ) {
        return;
      }

      const touch = event.changedTouches[0];
      if (!touch) return;

      const deltaY = touchStartY - touch.clientY;
      const deltaX = touchStartX - touch.clientX;
      if (Math.abs(deltaY) > Math.abs(deltaX) * 1.25) {
        event.preventDefault();
      }
    };

    const onTouchEnd = (event: TouchEvent) => {
      if (reduced.matches || animation || touchStartedInFooter || !touchStartedInSnapSection) return;

      const touch = event.changedTouches[0];
      if (!touch) return;

      const deltaY = touchStartY - touch.clientY;
      const deltaX = touchStartX - touch.clientX;
      if (Math.abs(deltaY) < 1 || Math.abs(deltaY) <= Math.abs(deltaX) * 1.25) return;

      navigate(deltaY > 0);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        reduced.matches ||
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        event.target instanceof HTMLSelectElement ||
        (event.target instanceof HTMLElement && event.target.isContentEditable)
      ) {
        return;
      }

      const downKeys = ["ArrowDown", "PageDown", " "];
      const upKeys = ["ArrowUp", "PageUp"];
      const down = downKeys.includes(event.key);
      const up = upKeys.includes(event.key);

      if (!down && !up && event.key !== "Home" && event.key !== "End") return;

      if (event.key === "Home") {
        event.preventDefault();
        animateTo(0);
      } else if (event.key === "End") {
        event.preventDefault();
        const footer = document.querySelector<HTMLElement>("footer");
        animateTo(footer ? footer.offsetTop : root.scrollHeight - root.clientHeight);
      } else {
        event.preventDefault();
        navigate(down);
      }
    };

    const onScrollEnd = () => {
      if (reduced.matches || animation) return;

      const sections = getSections();
      const footer = document.querySelector<HTMLElement>("footer");
      if (!sections.length) return;

      const inset = window.innerWidth < 640 ? 64 : 80;
      const y = window.scrollY;
      const footerTop = footer
        ? footer.getBoundingClientRect().top + y
        : undefined;

      if (footerTop !== undefined && y >= footerTop - inset - 20) return;

      for (const section of sections) {
        const rect = section.getBoundingClientRect();
        if (rect.top <= inset + 1 && rect.bottom >= window.innerHeight - 1) {
          if (rect.height > window.innerHeight - inset + 2) return;
        }
      }

      let nearest: HTMLElement | undefined;
      let nearestDistance = Number.POSITIVE_INFINITY;

      sections.forEach((section) => {
        const distanceToSection = Math.abs(section.offsetTop - inset - y);
        if (distanceToSection < nearestDistance) {
          nearestDistance = distanceToSection;
          nearest = section;
        }
      });

      if (nearest && nearestDistance > 24) {
        animateTo(nearest.offsetTop - inset);
      }
    };

    const frame = requestAnimationFrame(showHero);
    const listeners = new AbortController();
    const { signal } = listeners;

    document.addEventListener("click", onHomeLink, { capture: true, signal });
    window.addEventListener("pageshow", showHero, { signal });
    window.addEventListener("wheel", onWheel, { passive: false, signal });
    window.addEventListener("touchstart", onTouchStart, { passive: true, signal });
    window.addEventListener("touchmove", onTouchMove, { passive: false, signal });
    window.addEventListener("touchend", onTouchEnd, { passive: true, signal });
    window.addEventListener("keydown", onKeyDown, { signal });
    window.addEventListener("scrollend", onScrollEnd, { signal });

    for (const type of ["pointerdown", "resize", "pagehide"] ) {
      window.addEventListener(type, cancel, { passive: true, signal });
    }
    reduced.addEventListener("change", cancel, { signal });

    return () => {
      listeners.abort();
      cancelAnimationFrame(frame);
      if (wheelResetTimer) clearTimeout(wheelResetTimer);
      cancel();
    };
  }, []);

  return (
    <div className="min-h-screen">
      {/* Meta tags */}
      <SEO
        title="Aznaoure Art | Authentic Jewelry"
        description="Discover Aznaoure Art, an Armenian jewelry brand creating unique, author-designed 925 sterling silver jewelry inspired by Armenian heritage, symbols and stories."
        path="/"
        image="/hero-jewelry.webp"
        imageAlt="Aznaoure Art Armenian silver jewelry collection"
      />

      {/* Hero Section */}
      <section className="relative min-h-[calc(100vh-4rem)] sm:min-h-[calc(100vh-5rem)] xl:h-[calc(100vh-5rem)] snap-start home-snap-section flex items-center py-20 sm:py-0">
        <div className="absolute inset-0">
          <img
            src="/hero-jewelry.webp"
            alt="Luxury jewelry"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/50 to-transparent" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-xl"
          >
            <p className="text-xs font-sans tracking-widest uppercase text-muted-foreground mb-3 sm:mb-4">
              {t("home.subtitle")}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-4xl lg:text-6xl leading-tight mb-4 sm:mb-6">
              {t("home.title1")}
              <br />
              <span className="gold-gradient-text">{t("home.title2")}</span>
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base lg:text-lg mb-6 sm:mb-8 leading-relaxed">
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
      <section className="min-h-[calc(100vh-4rem)] sm:min-h-[calc(100vh-5rem)] xl:h-[calc(100vh-5rem)] snap-start home-snap-section flex items-center py-12 sm:py-16 lg:py-24 bg-secondary">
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
      <section className="h-[calc(100vh-4rem)] sm:h-[calc(100vh-5rem)] overflow-hidden snap-start home-snap-section flex items-center py-4 sm:py-6 lg:py-12">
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

      <div className="h-[calc(100dvh-4rem)] sm:h-[calc(100dvh-5rem)] max-h-[calc(100dvh-4rem)] sm:max-h-[calc(100dvh-5rem)] overflow-hidden snap-start home-snap-section flex flex-col">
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

import { motion } from "framer-motion";
import { Heart, LoaderCircle } from "lucide-react";
import { categories, Product } from "@/lib/products";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { getLang } from "@/lib/get-lang.ts";
import { AddToCartButton } from "@/components/products/AddToCartButton";
import { useFavoriteToggle } from "@/hooks/use-favorite-toggle";

interface ProductInfoProps {
  product: Product;
}

export const ProductInfo = ({ product }: ProductInfoProps) => {
  const { t, i18n } = useTranslation();
  const lang = getLang(i18n.language);
  const { isFavorite, favoriteAction, favoriteLabel, handleFavoriteToggle } = useFavoriteToggle(product.id);

  const inStock = product.available > 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="flex flex-col"
    >
      <p className="luxury-subheading mb-2">
        {categories[product.category].name[lang]}
      </p>
      <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl mb-3 sm:mb-4">
        {product.name[lang]}
      </h1>
      <p className="font-serif text-2xl sm:text-3xl text-primary mb-4 sm:mb-6">
        {product.discounted_price != null ? (
          <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-base sm:text-lg text-muted-foreground line-through">
              {formatPrice(product.price)}
            </span>
            <span>{formatPrice(product.discounted_price)}</span>
          </span>
        ) : (
          formatPrice(product.price)
        )}
      </p>

      <p
        className={`text-xs sm:text-sm font-medium mb-4 sm:mb-6 ${
          inStock ? "text-emerald-600" : "text-destructive"
        }`}
      >
        {inStock ? t("products.inStock") : t("products.outOfStock")}
      </p>

      <p className="text-muted-foreground text-sm sm:text-base leading-relaxed mb-6 sm:mb-8">
        {product.description[lang]}
      </p>

      <div className="mb-6 sm:mb-8">
        <h3 className="font-sans text-xs sm:text-sm tracking-widest uppercase mb-3 sm:mb-4">
          {t("products.details")}
        </h3>
        <ul className="space-y-2">
          {product.details.map((detail, index) => (
            <li
              key={index}
              className="text-muted-foreground text-sm sm:text-base flex items-start"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 mr-3 flex-shrink-0" />
              {detail[lang]}
            </li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <Button
          variant="luxuryOutline"
          size="lg"
          className="h-12 w-full px-2 sm:px-4"
          onClick={() => void handleFavoriteToggle()}
          disabled={favoriteAction !== null}
          aria-busy={favoriteAction !== null}
          aria-label={t(favoriteLabel)}
        >
          {favoriteAction ? (
            <LoaderCircle className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
          ) : (
            <Heart className={`h-4 w-4 sm:h-5 sm:w-5 ${isFavorite ? "fill-rose-500" : ""}`} />
          )}
          {t(favoriteLabel)}
        </Button>
        <AddToCartButton
          size="lg"
          className="h-12 w-full px-2 sm:px-4"
          product={product}
          showLabel
        />
      </div>

      <div className="flex w-full flex-col items-center gap-2 mt-4 sm:mt-6 rounded-md border border-border/60 bg-muted/70 px-4 py-3 text-center">
        <p className="text-sm text-muted-foreground">{t("products.safeCheckout")}</p>
        <div className="flex items-center justify-center gap-3" aria-label={t("products.acceptedPayments")}>
          <img src="/images/visa.webp" alt="Visa" className="h-6 w-12 object-contain" />
          <img src="/images/master.webp" alt="Mastercard" className="h-6 w-12 object-contain" />
          <img src="/images/arca.webp" alt="ARCA" className="h-6 w-12 object-contain" />
        </div>
      </div>
    </motion.div>
  )
}

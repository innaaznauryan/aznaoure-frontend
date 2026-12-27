import { Link, useLocation } from "react-router-dom";
import { Heart, LoaderCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Product, categories } from "@/lib/products";
import { getLang } from "@/lib/get-lang.ts";
import { formatPrice } from "@/lib/utils";
import { AddToCartButton } from "@/components/products/AddToCartButton";
import { useFavoriteToggle } from "@/hooks/use-favorite-toggle";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export const ProductCard = ({ product, index = 0 }: ProductCardProps) => {
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const lang = getLang(i18n.language);
  const { isFavorite, favoriteAction, favoriteLabel, handleFavoriteToggle } = useFavoriteToggle(product.id);

  const inStock = product.available > 0;

  return (
    <article className="group">
      <div className="relative overflow-hidden bg-muted aspect-[4/3] sm:aspect-[5/4] md:aspect-square mb-1 sm:mb-2 lg:mb-4">
        <Link to={`/product/${product.id}${location.search}`} className="block h-full">
          <img
            src={product.image}
            alt={product.id}
            loading={index < 4 ? "eager" : "lazy"}
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/5 transition-colors duration-300" />
        </Link>
        <div className="absolute top-0 right-0 p-1 sm:p-1.5 md:p-2 flex gap-1 sm:gap-1.5 md:gap-2">
          <Button
            type="button"
            variant="luxuryOutline"
            onClick={() => void handleFavoriteToggle()}
            disabled={favoriteAction !== null}
            className="z-10 h-7 w-7 sm:h-8 sm:w-8 md:h-10 md:w-10 p-1 sm:p-1.5 md:p-2 rounded-full aspect-square bg-background/80 text-black hover:bg-gold hover:text-white transition-colors"
            aria-busy={favoriteAction !== null}
            aria-label={t(favoriteLabel)}
          >
            {favoriteAction ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <Heart className={`h-4 w-4 ${isFavorite ? "fill-rose-500" : ""}`} />
            )}
          </Button>
          <AddToCartButton
            product={product}
            className="z-10 h-7 w-7 min-w-7 sm:h-8 sm:w-8 sm:min-w-8 md:h-10 md:w-10 md:min-w-10 p-1 sm:p-1.5 md:p-2 rounded-full aspect-square bg-background/80 text-black hover:bg-gold hover:text-white transition-colors"
          />
        </div>
        {!inStock && (
          <div className="absolute top-1.5 left-1.5 z-10 px-1.5 py-0.5 sm:top-3 sm:left-3 sm:px-2 sm:py-1 bg-background/80 text-[10px] sm:text-xs font-medium tracking-wide uppercase">
            {t("products.outOfStock")}
          </div>
        )}
      </div>
      
      <div className="space-y-1">
        <p className="hidden sm:block text-xs font-sans tracking-widest uppercase text-muted-foreground">
          {categories[product.category].name[lang]}
        </p>
        <Link to={`/product/${product.id}${location.search}`}>
          <h3 className="font-serif text-sm sm:text-base lg:text-xl leading-tight group-hover:text-primary transition-colors duration-300">
            {product.name[lang]}
          </h3>
        </Link>
        <div className="flex items-center justify-between">
          <p className="font-sans text-sm sm:text-base lg:text-lg">
            {product.discounted_price != null ? (
              <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="text-muted-foreground line-through">
                  {formatPrice(product.price)}
                </span>
                <span>{formatPrice(product.discounted_price)}</span>
              </span>
            ) : (
              formatPrice(product.price)
            )}
          </p>
        </div>
      </div>
    </article>
  );
};

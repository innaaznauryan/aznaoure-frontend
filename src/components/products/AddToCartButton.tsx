import { useState } from "react";
import { CartApiError } from "@/api/cart";
import { CalendarPlus, LoaderCircle, ShoppingBag } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/hooks/use-toast";
import type { Product } from "@/lib/products";

interface AddToCartButtonProps {
  product: Product;
  className?: string;
  size?: "default" | "sm" | "lg";
  showLabel?: boolean;
}

export const AddToCartButton = ({
  product,
  className,
  size = "default",
  showLabel = false,
}: AddToCartButtonProps) => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isLoading: isAuthLoading, promptSignIn } = useAuth();
  const { toast } = useToast();
  const [isUpdatingCart, setIsUpdatingCart] = useState(false);
  const { addItem, removeItem, state } = useCart();
  const isInCart = state.items.some((item) => item.productId === product.id);
  const inStock = product.available > 0;

  const handleClick = () => {
    if (!inStock) {
      const searchParams = new URLSearchParams(location.search);
      searchParams.set("preorder", product.id);
      searchParams.set("productName", product.name[i18n.language.startsWith("hy") ? "hy" : "en"]);
      navigate({ pathname: "/contact", search: `?${searchParams.toString()}` });
      return;
    }

    void handleCartToggle();
  };

  const handleCartToggle = async () => {
    if (!isAuthenticated) {
      promptSignIn("cart");
      return;
    }

    setIsUpdatingCart(true);
    try {
      if (isInCart) {
        await removeItem(product.id);
        toast({ title: t("cart.removedTitle"), description: t("cart.removedDescription") });
      } else {
        await addItem(product.id);
        toast({ title: t("cart.addedTitle"), description: t("cart.addedDescription") });
      }
    } catch (error) {
      toast({
        title: t("cart.errorTitle"),
        description: t(isInCart
          ? "cart.removeFailed"
          : error instanceof CartApiError && error.code === "insufficient_stock"
            ? "cart.stockExceeded"
            : "cart.addFailed"),
        variant: "destructive",
      });
    } finally {
      setIsUpdatingCart(false);
    }
  };

  return (
    <Button
      type="button"
      variant="luxuryOutline"
      size={size}
      className={className}
      onClick={handleClick}
      disabled={inStock && (isAuthLoading || isUpdatingCart)}
      aria-label={t(!inStock ? "products.preorder" : isInCart ? "products.removeFromCart" : "products.addToCart")}
    >
      {isUpdatingCart ? (
        <LoaderCircle className="h-4 w-4 animate-spin" />
      ) : inStock ? (
        <ShoppingBag className={`h-4 w-4 ${isInCart ? "fill-gold" : ""}`} />
      ) : (
        <CalendarPlus className="h-4 w-4" />
      )}
      {showLabel && t(isUpdatingCart
        ? isInCart ? "products.removingFromCart" : "products.addingToCart"
        : !inStock ? "products.preorder" : isInCart ? "products.removeFromCart" : "products.addToCart")}
    </Button>
  );
};
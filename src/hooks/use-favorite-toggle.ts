import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useFavorites } from "@/context/FavoritesContext";
import { useToast } from "@/hooks/use-toast";

type FavoriteAction = "saving" | "removing";

export const useFavoriteToggle = (productId: string) => {
  const { t } = useTranslation();
  const { isFavorite: checkFavorite, toggleFavorite } = useFavorites();
  const { toast } = useToast();
  const [favoriteAction, setFavoriteAction] = useState<FavoriteAction | null>(null);
  const isFavorite = checkFavorite(productId);

  const handleFavoriteToggle = async () => {
    setFavoriteAction(isFavorite ? "removing" : "saving");
    try {
      const action = await toggleFavorite(productId);
      if (action) {
        toast({
          title: t(`favorites.${action}Title`),
          description: t(`favorites.${action}Description`),
        });
      }
    } finally {
      setFavoriteAction(null);
    }
  };

  const favoriteLabel = favoriteAction
    ? `favorites.${favoriteAction}`
    : isFavorite
      ? "favorites.remove"
      : "favorites.save";

  return { isFavorite, favoriteAction, favoriteLabel, handleFavoriteToggle };
};
import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { useAuth } from "@/context/AuthContext.tsx";
import { fetchFavorites, addFavorite, removeFavorite } from "@/api/favorites.ts";

interface FavoritesContextValue {
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => Promise<"added" | "removed" | null>;
  loading: boolean;
}

const FavoritesContext = createContext<FavoritesContextValue | undefined>(undefined);

export const FavoritesProvider = ({ children }: { children: ReactNode }) => {
  const { user, promptSignIn } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setFavoriteIds(new Set());
      return;
    }
    setLoading(true);
    fetchFavorites()
      .then((products) => setFavoriteIds(new Set(products.map((p) => p.id))))
      .finally(() => setLoading(false));
  }, [user]);

  const isFavorite = useCallback((id: string) => favoriteIds.has(id), [favoriteIds]);

  const toggleFavorite = useCallback(
    async (id: string) => {
      if (!user) {
        promptSignIn("favorites");
        return null;
      }

      const wasFavorited = favoriteIds.has(id);
      if (!wasFavorited) {
        setFavoriteIds((prev) => new Set(prev).add(id));
      }

      try {
        if (wasFavorited) {
          await removeFavorite(id);
          setFavoriteIds((prev) => {
            const next = new Set(prev);
            next.delete(id);
            return next;
          });
        } else {
          await addFavorite(id);
        }
        return wasFavorited ? "removed" : "added";
      } catch (err) {
        if (!wasFavorited) {
          setFavoriteIds((prev) => {
            const next = new Set(prev);
            next.delete(id);
            return next;
          });
        }
        return null;
      }
    },
    [favoriteIds, promptSignIn, user]
  );

  return (
    <FavoritesContext.Provider
      value={{ isFavorite, toggleFavorite, loading }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavorites must be used within a FavoritesProvider");
  return ctx;
};

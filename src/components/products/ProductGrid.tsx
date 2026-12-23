import { useTranslation } from "react-i18next";
import { Product } from "@/lib/products.ts";
import { Spinner } from "@/components/ui/spinner";
import { ProductCard } from "@/components/products/ProductCard";

interface ProductGridProps {
  products: Product[];
  loading: boolean;
  error: string | null;
  columns?: string;
}

export const ProductGrid = ({
  products,
  loading,
  error,
  columns = "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
}: ProductGridProps) => {
  const { t } = useTranslation();

  if (loading) {
    return (
      <div className="flex justify-center items-center py-16">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="animate-fade-in text-center py-16 text-red-500">
        {error}
      </div>
    );
  }

  return (
    <div>
      <div className={`grid ${columns} gap-2 sm:gap-2 md:gap-4 lg:gap-6 xl:gap-8`}>
        {products.map((product, index) => (
          <ProductCard key={product.id} product={product} index={index}/>
        ))}
      </div>

      {products.length === 0 && (
        <p className="border-y border-border py-8 text-center text-muted-foreground">
          {t("products.noProducts")}
        </p>
      )}
    </div>
  );
};

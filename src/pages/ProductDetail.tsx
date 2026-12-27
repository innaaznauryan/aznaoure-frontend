import { useParams, Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import SEO from "@/components/SEO.tsx";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductImageViewer } from "@/components/products/ProductImageViewer";
import { ProductInfo } from "@/components/products/ProductInfo";
import { ProductNotFound } from "@/components/products/ProductNotFound";
import { useProducts } from "@/hooks/use-products.ts";
import { useProduct } from "@/hooks/use-product.ts";

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const { getFeaturedProducts, loading: productsLoading, error: productsError } = useProducts();
  const { product, loading: productLoading, error: productError } = useProduct(id);

  const loading = productsLoading || productLoading;
  const error = productsError || productError;

  const relatedProducts = getFeaturedProducts()
    .filter((p) => p.id !== id)
    .slice(0, 4);

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className="w-8 h-8 border-2 border-foreground border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product || error) {
    return <ProductNotFound message={error} backTo={`/collections${location.search}`} />;
  }

  return (
    <div className="min-h-screen">
      {/* Meta tags */}
      <SEO
        title={i18n.language.startsWith("hy") ? product.name.hy : product.name.en}
        description={i18n.language.startsWith("hy") ? product.description.hy : product.description.en}
        path={`/product/${product.id}`}
        image={product.image}
        imageAlt={i18n.language.startsWith("hy") ? product.name.hy : product.name.en}
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "Product",
            name: i18n.language.startsWith("hy") ? product.name.hy : product.name.en,
            description: i18n.language.startsWith("hy") ? product.description.hy : product.description.en,
            image: product.image,
            sku: product.id,
            brand: {
              "@type": "Brand",
              name: "Aznaoure Art",
            },
            offers: {
              "@type": "Offer",
              url: `https://aznaoure.com/product/${product.id}`,
              priceCurrency: "AMD",
              price: product.discounted_price ?? product.price,
              availability: product.available > 0
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
              itemCondition: "https://schema.org/NewCondition",
            },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: t("navigation.home"),
                item: "https://aznaoure.com/",
              },
              {
                "@type": "ListItem",
                position: 2,
                name: t("navigation.collections"),
                item: "https://aznaoure.com/collections",
              },
              {
                "@type": "ListItem",
                position: 3,
                name: i18n.language.startsWith("hy") ? product.name.hy : product.name.en,
                item: `https://aznaoure.com/product/${product.id}`,
              },
            ],
          },
        ]}
      />

      {/* Breadcrumb */}
      <nav className="bg-secondary py-4" aria-label="Breadcrumb">
        <div className="container mx-auto px-4 lg:px-8">
          <ol className="flex items-center gap-2 text-sm text-muted-foreground">
            <li><Link to="/" className="hover:text-foreground">{t("navigation.home")}</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link to={`/collections${location.search}`} className="hover:text-foreground">{t("navigation.collections")}</Link></li>
            <li aria-hidden="true">/</li>
            <li className="truncate text-foreground" aria-current="page">
              {i18n.language.startsWith("hy") ? product.name.hy : product.name.en}
            </li>
          </ol>
        </div>
      </nav>

      {/* Product Detail */}
      <section className="py-8 sm:py-12 lg:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16">
            {/* Image */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <ProductImageViewer image={product.image} id={product.id} />
            </motion.div>

            {/* Details */}
            <ProductInfo product={product} />
          </div>
        </div>
      </section>

      {/* Related Products */}
      <section className="py-12 sm:py-16 lg:py-24 bg-secondary">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-8 sm:mb-12 lg:mb-16"
          >
            <p className="luxury-subheading mb-3 sm:mb-4">{t("products.alsoLike")}</p>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl">{t("products.related")}</h2>
            <div className="luxury-divider mt-4 sm:mt-6" />
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {relatedProducts.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProductDetail;

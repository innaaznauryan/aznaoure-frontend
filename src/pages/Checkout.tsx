import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { ArrowLeft, CheckCircle2, Info } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useAddresses } from "@/hooks/use-addresses";
import { createOrder } from "@/api/orders";
import { useToast } from "@/hooks/use-toast";
import { getLang } from "@/lib/get-lang.ts";
import { formatPrice } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CheckoutFormValues {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  zip: string;
  country: string;
}

interface OrderConfirmationDetails {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  items: Array<{ id: string; name: string; quantity: number; lineTotal: number }>;
  subtotal: number;
  shippingCost: number;
  total: number;
}

const Checkout = () => {
  const { i18n, t } = useTranslation();
  const lang = getLang(i18n.language);
  const {
    state,
    totalPrice,
    shippingCost,
    grandTotal,
    hasStockIssues,
    isCheckingAvailability,
    isLoading,
    hasError,
    refetchCart,
  } = useCart();
  const { user, isLoading: isAuthLoading } = useAuth();
  const { addresses, loading: areAddressesLoading } = useAddresses();
  const { toast } = useToast();
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderConfirmation, setOrderConfirmation] = useState<OrderConfirmationDetails | null>(null);
  const [formValues, setFormValues] = useState<CheckoutFormValues>({
    email: "",
    phone: "",
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    zip: "",
    country: "",
  });

  useEffect(() => {
    void refetchCart();
  }, [refetchCart]);

  useEffect(() => {
    if (!user) return;
    setFormValues((current) => ({
      ...current,
      email: user.email,
      phone: user.phone ?? "",
      firstName: user.first_name,
      lastName: user.last_name,
    }));
  }, [user]);

  const handleAddressChange = (addressId: string) => {
    if (addressId === "manual") {
      setSelectedAddressId(addressId);
      setFormValues((current) => ({
        ...current,
        phone: user?.phone ?? "",
        address: "",
        city: "",
        zip: "",
        country: "",
      }));
      return;
    }

    const selectedAddress = addresses.find((address) => String(address.id) === addressId);
    if (!selectedAddress) return;

    setSelectedAddressId(addressId);
    setFormValues((current) => ({
      ...current,
      phone: selectedAddress.phone ?? user?.phone ?? current.phone,
      address: selectedAddress.address,
      city: selectedAddress.city,
      zip: selectedAddress.zip_code,
      country: selectedAddress.country,
    }));
  };

  const updateFormField = (field: keyof CheckoutFormValues, value: string) => {
    setFormValues((current) => ({ ...current, [field]: value }));
  };

  const updateAddressField = (
    field: "address" | "city" | "zip" | "country",
    value: string
  ) => {
    setSelectedAddressId("manual");
    updateFormField(field, value);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || hasStockIssues || isCheckingAvailability) return;

    const subtotal = state.items.reduce(
      (sum, item) =>
        sum + (item.product.discounted_price ?? item.product.price) * item.quantity,
      0
    );
    const shippingCost = subtotal < 25_000 ? 1_000 : 0;
    const totalAmount = subtotal + shippingCost;

    const confirmationDetails: OrderConfirmationDetails = {
      fullName: `${formValues.firstName} ${formValues.lastName}`.trim(),
      email: formValues.email,
      phone: formValues.phone,
      address: [formValues.address, formValues.city, formValues.zip, formValues.country]
        .filter(Boolean)
        .join(", "),
      items: state.items.map((item) => ({
        id: item.productId,
        name: item.product.name[lang],
        quantity: item.quantity,
        lineTotal: (item.product.discounted_price ?? item.product.price) * item.quantity,
      })),
      subtotal,
      shippingCost,
      total: totalAmount,
    };

    setIsSubmitting(true);
    try {
      await createOrder({
        first_name: formValues.firstName,
        last_name: formValues.lastName,
        email: formValues.email,
        phone: formValues.phone,
        address: formValues.address,
        city: formValues.city,
        zip_code: formValues.zip,
        country: formValues.country,
        total_amount: totalAmount,
        items: state.items.map((item) => ({
          product_id: item.productId,
          quantity: item.quantity,
          unit_price: item.product.discounted_price ?? item.product.price,
        })),
      });
      setOrderConfirmation(confirmationDetails);
      void refetchCart();
    } catch {
      toast({
        title: t("cart.errorTitle"),
        description: t("checkout.orderFailed"),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isAuthLoading || isLoading || areAddressesLoading) {
    return (
      <div className="flex justify-center items-center py-16">
        <Spinner />
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">{t("cart.loadFailed")}</p>
        <Button variant="luxuryOutline" onClick={() => void refetchCart()}>
          {t("cart.retry")}
        </Button>
      </div>
    );
  }

  if (state.items.length === 0 && !orderConfirmation) {
    return (
      <div className="min-h-screen flex items-center justify-center py-12 sm:py-24 px-4">
        <div className="text-center w-full">
          <h1 className="font-serif text-2xl sm:text-3xl mb-4">{t("checkout.emptyCart")}</h1>
          <Button variant="luxuryOutline" className="w-full sm:w-auto" asChild>
            <Link to="/collections">{t("checkout.browseCollections")}</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary">
      <Dialog
        open={Boolean(orderConfirmation)}
        onOpenChange={(open) => {
          if (!open) setOrderConfirmation(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader className="items-center text-center">
            <CheckCircle2 aria-hidden="true" className="h-12 w-12 text-primary" />
            <DialogTitle className="font-serif text-2xl">
              {t("checkout.confirmationTitle")}
            </DialogTitle>
            <DialogDescription>{t("checkout.confirmationDescription")}</DialogDescription>
          </DialogHeader>

          {orderConfirmation && (
            <div className="space-y-5">
              <div className="flex items-center justify-between border-y border-border py-3">
                <span className="text-sm text-muted-foreground">{t("checkout.orderStatus")}</span>
                <span className="font-medium text-primary">{t("checkout.statusConfirmed")}</span>
              </div>

              <section>
                <h3 className="mb-3 text-sm font-medium">{t("checkout.orderItems")}</h3>
                <div className="divide-y divide-border border-y border-border">
                  {orderConfirmation.items.map((item) => (
                    <div key={item.id} className="flex justify-between gap-4 py-3 text-sm">
                      <span className="min-w-0 break-words">
                        {item.name} <span className="text-muted-foreground">× {item.quantity}</span>
                      </span>
                      <span className="shrink-0">{formatPrice(item.lineTotal)}</span>
                    </div>
                  ))}
                </div>
              </section>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">{t("cart.subtotal")}</span>
                  <span>{formatPrice(orderConfirmation.subtotal)}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">{t("cart.shipping")}</span>
                  <span>
                    {orderConfirmation.shippingCost === 0
                      ? t("cart.complimentary")
                      : formatPrice(orderConfirmation.shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between gap-4 border-t border-border pt-3 font-medium">
                  <span>{t("cart.total")}</span>
                  <span>{formatPrice(orderConfirmation.total)}</span>
                </div>
              </div>

              <section className="space-y-1 text-sm">
                <h3 className="font-medium">{t("checkout.shippingAddress")}</h3>
                <p>{orderConfirmation.fullName}</p>
                <p className="text-muted-foreground">{orderConfirmation.address}</p>
                <p className="text-muted-foreground">{orderConfirmation.email}</p>
                <p className="text-muted-foreground">{orderConfirmation.phone}</p>
              </section>

              <div className="space-y-2 border-t border-border pt-4 text-sm">
                <p>{t("checkout.deliveryPromise")}</p>
                <p className="text-muted-foreground">{t("checkout.contactPromise")}</p>
              </div>

              <Button asChild className="w-full">
                <Link to="/profile/orders">{t("checkout.viewOrders")}</Link>
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid lg:grid-cols-2 gap-8 sm:gap-10 lg:gap-12">
          {/* Checkout Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="font-serif text-2xl sm:text-3xl mb-6 sm:mb-8">{t("checkout.title")}</h1>

            <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8">
              {/* Contact */}
              <div className="bg-background p-4 sm:p-6 rounded-sm">
                <h2 className="font-serif text-lg sm:text-xl mb-3 sm:mb-4">{t("checkout.contactInformation")}</h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName">{t("checkout.firstName")}</Label>
                      <Input
                        id="firstName"
                        required
                        placeholder={t("checkout.firstName")}
                        value={formValues.firstName}
                        onChange={(event) => updateFormField("firstName", event.target.value)}
                        className="mt-1 text-base"
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName">{t("checkout.lastName")}</Label>
                      <Input
                        id="lastName"
                        required
                        placeholder={t("checkout.lastName")}
                        value={formValues.lastName}
                        onChange={(event) => updateFormField("lastName", event.target.value)}
                        className="mt-1 text-base"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="email">{t("checkout.email")}</Label>
                    <Input
                      id="email"
                      type="email"
                      required
                      placeholder="your@email.com"
                      value={formValues.email}
                      onChange={(event) => updateFormField("email", event.target.value)}
                      className="mt-1 text-base"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">{t("checkout.phone")}</Label>
                    <Input
                      id="phone"
                      type="tel"
                      required
                      placeholder={t("checkout.phonePlaceholder")}
                      value={formValues.phone}
                      onChange={(event) => updateFormField("phone", event.target.value)}
                      className="mt-1 text-base"
                    />
                  </div>
                </div>
              </div>

              {/* Shipping */}
              <div className="bg-background p-4 sm:p-6 rounded-sm">
                <h2 className="font-serif text-lg sm:text-xl mb-3 sm:mb-4">{t("checkout.shippingAddress")}</h2>
                <div className="space-y-4">
                  {addresses.length > 0 && (
                    <div>
                      <Label htmlFor="saved-address">{t("checkout.selectSavedAddress")}</Label>
                      <Select value={selectedAddressId} onValueChange={handleAddressChange}>
                        <SelectTrigger id="saved-address" className="mt-1 text-base">
                          <SelectValue placeholder={t("checkout.selectSavedAddress")} />
                        </SelectTrigger>
                        <SelectContent>
                          {addresses.map((savedAddress) => (
                            <SelectItem key={savedAddress.id} value={String(savedAddress.id)}>
                              {savedAddress.address}, {savedAddress.city}
                              {savedAddress.is_default ? ` (${t("address.list.default")})` : ""}
                            </SelectItem>
                          ))}
                          <SelectSeparator />
                          <SelectItem value="manual">{t("checkout.enterAddressManually")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  <div>
                    <Label htmlFor="address">{t("checkout.address")}</Label>
                    <Input
                      id="address"
                      required
                      placeholder={t("checkout.streetAddress")}
                      value={formValues.address}
                      onChange={(event) => updateAddressField("address", event.target.value)}
                      className="mt-1 text-base"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="city">{t("checkout.city")}</Label>
                      <Input
                        id="city"
                        required
                        placeholder={t("checkout.city")}
                        value={formValues.city}
                        onChange={(event) => updateAddressField("city", event.target.value)}
                        className="mt-1 text-base"
                      />
                    </div>
                    <div>
                      <Label htmlFor="zip">{t("checkout.zipCode")}</Label>
                      <Input
                        id="zip"
                        required
                        placeholder={t("checkout.zipCode")}
                        value={formValues.zip}
                        onChange={(event) => updateAddressField("zip", event.target.value)}
                        className="mt-1 text-base"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="country">{t("checkout.country")}</Label>
                    <Input
                      id="country"
                      required
                      placeholder={t("checkout.country")}
                      value={formValues.country}
                      onChange={(event) => updateAddressField("country", event.target.value)}
                      className="mt-1 text-base"
                    />
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                variant="luxury"
                size="lg"
                className="sm:size-xl w-full"
                disabled
                // disabled={isSubmitting || isCheckingAvailability || hasStockIssues}
              >
                {t(isCheckingAvailability ? "cart.checkingAvailability" : "cart.orderPlacementUnavailable")}
                {/* {t(
                  isCheckingAvailability
                    ? "cart.checkingAvailability"
                    : isSubmitting
                      ? "checkout.submittingOrder"
                      : "checkout.placeOrder"
                )} */}
              </Button>
              <p className={`text-sm text-center ${hasStockIssues ? "text-destructive" : "text-muted-foreground"}`}>
                {t(hasStockIssues ? "cart.checkoutBlockedByStock" : "cart.checkoutUnavailableDescription")}
              </p>
              {/* {hasStockIssues && (
                <p className="text-sm text-center text-destructive">
                  {t("cart.checkoutBlockedByStock")}
                </p>
              )} */}
            </form>
          </motion.div>

          {/* Order Summary */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:sticky lg:top-24 lg:self-start order-first lg:order-last"
          >
            <div className="bg-background p-6 sm:p-8 rounded-sm">
              <h2 className="font-serif text-xl sm:text-2xl mb-4 sm:mb-6">{t("cart.orderSummary")}</h2>

              <div className="space-y-4 sm:space-y-6 pb-4 sm:pb-6 border-b border-border">
                {state.items.map((item) => (
                  <div key={item.product.id} className="flex gap-3 sm:gap-4">
                    <img
                      src={item.product.image}
                      alt={item.product.id}
                      className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-sm flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-serif text-sm sm:text-base break-words">{item.product.name[lang]}</h3>
                      <p className="text-muted-foreground text-xs sm:text-sm">
                        {t("checkout.quantity", { count: item.quantity })}
                      </p>
                      {item.quantity > item.product.available && (
                        <p role="status" className="mt-1 text-xs text-destructive">
                          {t(item.product.available <= 0 ? "products.outOfStock" : "cart.stockExceeded")}
                        </p>
                      )}
                    </div>
                    <p className="font-medium text-sm sm:text-base flex-shrink-0 text-right">
                      {item.product.discounted_price != null ? (
                        <span className="flex flex-col items-end gap-0.5">
                          <span className="text-xs font-normal text-muted-foreground line-through">
                            {formatPrice(item.product.price * item.quantity)}
                          </span>
                          <span>
                            {formatPrice(item.product.discounted_price * item.quantity)}
                          </span>
                        </span>
                      ) : (
                        formatPrice(item.product.price * item.quantity)
                      )}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-3 sm:space-y-4 py-4 sm:py-6 border-b border-border">
                <div className="flex justify-between text-sm sm:text-base">
                  <span className="text-muted-foreground">{t("cart.subtotal")}</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
                <div className="flex justify-between text-sm sm:text-base">
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    {t("cart.shipping")}
                    <Popover>
                      <PopoverTrigger asChild>
                        <button
                          type="button"
                          aria-label={t("cart.shippingInfo")}
                          className="inline-flex rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          <Info aria-hidden="true" className="h-3.5 w-3.5" />
                        </button>
                      </PopoverTrigger>
                      <PopoverContent
                        side="top"
                        align="start"
                        className="w-auto max-w-[calc(100vw-2rem)] border-neutral-900 bg-neutral-900 px-3 py-2 text-sm text-white"
                      >
                        {t("cart.shippingInfo")}
                      </PopoverContent>
                    </Popover>
                  </span>
                  <span className={shippingCost === 0 ? "text-primary" : "text-foreground"}>
                    {shippingCost === 0 ? t("cart.complimentary") : formatPrice(shippingCost)}
                  </span>
                </div>
              </div>

              <div className="flex justify-between py-4 sm:py-6 text-base sm:text-lg">
                <span className="font-medium">{t("cart.total")}</span>
                <span className="font-serif text-lg sm:text-xl">
                  {formatPrice(grandTotal)}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
        <Link
          to="/cart"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors my-6 sm:mb-8"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t("checkout.backToCart")}
        </Link>
      </div>
    </div>
  );
};

export default Checkout;

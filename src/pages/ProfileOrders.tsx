import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { fetchOrders, type OrderListItem, type OrderStatus } from "@/api/orders";
import SEO from "@/components/SEO";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { formatPrice } from "@/lib/utils";

const orderStatusClasses: Record<OrderStatus, string> = {
  pending: "border-border bg-muted text-muted-foreground",
  confirmed: "border-blue-200 bg-blue-50 text-blue-800",
  shipped: "border-amber-200 bg-amber-50 text-amber-800",
  delivered: "border-emerald-200 bg-emerald-50 text-emerald-800",
  cancelled: "border-destructive/20 bg-destructive/10 text-destructive",
};

const ProfileOrders = () => {
  const { i18n, t } = useTranslation();
  const [orders, setOrders] = useState<OrderListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    setIsLoading(true);
    setHasError(false);

    fetchOrders()
      .then((data) => {
        if (isCurrent) setOrders(data);
      })
      .catch(() => {
        if (isCurrent) setHasError(true);
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [reloadKey]);

  return (
    <div className="min-h-screen">
      <SEO title="Orders" description="View your orders and their status." noindex />
        <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <h1 className="my-6 text-center font-serif text-2xl sm:mb-8 sm:text-3xl">
            {t("profile.orders.title")}
          </h1>

          {isLoading ? (
            <div className="flex justify-center py-12"><Spinner /></div>
          ) : hasError ? (
            <div className="space-y-4 py-8 text-center">
              <p className="text-muted-foreground">{t("profile.orders.loadFailed")}</p>
              <Button variant="outline" onClick={() => setReloadKey((key) => key + 1)}>
                {t("cart.retry")}
              </Button>
            </div>
          ) : orders.length === 0 ? (
            <p className="border-y border-border py-8 text-center text-muted-foreground">
              {t("profile.orders.empty")}
            </p>
          ) : (
            <div className="overflow-x-auto border-y border-border">
              <table className="w-full min-w-[760px] table-fixed text-left text-sm">
                <caption className="sr-only">{t("profile.orders.title")}</caption>
                <colgroup>
                  <col className="w-[14%]" />
                  <col className="w-[17%]" />
                  <col className="w-[39%]" />
                  <col className="w-[16%]" />
                  <col className="w-[14%]" />
                </colgroup>
                <thead className="border-b border-border bg-muted/30 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">{t("profile.orders.columns.order")}</th>
                    <th scope="col" className="px-4 py-3 font-medium">{t("profile.orders.columns.date")}</th>
                    <th scope="col" className="px-4 py-3 font-medium">{t("profile.orders.columns.items")}</th>
                    <th scope="col" className="px-4 py-3 font-medium">{t("profile.orders.status")}</th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">{t("profile.orders.total")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {orders.map((order) => (
                    <tr key={order.id} className="align-top hover:bg-muted/20">
                      <td className="break-words px-4 py-4 font-medium">
                        {t("profile.orders.number", { id: order.id })}
                      </td>
                      <td className="px-4 py-4 text-muted-foreground">
                        {new Intl.DateTimeFormat(i18n.language, { dateStyle: "medium" })
                          .format(new Date(order.created_at))}
                      </td>
                      <td className="whitespace-normal break-words px-4 py-4 leading-6 text-muted-foreground">
                        {order.items?.length
                          ? order.items.map((item) => `${item.product_name} × ${item.quantity}`).join(", ")
                          : "—"}
                      </td>
                      <td className="px-4 py-4">
                        <Badge className={orderStatusClasses[order.status]}>
                          {t(`profile.orders.statuses.${order.status}`, { defaultValue: order.status })}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-right font-medium">
                        {formatPrice(order.total_amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
    </div>
  );
};

export default ProfileOrders;
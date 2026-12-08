import SEO from "@/components/SEO.tsx";
import { AddressList } from "@/components/addresses/AddressList";
import { useTranslation } from "react-i18next";

const ProfileAddresses = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen">
      {/* Meta tags */}
      <SEO
        title="Addresses"
        description="Manage your saved shipping addresses for Aznaoure Art."
        noindex
      />

      {/* Addresses Section */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="my-6 text-center font-serif text-2xl sm:mb-8 sm:text-3xl">
          {t("profile.addresses.title")}
        </h1>
        <AddressList />
      </div>
    </div>
  );
};

export default ProfileAddresses;
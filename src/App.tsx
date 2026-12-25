import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from './context/AuthContext';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { FavoritesProvider } from "@/context/FavoritesContext";
import { CartProvider } from "@/context/CartContext";
import { SignInPromptModal } from "@/components/auth/SignInPromptModal";
import { Layout } from "@/components/layout/Layout";
import ProtectedRoute from './components/ProtectedRoute';
import ScrollToTop from "@/components/ScrollToTop.tsx";
const Index = lazy(() => import("./pages/Index"));
const About = lazy(() => import("./pages/About"));
const Collections = lazy(() => import("./pages/Collections"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const Contact = lazy(() => import("./pages/Contact"));
const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));
const SignIn = lazy(() => import('./pages/SignIn'));
const SignUp = lazy(() => import('./pages/SignUp'));
const ForgotPassword = lazy(() => import("@/pages/ForgotPassword"));
const ResetPassword = lazy(() => import("@/pages/ResetPassword"));
const ProfileLayout = lazy(() => import('./pages/ProfileLayout'));
const ProfileOverview = lazy(() => import('./pages/ProfileOverview'));
const ProfileFavorites = lazy(() => import('./pages/ProfileFavorites'));
const ProfileAddresses = lazy(() => import("@/pages/ProfileAddresses"));
const ProfileOrders = lazy(() => import("@/pages/ProfileOrders"));
const Policy = lazy(() => import("./pages/Policy"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const App = () => (
  <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delayDuration={0}>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <CartProvider>
              <FavoritesProvider>
                <ScrollToTop />
                <Layout>
                  <Suspense fallback={<div className="min-h-[50vh]" aria-busy="true" />}>
                    <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/collections" element={<Collections />} />
                  <Route path="/product/:id" element={<ProductDetail />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
                  <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
                  <Route path="/signin" element={<SignIn />} />
                  <Route path="/signup" element={<SignUp />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/reset-password" element={<ResetPassword />} />
                  <Route path="/privacy-policy" element={<Policy policy="privacy" />} />
                  <Route path="/terms-and-conditions" element={<Policy policy="terms" />} />
                  <Route path="/profile" element={<ProtectedRoute><ProfileLayout /></ProtectedRoute>}>
                    <Route index element={<ProfileOverview />} />
                    <Route path="addresses" element={<ProfileAddresses />} />
                    <Route path="favorites" element={<ProfileFavorites />} />
                    <Route path="orders" element={<ProfileOrders />} />
                  </Route>
                  <Route path="*" element={<NotFound />} />
                    </Routes>
                  </Suspense>
                </Layout>
                <SignInPromptModal />
              </FavoritesProvider>
            </CartProvider>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </GoogleOAuthProvider>

);

export default App;

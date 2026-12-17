import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Header } from "./components/layout/Header/Header";
import { Footer } from "./components/layout/Footer";
import { Home } from "./pages/Home";
import { Products } from "./pages/Products";
import { ProductDetails } from "./pages/ProductDetails";
import { Cart } from "./pages/Cart";
import { Wishlist } from "./pages/Wishlist";
import { BrandsPage } from "./pages/BrandsPage";
import { NotFound } from "./pages/NotFound";
import { ErrorBoundary } from "./components/common/ErrorBoundary";
import { ScrollToTop } from "./components/common/ScrollToTop";
import { CartProvider } from "./store/CartContext";
import { WishlistProvider } from "./store/WishlistContext";
import { AuthProvider } from "./auth/AuthContext";
import { useAuthStore } from "./store/authStore";

// Auth Pages
import { Login } from "./pages/auth/Login";
import { Register } from "./pages/auth/Register";
import { ForgotPassword } from "./pages/auth/ForgotPassword";
import { ResetPassword } from "./pages/auth/ResetPassword";
import { VerifyEmail } from "./pages/auth/VerifyEmail";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { RoleGuard } from "./components/auth/RoleGuard";

// Account Pages
import { AccountLayout } from "./layouts/AccountLayout";
import { Dashboard } from "./pages/account/Dashboard";
import { Orders } from "./pages/account/Orders";
import { OrderDetails } from "./pages/account/OrderDetails";
import { OrderTracking } from "./pages/account/OrderTracking";
import { Addresses } from "./pages/account/Addresses";
import { Profile } from "./pages/account/Profile";
import { Security } from "./pages/account/Security";
import { Rewards } from "./pages/account/Rewards";
import { PointsHistory } from "./pages/account/PointsHistory";
import { Returns } from "./pages/account/Returns";
import { CustomerTickets, CustomerTicketDetail, CreateTicket } from "./pages/account/support";

// Checkout Pages
import { Checkout } from "./pages/checkout/Checkout";
import { OrderSuccess } from "./pages/checkout/OrderSuccess";
import { PaymentFailed } from "./pages/checkout/PaymentFailed";

// Admin Layout & Pages
import { AdminLayout } from "./components/admin/AdminLayout";
import { Dashboard as AdminDashboard } from "./pages/admin/Dashboard";
import { ProductList } from "./pages/admin/products/ProductList";
import { ProductForm } from "./pages/admin/products/ProductForm";
import { ProductDetail } from "./pages/admin/products/ProductDetail";
import { ImageGeneration } from "./pages/admin/products/ImageGeneration";
import { CategoryList } from "./pages/admin/categories/CategoryList";
import { CategoryForm } from "./pages/admin/categories/CategoryForm";
import { BrandList } from "./pages/admin/brands/BrandList";
import { BrandForm } from "./pages/admin/brands/BrandForm";
import { InventoryList } from "./pages/admin/inventory/InventoryList";
import { StockAdjust } from "./pages/admin/inventory/StockAdjust";
import { OrderList } from "./pages/admin/orders/OrderList";
import { OrderDetail } from "./pages/admin/orders/OrderDetail";
import { CustomerList } from "./pages/admin/customers/CustomerList";
import { CustomerDetail } from "./pages/admin/customers/CustomerDetail";
import { CustomerEdit } from "./pages/admin/customers/CustomerEdit";
import { CouponList } from "./pages/admin/coupons/CouponList";
import { CouponForm } from "./pages/admin/coupons/CouponForm";
import { CouponDetail } from "./pages/admin/coupons/CouponDetail";
import { ReviewList } from "./pages/admin/reviews/ReviewList";
import { ReviewDetail } from "./pages/admin/reviews/ReviewDetail";
import { BannerList } from "./pages/admin/banners/BannerList";
import { BannerCreate } from "./pages/admin/banners/BannerCreate";
import { Settings } from "./pages/admin/settings/Settings";
import { AdminNotifications } from "./pages/admin/notifications/AdminNotifications";
import { AdminLoyaltyDashboard } from "./pages/admin/loyalty/AdminLoyaltyDashboard";
import { WarehouseList } from "./pages/admin/warehouse/WarehouseList";
import { WarehouseDetail } from "./pages/admin/warehouse/WarehouseDetail";
import { FulfillmentList } from "./pages/admin/warehouse/FulfillmentList";
import { TransfersList } from "./pages/admin/warehouse/TransfersList";
import { ReceivingList } from "./pages/admin/warehouse/ReceivingList";
import { SupplierList, SupplierForm, SupplierDetail, PurchaseOrderList, PurchaseOrderForm, PurchaseOrderDetail } from "./pages/admin/procurement";

// Tax & Finance
import { FinanceDashboard } from "./pages/admin/finance/FinanceDashboard";
import { ChartOfAccounts } from "./pages/admin/finance/ChartOfAccounts";
import { JournalEntries } from "./pages/admin/finance/JournalEntries";

// Analytics
import { OverviewDashboard as AnalyticsOverview, SalesAnalytics, ProductAnalytics, CustomerAnalytics, InventoryAnalytics } from "./pages/admin/analytics";

// Support Admin
import { SupportDashboard, TicketList as AdminTicketList, TicketDetail as AdminTicketDetail } from "./pages/admin/support";

import { TaxDashboard } from "./pages/admin/tax/TaxDashboard";
import { TaxRatesList } from "./pages/admin/tax/TaxRatesList";
import { HsnSacList } from "./pages/admin/tax/HsnSacList";
import { InvoiceList } from "./pages/admin/tax/InvoiceList";
import { CreditNoteList } from "./pages/admin/tax/CreditNoteList";
import { DataHealth } from "./pages/admin/system/DataHealth";

import { CustomerReviews } from "./pages/customer/CustomerReviews";
import { CustomerNotifications } from "./pages/customer/CustomerNotifications";
import { NotificationPreferences } from "./pages/customer/NotificationPreferences";

import "./index.css";

// ─── App Loading Screen ──────────────────────────────────────────────────────
function AppLoader() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
      <div className="w-10 h-10 rounded-full border-4 border-accent/20 border-t-accent animate-spin" />
      <p className="text-sm text-muted-foreground">Loading session...</p>
    </div>
  );
}

// ─── Routes wrapped with auth readiness gate ─────────────────────────────────
function AppRoutes() {
  const { isInitialized } = useAuthStore();

  // Block render until session restoration is complete to prevent login flash
  if (!isInitialized) return <AppLoader />;

  return (
    <Routes>
      {/* ADMIN ROUTES */}
      <Route element={<RoleGuard />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/dashboard" element={<Navigate to="/admin" replace />} />
          <Route path="/admin/products" element={<ProductList />} />
          <Route path="/admin/products/create" element={<ProductForm />} />
          <Route path="/admin/products/edit/:id" element={<ProductForm />} />
          <Route path="/admin/products/images/generate" element={<ImageGeneration />} />
          <Route path="/admin/products/:id" element={<ProductDetail />} />
          <Route path="/admin/categories" element={<CategoryList />} />
          <Route path="/admin/categories/create" element={<CategoryForm />} />
          <Route path="/admin/categories/edit/:id" element={<CategoryForm />} />
          <Route path="/admin/brands" element={<BrandList />} />
          <Route path="/admin/brands/create" element={<BrandForm />} />
          <Route path="/admin/brands/edit/:id" element={<BrandForm />} />
          <Route path="/admin/inventory" element={<InventoryList />} />
          <Route path="/admin/inventory/adjust/:id" element={<StockAdjust />} />
          <Route path="/admin/orders" element={<OrderList />} />
          <Route path="/admin/orders/:id" element={<OrderDetail />} />
          <Route path="/admin/customers" element={<CustomerList />} />
          <Route path="/admin/customers/:id" element={<CustomerDetail />} />
          <Route path="/admin/customers/:id/edit" element={<CustomerEdit />} />
          <Route path="/admin/coupons" element={<CouponList />} />
          <Route path="/admin/coupons/create" element={<CouponForm />} />
          <Route path="/admin/coupons/edit/:id" element={<CouponForm />} />
          <Route path="/admin/coupons/:id" element={<CouponDetail />} />
          <Route path="/admin/reviews" element={<ReviewList />} />
          <Route path="/admin/reviews/:id" element={<ReviewDetail />} />
          <Route path="/admin/notifications" element={<AdminNotifications />} />
          <Route path="/admin/rewards" element={<AdminLoyaltyDashboard />} />
          <Route path="/admin/banners" element={<BannerList />} />
          <Route path="/admin/banners/create" element={<BannerCreate />} />
          <Route path="/admin/banners/edit/:id" element={<BannerCreate />} />
          <Route path="/admin/settings" element={<Settings />} />
          <Route path="/admin/warehouses" element={<WarehouseList />} />
          <Route path="/admin/warehouses/:id" element={<WarehouseDetail />} />
          <Route path="/admin/fulfillment" element={<FulfillmentList />} />
          <Route path="/admin/inventory/transfers" element={<TransfersList />} />
          <Route path="/admin/inventory/receiving" element={<ReceivingList />} />
          
          <Route path="/admin/suppliers" element={<SupplierList />} />
          <Route path="/admin/suppliers/create" element={<SupplierForm />} />
          <Route path="/admin/suppliers/edit/:id" element={<SupplierForm />} />
          <Route path="/admin/suppliers/:id" element={<SupplierDetail />} />
          
          <Route path="/admin/purchase-orders" element={<PurchaseOrderList />} />
          <Route path="/admin/purchase-orders/create" element={<PurchaseOrderForm />} />
          <Route path="/admin/purchase-orders/:id" element={<PurchaseOrderDetail />} />

          <Route path="/admin/finance" element={<FinanceDashboard />} />
          <Route path="/admin/finance/accounts" element={<ChartOfAccounts />} />
          <Route path="/admin/finance/journal-entries" element={<JournalEntries />} />

          {/* Analytics */}
          <Route path="/admin/analytics" element={<AnalyticsOverview />} />
          <Route path="/admin/analytics/overview" element={<AnalyticsOverview />} />
          <Route path="/admin/analytics/sales" element={<SalesAnalytics />} />
          <Route path="/admin/analytics/products" element={<ProductAnalytics />} />
          <Route path="/admin/analytics/customers" element={<CustomerAnalytics />} />
          <Route path="/admin/analytics/inventory" element={<InventoryAnalytics />} />

          {/* Support */}
          <Route path="/admin/support" element={<SupportDashboard />} />
          <Route path="/admin/support/dashboard" element={<SupportDashboard />} />
          <Route path="/admin/support/tickets" element={<AdminTicketList />} />
          <Route path="/admin/support/tickets/:id" element={<AdminTicketDetail />} />

          <Route path="/admin/tax" element={<TaxDashboard />} />
          <Route path="/admin/tax/rates" element={<TaxRatesList />} />
          <Route path="/admin/tax/hsn" element={<HsnSacList />} />
          <Route path="/admin/tax/invoices" element={<InvoiceList />} />
          <Route path="/admin/tax/credit-notes" element={<CreditNoteList />} />
          <Route path="/admin/system/data-health" element={<DataHealth />} />
        </Route>
      </Route>

      {/* PUBLIC / CUSTOMER ROUTES */}
      <Route path="*" element={
        <div className="min-h-screen flex flex-col bg-background font-sans antialiased text-foreground selection:bg-accent/20">
          <Header />
          <main className="flex-1 w-full">
            <Routes>
              {/* Public */}
              <Route path="/" element={<Home />} />
              <Route path="/products" element={<Products />} />
              <Route path="/deals" element={<Products isDeals={true} />} />
              <Route path="/category/:category" element={<Products />} />
              <Route path="/product/:slug" element={<ProductDetails />} />
              <Route path="/brands" element={<BrandsPage />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/wishlist" element={<Wishlist />} />

              {/* Auth */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/verify-email" element={<VerifyEmail />} />

              {/* Checkout (Public / Guest accessible) */}
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/checkout/payment-failed" element={<PaymentFailed />} />
              <Route path="/order-success/:orderNumber" element={<OrderSuccess />} />

              {/* Protected Account */}
              <Route element={<ProtectedRoute />}>
                <Route element={<AccountLayout />}>
                  <Route path="/account" element={<Dashboard />} />
                  <Route path="/account/orders" element={<Orders />} />
                  <Route path="/account/orders/:id" element={<OrderDetails />} />
                  <Route path="/account/orders/:id/tracking" element={<OrderTracking />} />
                  <Route path="/account/wishlist" element={<Navigate to="/wishlist" replace />} />
                  <Route path="/account/addresses" element={<Addresses />} />
                  <Route path="/account/profile" element={<Profile />} />
                  <Route path="/account/security" element={<Security />} />
                  <Route path="/account/rewards" element={<Rewards />} />
                  <Route path="/account/returns" element={<Returns />} />
                  <Route path="/account/loyalty/history" element={<PointsHistory />} />
                  <Route path="/account/support" element={<CustomerTickets />} />
                  <Route path="/account/support/tickets" element={<CustomerTickets />} />
                  <Route path="/account/support/tickets/:id" element={<CustomerTicketDetail />} />
                  <Route path="/account/support/create" element={<CreateTicket />} />
                  <Route path="/account/reviews" element={<CustomerReviews />} />
                  <Route path="/account/notifications" element={<CustomerNotifications />} />
                  <Route path="/account/settings/notifications" element={<NotificationPreferences />} />
                </Route>
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </div>
      } />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <WishlistProvider>
        <CartProvider>
          <ErrorBoundary>
            <Router>
              <ScrollToTop />
              <AppRoutes />
            </Router>
          </ErrorBoundary>
        </CartProvider>
      </WishlistProvider>
    </AuthProvider>
  );
}

export default App;

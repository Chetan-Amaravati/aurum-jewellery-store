import { lazy, Suspense } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AdminRoute from './components/AdminRoute'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { FeedbackProvider } from './context/FeedbackContext'
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'))
const CartPage = lazy(() => import('./pages/customer/CartPage'))
const CheckoutPage = lazy(() => import('./pages/customer/CheckoutPage'))
const HomePage = lazy(() => import('./pages/customer/HomePage'))
const LoginPage = lazy(() => import('./pages/customer/LoginPage'))
const OrderDetailPage = lazy(() => import('./pages/customer/OrderDetailPage'))
const OrdersPage = lazy(() => import('./pages/customer/OrdersPage'))
const ProductDetailPage = lazy(() => import('./pages/customer/ProductDetailPage'))
const ProductsPage = lazy(() => import('./pages/customer/ProductsPage'))
const RegisterPage = lazy(() => import('./pages/customer/RegisterPage'))
const WishlistPage = lazy(() => import('./pages/customer/WishlistPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
const ForgotPasswordPage = lazy(() => import('./pages/customer/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('./pages/customer/ResetPasswordPage'))
const PolicyPage = lazy(() => import('./pages/PolicyPage'))
const AddressesPage = lazy(() => import('./pages/customer/AddressesPage'))
const ProfilePage = lazy(() => import('./pages/customer/ProfilePage'))
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false },
  },
})

function RouteFallback() {
  return <div className="mx-auto max-w-6xl p-6" role="status">Loading page...</div>
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <FeedbackProvider>
          <div className="min-h-screen flex flex-col bg-ivory text-neutral-900">
            <Navbar />
            <main className="flex-1">
              <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/products/:id" element={<ProductDetailPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/policies/:policy" element={<PolicyPage />} />
                <Route path="/addresses" element={<ProtectedRoute><AddressesPage /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

                <Route
                  path="/wishlist"
                  element={<WishlistPage />}
                />
                <Route
                  path="/cart"
                  element={<CartPage />}
                />
                <Route
                  path="/checkout"
                  element={
                    <ProtectedRoute>
                      <CheckoutPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/orders"
                  element={
                    <ProtectedRoute>
                      <OrdersPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/orders/:id"
                  element={
                    <ProtectedRoute>
                      <OrderDetailPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminDashboardPage />
                    </AdminRoute>
                  }
                />

                <Route path="*" element={<NotFoundPage />} />
              </Routes>
              </Suspense>
            </main>
            <Footer />
          </div>
          </FeedbackProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App

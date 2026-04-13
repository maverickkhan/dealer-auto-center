import { Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ListingPage } from './pages/ListingPage'
import { FormPage } from './pages/FormPage'
import { SignInPage } from './pages/SignInPage'
import { ProductsProvider } from './context/ProductsContext'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/inventory" replace />} />
        <Route
          path="/inventory"
          element={
            <ProductsProvider>
              <ListingPage />
            </ProductsProvider>
          }
        />
        <Route path="/signin" element={<SignInPage />} />
        <Route path="/signup" element={<FormPage />} />
        <Route path="*" element={<Navigate to="/inventory" replace />} />
      </Routes>
    </Layout>
  )
}

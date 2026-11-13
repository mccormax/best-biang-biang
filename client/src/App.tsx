import { BrowserRouter, Route, Routes } from 'react-router';
import { DishesProvider } from './components/DishesProvider';
import { NotFoundPage } from './components/PageLayout';
import { DishPage } from './pages/DishPage';
import { HomePage } from './pages/HomePage';
import { OfferingPage } from './pages/OfferingPage';
import { ReviewPage } from './pages/ReviewPage';

/** The screens in UI.md §2, by URL. */
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/dishes/:dishId" element={<DishPage />} />
      <Route
        path="/dishes/:dishId/restaurants/:restaurantId/review"
        element={<ReviewPage />}
      />
      <Route path="/offerings/:offeringId" element={<OfferingPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <DishesProvider>
        <AppRoutes />
      </DishesProvider>
    </BrowserRouter>
  );
}

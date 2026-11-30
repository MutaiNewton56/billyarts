import { Routes, Route, Navigate } from 'react-router-dom';
import SiteLayout from './components/layout/SiteLayout.jsx';
import Home from './pages/Home.jsx';
import Pricing from './pages/Pricing.jsx';
import Commission from './pages/Commission.jsx';
import Booking from './pages/Booking.jsx';
import Login from './pages/Login.jsx';
import Account from './pages/Account.jsx';
import NotFound from './pages/NotFound.jsx';
import StudioLayout from './pages/studio/StudioLayout.jsx';
import Overview from './pages/studio/Overview.jsx';
import Requests from './pages/studio/Requests.jsx';
import StudioCalendar from './pages/studio/StudioCalendar.jsx';
import GalleryManager from './pages/studio/GalleryManager.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<Home />} />
        <Route path="pricing" element={<Pricing />} />
        <Route path="commission" element={<Commission />} />
        <Route path="booking" element={<Booking />} />
        <Route path="account" element={<Account />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="login" element={<Login />} />

      {/* Billy's dashboard */}
      <Route path="studio" element={<StudioLayout />}>
        <Route index element={<Overview />} />
        <Route path="commissions" element={<Requests type="commission" key="commission" />} />
        <Route path="bookings" element={<Requests type="booking" key="booking" />} />
        <Route path="calendar" element={<StudioCalendar />} />
        <Route path="gallery" element={<GalleryManager />} />
      </Route>

      {/* Old .html addresses from the first version of the site */}
      <Route path="commission.html" element={<Navigate to="/commission" replace />} />
      <Route path="booking.html" element={<Navigate to="/booking" replace />} />
      <Route path="pricing.html" element={<Navigate to="/pricing" replace />} />
      <Route path="admin.html" element={<Navigate to="/studio" replace />} />
    </Routes>
  );
}

import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { trackPageView } from './lib/analytics';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import PublicOnlyRoute from './components/PublicOnlyRoute';
import AppShell from './components/AppShell';
import { SwapDemoProvider } from './state/SwapDemo';
import { DemoWalletProvider } from './state/DemoWallet';

import Home from './pages/Home';
import ExchangeRates from './pages/ExchangeRates';
import Help from './pages/Help';
import Solutions from './pages/Solutions';
import HowItWorks from './pages/HowItWorks';
import About from './pages/About';
import Partners from './pages/Partners';
import Demo, { DemoReceiptPage } from './pages/Demo';
import TransferReceipt from './pages/TransferReceipt';
import Login from './pages/Login';
import Register from './pages/Register';
import Verify from './pages/Verify';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import SendMoney from './pages/SendMoney';
import TransferDetail from './pages/TransferDetail';
import TransferPay from './pages/TransferPay';
import ReceivedDetail from './pages/ReceivedDetail';
import ReceiveMoney from './pages/ReceiveMoney';
import Wallet from './pages/Wallet';
import Swap from './pages/Swap';
import History from './pages/History';
import Recipients from './pages/Recipients';
import LinkedAccounts from './pages/LinkedAccounts';
import AddPayoutMethod from './pages/AddPayoutMethod';
import AddPaymentSource from './pages/AddPaymentSource';
import Profile from './pages/Profile';

// Sends a GA4 page_view on every SPA route change.
const AnalyticsTracker = () => {
  const location = useLocation();
  useEffect(() => {
    trackPageView(`${location.pathname}${location.search}`);
  }, [location.pathname, location.search]);
  return null;
};

function App() {
  return (
    <SwapDemoProvider>
      <DemoWalletProvider>
      <AnalyticsTracker />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="rates" element={<ExchangeRates />} />
          <Route path="help" element={<Help />} />
          <Route path="solutions" element={<Solutions />} />
          <Route path="how-it-works" element={<HowItWorks />} />
          <Route path="about" element={<About />} />
          <Route path="partners" element={<Partners />} />
          <Route path="demo" element={<Demo />} />
          <Route path="demo/receipt/:id" element={<DemoReceiptPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="send" element={<SendMoney />} />
              <Route path="transfers/:id" element={<TransferDetail />} />
              <Route path="transfers/:id/pay" element={<TransferPay />} />
              <Route path="transfers/:id/receipt" element={<TransferReceipt />} />
              <Route path="received/:id" element={<ReceivedDetail />} />
              <Route path="receive" element={<ReceiveMoney />} />
              <Route path="wallet" element={<Wallet />} />
              <Route path="wallet/swap" element={<Swap />} />
              <Route path="history" element={<History />} />
              <Route path="recipients" element={<Recipients />} />
              <Route path="linked-accounts" element={<LinkedAccounts />} />
              <Route path="linked-accounts/payout/new" element={<AddPayoutMethod />} />
              <Route path="linked-accounts/source/new" element={<AddPaymentSource />} />
              <Route path="profile" element={<Profile />} />
            </Route>
          </Route>

          <Route element={<PublicOnlyRoute />}>
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="verify" element={<Verify />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      </DemoWalletProvider>
    </SwapDemoProvider>
  );
}

export default App;

import { useEffect } from 'react';
import { useRoute } from './router.js';
import AppLayout from '../components/layout/AppLayout.jsx';
import { NotFound } from '../components/common/UI.jsx';
import DashboardPage from '../features/dashboard/DashboardPage.jsx';
import GuidePage from '../features/dashboard/GuidePage.jsx';
import LoginPage from '../features/auth/LoginPage.jsx';
import MyPage from '../features/auth/MyPage.jsx';
import ItemListPage from '../features/items/ItemListPage.jsx';
import ItemDetailPage from '../features/items/ItemDetailPage.jsx';
import ItemFormPage from '../features/items/ItemFormPage.jsx';
import MapPage from '../features/map/MapPage.jsx';
import StoragePage from '../features/storage/StoragePage.jsx';
import ReturnRequestPage from '../features/returns/ReturnRequestPage.jsx';
import InquiriesPage from '../features/inquiries/InquiriesPage.jsx';
import AdminPage from '../features/admin/AdminPage.jsx';
export default function App() {
  const { route, path, params } = useRoute();
  const [, section, id] = path.split('/');
  useEffect(() => {
    document.title = '내 물건을 찾아줘 · 캠퍼스 커뮤니티';
  }, [path]);
  let page;
  if (path === '/') page = <DashboardPage />;
  else if (section === 'items' && ['all', 'lost', 'found'].includes(id))
    page = <ItemListPage key={route} type={id} params={params} />;
  else if (section === 'item') page = <ItemDetailPage id={id} />;
  else if (section === 'register' && ['lost', 'found'].includes(id))
    page = <ItemFormPage key={path} type={id} />;
  else if (section === 'edit') page = <ItemFormPage key={path} id={id} />;
  else if (section === 'request') page = <ReturnRequestPage key={path} id={id} />;
  else if (path === '/login') page = <LoginPage key={path} />;
  else if (path === '/signup') page = <LoginPage key={path} signup />;
  else if (path === '/admin/login') page = <LoginPage key={path} admin />;
  else if (path === '/my') page = <MyPage />;
  else if (path === '/map') page = <MapPage />;
  else if (path === '/storage') page = <StoragePage />;
  else if (path === '/inquiries') page = <InquiriesPage />;
  else if (path === '/admin') page = <AdminPage />;
  else if (path === '/guide') page = <GuidePage />;
  else page = <NotFound />;
  return <AppLayout path={path}>{page}</AppLayout>;
}

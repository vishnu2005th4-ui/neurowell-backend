import { Outlet } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout';
import './components/layout/layout.css';

export default function App() {
  return (
    <MainLayout>
      <Outlet />
    </MainLayout>
  );
}

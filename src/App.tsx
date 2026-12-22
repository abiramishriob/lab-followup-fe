import { Navigate, Route, Routes } from 'react-router';
import { Shell } from './components/Shell';
import { ItemDetailPage } from './pages/ItemDetailPage';
import { LoadPage } from './pages/LoadPage';
import { WorklistPage } from './pages/WorklistPage';

/** Load, Worklist and Item detail inside the shell; `/` opens the Worklist (BR6.2). */
export function App() {
  return (
    <Routes>
      <Route element={<Shell />}>
        <Route index element={<Navigate to="/worklist" replace />} />
        <Route path="/load" element={<LoadPage />} />
        <Route path="/worklist" element={<WorklistPage />} />
        <Route path="/worklist/:resultId" element={<ItemDetailPage />} />
        <Route path="*" element={<Navigate to="/worklist" replace />} />
      </Route>
    </Routes>
  );
}

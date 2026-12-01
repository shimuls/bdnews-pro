import { Route, Routes } from "react-router-dom";
import HomePage from "./pages/Home";
import ArticlePage from "./pages/Article";
import CmsPage from "./pages/Cms";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/news/:slug" element={<ArticlePage />} />
      <Route path="/cms" element={<CmsPage />} />
      <Route path="*" element={<main className="wrap"><p className="apierror">এই পাতাটি পাওয়া যায়নি।</p></main>} />
    </Routes>
  );
}

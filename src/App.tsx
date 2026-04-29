import { Route, Routes } from "react-router-dom";
import { useState } from "react";
import { AuthProvider } from "./auth/AuthContext";
import TopNav from "./components/TopNav";
import Hero from "./components/Hero";
import Sidebar from "./components/Sidebar";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import ArchivePage from "./pages/ArchivePage";
import AboutPage from "./pages/AboutPage";
import FriendPage from "./pages/FriendPage";
import PostPage from "./pages/PostPage";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminLoginPage from "./pages/admin/AdminLoginPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminPostEdit from "./pages/admin/AdminPostEdit";
import AdminComments from "./pages/admin/AdminComments";
import layout from "./styles/layout.module.css";

function PublicShell() {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  return (
    <div className={layout.shell}>
      <TopNav />
      <Hero />

      <div className={layout.content}>
        <div className={layout.layout}>
          <div className={layout.side}>
            <Sidebar
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              selectedTag={selectedTag}
              onSelectTag={setSelectedTag}
            />
          </div>

          <main className={layout.main}>
            <Routes>
              <Route
                path="/"
                element={
                  <HomePage
                    selectedDate={selectedDate}
                    selectedTag={selectedTag}
                    onClearDate={() => setSelectedDate(null)}
                    onClearTag={() => setSelectedTag(null)}
                  />
                }
              />
              <Route
                path="/archive"
                element={
                  <ArchivePage
                    selectedDate={selectedDate}
                    selectedTag={selectedTag}
                    onSelectDate={setSelectedDate}
                    onSelectTag={setSelectedTag}
                  />
                }
              />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/friend" element={<FriendPage />} />
              <Route path="/post/:slug" element={<PostPage />} />
            </Routes>
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="posts/new" element={<AdminPostEdit />} />
          <Route path="posts/:id/edit" element={<AdminPostEdit />} />
          <Route path="comments" element={<AdminComments />} />
        </Route>
        <Route path="*" element={<PublicShell />} />
      </Routes>
    </AuthProvider>
  );
}

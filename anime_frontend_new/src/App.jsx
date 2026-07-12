
import React, { useState, useEffect } from 'react';
import API from './services/api';
import { storyService } from './services/storyService';

function App() {
  // Quản lý Tab hiện tại của Admin: 'dashboard' | 'stories' | 'chapters' | 'genres'
  const [activeTab, setActiveTab] = useState('dashboard');

  // ==========================================
  // 1. STATES TRUYỆN (STORIES)
  // ==========================================
  const [stories, setStories] = useState([]);
  const [loadingStories, setLoadingStories] = useState(false);
  const [searchStoryQuery, setSearchStoryQuery] = useState('');

  // States Modal Thêm/Sửa Truyện (Bổ sung content/description và cover_image)
  const [isStoryModalOpen, setIsStoryModalOpen] = useState(false);
  const [editingStory, setEditingStory] = useState(null);
  const [storyForm, setStoryForm] = useState({
    title: "",
    author: "",
    status: "ONGOING",
    summary: "",
    coverImage: "",
    genreIds: []
  });

  // ==========================================
  // 2. STATES CHƯƠNG TRUYỆN (CHAPTERS)
  // ==========================================
  const [chapters, setChapters] = useState([]);
  const [loadingChapters, setLoadingChapters] = useState(true);
  const [storyId, setStoryId] = useState(5);
  const [inputId, setInputId] = useState("5");

  // States Modal Thêm/Sửa Chương
  const [isChapterModalOpen, setIsChapterModalOpen] = useState(false);
  const [editingChapter, setEditingChapter] = useState(null);
  const [chapterForm, setChapterForm] = useState({ chapterNumber: '', title: '', content: '' });

  // ==========================================
  // 3. STATES THỂ LOẠI (GENRES)
  // ==========================================
  const [genres, setGenres] = useState([]);
  const [loadingGenres, setLoadingGenres] = useState(false);

  // States Modal Thêm/Sửa Thể Loại
  const [isGenreModalOpen, setIsGenreModalOpen] = useState(false);
  const [editingGenre, setEditingGenre] = useState(null);
  const [genreForm, setGenreForm] = useState({ name: '', description: '' });

  // ==========================================
  // EFFECT TẢI DỮ LIỆU TỰ ĐỘNG
  // ==========================================
  const fetchStories = async () => {
    try {
      setLoadingStories(true);
      const response = await API.get("/stories");
      if (Array.isArray(response.data)) {
        setStories(response.data);
      } else if (response.data && Array.isArray(response.data.stories)) {
        setStories(response.data.stories);
      } else {
        setStories([]);
      }
    } catch (error) {
      console.error("Lỗi load danh sách truyện:", error);
      setStories([]);
    } finally {
      setLoadingStories(false);
    }
  };

  const fetchGenres = async () => {
    try {
      setLoadingGenres(true);
      const response = await API.get("/genres");
      if (Array.isArray(response.data)) {
        setGenres(response.data);
      } else if (response.data && Array.isArray(response.data.genres)) {
        setGenres(response.data.genres);
      } else {
        setGenres([]);
      }
    } catch (error) {
      console.error("Lỗi load thể loại:", error);
      setGenres([]);
    } finally {
      setLoadingGenres(false);
    }
  };

  const fetchChapters = async () => {
    try {
      setLoadingChapters(true);
      const response = await API.get(`/stories/${storyId}/chapters`);
      if (Array.isArray(response.data)) {
        setChapters(response.data);
      } else if (response.data && Array.isArray(response.data.chapters)) {
        setChapters(response.data.chapters);
      } else {
        setChapters([]);
      }
    } catch (error) {
      console.error("Lỗi load danh sách chương:", error);
      setChapters([]);
    } finally {
      setLoadingChapters(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'stories' || activeTab === 'dashboard') fetchStories();
    if (activeTab === 'genres' || activeTab === 'dashboard') fetchGenres();
  }, [activeTab]);

  useEffect(() => {
    if (storyId && activeTab === 'chapters') fetchChapters();
  }, [storyId, activeTab]);

  // ==========================================
  // LOGIC XỬ LÝ TRUYỆN (GIAI ĐOẠN 1)
  // ==========================================
  const openStoryModal = (story = null) => {
    if (story) {
      setEditingStory(story);

      setStoryForm({
        title: story.title || "",
        author: story.author || "",
        status: story.status || "ONGOING",
        summary: story.summary || "",
        coverImage: story.coverImage || "",
        genreIds: story.genres
          ? story.genres.map(g => g.id)
          : []
      });
    } else {
      setEditingStory(null);

      setStoryForm({
        title: "",
        author: "",
        status: "ONGOING",
        summary: "",
        coverImage: "",
        genreIds: []
      });
    }

    setIsStoryModalOpen(true);
  };

  const handleSaveStory = async (e) => {
    e.preventDefault();
    if (!storyForm.title.trim()) return alert("Tên truyện không được để trống!");

    try {
      if (editingStory) {
        const id = editingStory.id || editingStory.storyId;
        // Đổi từ API.put sang storyService.updateStory
        await storyService.updateStory(id, storyForm);
        alert("Cập nhật truyện thành công!");
      } else {
        // Đổi từ API.post sang storyService.createStory
        await storyService.createStory(storyForm);
        alert("Thêm truyện mới thành công!"); // Bạn có thể sửa thành "Thêm truyện thành công!" nếu muốn giống hoàn toàn mẫu
      }

      setIsStoryModalOpen(false);
      fetchStories();
    } catch (error) {
      alert("Thao tác thất bại! Vui lòng thử lại.");
    }
  };

  const handleDeleteStory = async (id, title) => {
    if (window.confirm(`Ông có chắc chắn muốn XÓA truyện: "${title}" không?`)) {
      try {
        await storyService.deleteStory(id);
        setStories(stories.filter(s => (s.id || s.storyId) !== id));
        alert("Đã xóa truyện thành công!");
      } catch (error) {
        alert("Xóa truyện thất bại!");
      }
    }
  };

  const filteredStories = stories.filter(s =>
    (s.title || '').toLowerCase().includes(searchStoryQuery.toLowerCase()) ||
    (s.author || '').toLowerCase().includes(searchStoryQuery.toLowerCase())
  );

  // ==========================================
  // LOGIC XỬ LÝ CHƯƠNG (GIAI ĐOẠN 2)
  // ==========================================
  const openChapterModal = (chapter = null) => {
    if (chapter) {
      setEditingChapter(chapter);
      setChapterForm({
        chapterNumber: chapter.chapterNumber !== undefined ? chapter.chapterNumber : (chapter.chapterNumber || ''),
        title: chapter.title || chapter.chapterTitle || '',
        content: chapter.content || ''
      });
    } else {
      setEditingChapter(null);
      const nextNum = chapters.length > 0 ? Math.max(...chapters.map(c => c.chapterNumber || c.chapterNumber || 0)) + 1 : 1;
      setChapterForm({ chapterNumber: nextNum, title: '', content: '' });
    }
    setIsChapterModalOpen(true);
  };

  const handleSaveChapter = async (e) => {
    e.preventDefault();
    if (!String(chapterForm.chapterNumber).trim() || !chapterForm.title.trim()) {
      return alert("Vui lòng điền đầy đủ số chương và tiêu đề!");
    }
    try {
      if (editingChapter) {
        const currentChapterId = editingChapter.chapterId || editingChapter.id;
        await storyService.updateChapter(currentChapterId, chapterForm);
        alert("Cập nhật chương thành công!");
      } else {
        await API.post(`/stories/${storyId}/chapters`, chapterForm);
        alert("Thêm chương mới thành công!");
      }
      setIsChapterModalOpen(false);
      fetchChapters();
    } catch (error) {
      alert("Thao tác thất bại!");
    }
  };

  const handleDeleteChapter = async (chapterId, chapterNum) => {
    if (window.confirm(`Ông có chắc chắn muốn XÓA Chương ${chapterNum}?`)) {
      try {
        await storyService.deleteChapter(chapterId);
        setChapters(chapters.filter(chap => (chap.chapterId || chap.id) !== chapterId));
        alert(`Đã xóa Chương ${chapterNum}!`);
      } catch (error) {
        alert("Xóa thất bại!");
      }
    }
  };

  // ==========================================
  // LOGIC XỬ LÝ THỂ LOẠI (GIAI ĐOẠN 3)
  // ==========================================
  const openGenreModal = (genre = null) => {
    if (genre) {
      setEditingGenre(genre);
      setGenreForm({ name: genre.name || '', description: genre.description || '' });
    } else {
      setEditingGenre(null);
      setGenreForm({ name: '', description: '' });
    }
    setIsGenreModalOpen(true);
  };

  const handleSaveGenre = async (e) => {
    e.preventDefault();
    if (!genreForm.name.trim()) return alert("Tên thể loại không được trống!");
    try {
      if (editingGenre) {
        const id = editingGenre.id || editingGenre.genreId;
        await API.put(`/genres/${id}`, genreForm);
        alert("Cập nhật thể loại thành công!");
      } else {
        await API.post(`/genres`, genreForm);
        alert("Thêm thể loại thành công!");
      }
      setIsGenreModalOpen(false);
      fetchGenres();
    } catch (error) {
      alert("Thao tác thất bại!");
    }
  };

  const handleDeleteGenre = async (id, name) => {
    if (window.confirm(`Xóa danh mục thể loại: "${name}"?`)) {
      try {
        await API.delete(`/genres/${id}`);
        setGenres(genres.filter(g => (g.id || g.genreId) !== id));
        alert("Xóa thành công!");
      } catch (error) {
        alert("Xóa thất bại!");
      }
    }
  };

  // ==========================================
  // DASHBOARD CALCULATIONS (GIAI ĐOẠN 4)
  // ==========================================
  const totalViews = stories.reduce((acc, curr) => acc + (curr.viewCount || curr.view_count || 0), 0);
  const topStories = [...stories]
    .sort((a, b) => (b.viewCount || b.view_count || 0) - (a.viewCount || a.view_count || 0))
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-gray-950 text-white flex">

      {/* SIDEBAR */}
      <aside className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col justify-between">
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-8">
            <span className="text-2xl">👑</span>
            <h2 className="text-lg font-black text-amber-400 tracking-wider uppercase">Anime Admin</h2>
          </div>
          <nav className="space-y-2">
            <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-bold transition ${activeTab === 'dashboard' ? 'bg-amber-500 text-gray-900' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
              <span>📊</span> <span>Tổng Quan Thống Kê</span>
            </button>
            <button onClick={() => setActiveTab('stories')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-bold transition ${activeTab === 'stories' ? 'bg-amber-500 text-gray-900' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
              <span>📚</span> <span>Quản Lý Truyện</span>
            </button>
            <button onClick={() => setActiveTab('chapters')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-bold transition ${activeTab === 'chapters' ? 'bg-amber-500 text-gray-900' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
              <span>📖</span> <span>Quản Lý Chương</span>
            </button>
            <button onClick={() => setActiveTab('genres')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-bold transition ${activeTab === 'genres' ? 'bg-amber-500 text-gray-900' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
              <span>🏷️</span> <span>Quản Lý Thể Loại</span>
            </button>
          </nav>
        </div>
        <div className="p-6 border-t border-gray-800 text-xs text-gray-500 text-center">PTIT Project © 2026</div>
      </aside>

      {/* AREA NỘI DUNG CHÍNH */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="flex justify-between items-center mb-8 border-b border-gray-800 pb-4">
          <div>
            <h1 className="text-3xl font-black text-amber-400 tracking-wide uppercase">
              {activeTab === 'dashboard' && "Bảng Điều Khiển Tổng Quan"}
              {activeTab === 'stories' && "Quản Lý Danh Sách Truyện"}
              {activeTab === 'chapters' && "Quản Lý Chương Truyện"}
              {activeTab === 'genres' && "Quản Lý Danh Mục Thể Loại"}
            </h1>
            <p className="text-gray-400 text-sm mt-1">Hệ thống quản trị nội dung website đọc truyện</p>
          </div>
        </div>

        {/* TAB 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-800 border border-gray-700 p-6 rounded-xl flex items-center justify-between shadow-lg">
                <div>
                  <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Tổng Số Truyện</p>
                  <h3 className="text-3xl font-black text-amber-400 mt-2">{stories.length}</h3>
                </div>
                <span className="text-4xl bg-gray-900/50 p-3 rounded-xl">📚</span>
              </div>
              <div className="bg-gray-800 border border-gray-700 p-6 rounded-xl flex items-center justify-between shadow-lg">
                <div>
                  <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Tổng Số Thể Loại</p>
                  <h3 className="text-3xl font-black text-blue-400 mt-2">{genres.length}</h3>
                </div>
                <span className="text-4xl bg-gray-900/50 p-3 rounded-xl">🏷️</span>
              </div>
              <div className="bg-gray-800 border border-gray-700 p-6 rounded-xl flex items-center justify-between shadow-lg">
                <div>
                  <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Lượt Đọc Hệ Thống</p>
                  <h3 className="text-3xl font-black text-green-400 mt-2">{totalViews.toLocaleString()}</h3>
                </div>
                <span className="text-4xl bg-gray-900/50 p-3 rounded-xl">👁️</span>
              </div>
            </div>

            {/* Top 5 truyện nhiều view */}
            <div className="bg-gray-800 border border-gray-700 p-6 rounded-xl">
              <h3 className="text-lg font-bold text-amber-400 mb-4">🔥 Top 5 Truyện Nhiều Lượt Xem Nhất</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-gray-400 border-b border-gray-700 text-sm">
                      <th className="pb-3 w-16">Hạng</th>
                      <th className="pb-3">Tên truyện</th>
                      <th className="pb-3">Tác giả</th>
                      <th className="pb-3 text-right">Lượt đọc</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700/40 text-sm">
                    {topStories.map((s, idx) => (
                      <tr key={s.id || s.storyId} className="hover:bg-gray-750/30">
                        <td className="py-3 font-bold text-amber-500">#{idx + 1}</td>
                        <td className="py-3 font-semibold">{s.title}</td>
                        <td className="py-3 text-gray-400">{s.author || 'Ẩn danh'}</td>
                        <td className="py-3 text-right text-green-400 font-mono">{(s.viewCount || s.view_count || 0).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
        {/* TAB 2: QUẢN LÝ TRUYỆN */}
        {activeTab === 'stories' && (
          <div className="bg-gray-800 rounded-xl shadow-2xl border border-gray-700 p-6">
            <div className="flex flex-col md:flex-row justify-between gap-4 items-center mb-6">
              <div className="w-full md:w-72 relative">
                <input
                  type="text"
                  placeholder="🔍 Tìm tên truyện, tác giả..."
                  value={searchStoryQuery}
                  onChange={(e) => setSearchStoryQuery(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-amber-400"
                />
              </div>
              <button onClick={() => openStoryModal()} className="w-full md:w-auto bg-amber-500 hover:bg-amber-600 text-gray-900 text-xs font-bold px-4 py-2.5 rounded-lg transition shadow-md">
                + Thêm Truyện Mới
              </button>
            </div>

            {loadingStories ? (
              <div className="p-12 text-center text-amber-400 font-bold animate-pulse">Đang tải danh sách truyện...</div>
            ) : filteredStories.length === 0 ? (
              <div className="p-12 text-center text-gray-400">Không tìm thấy truyện phù hợp!</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-700/50 text-amber-400 font-bold text-sm border-b border-gray-700">
                      <th className="p-4 w-20">Ảnh bìa</th>
                      <th className="p-4 w-16">ID</th>
                      <th className="p-4">Tên Truyện</th>
                      <th className="p-4">Tác Giả</th>
                      <th className="p-4">Tóm tắt / Nội dung chính</th>
                      <th className="p-4 text-center">Lượt Xem</th>
                      <th className="p-4 text-center">Trạng Thái</th>
                      <th className="p-4 text-center w-36">Hành Động</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700/50">
                    {filteredStories.map(s => {
                      const currentStoryId = s.id || s.storyId;
                      const viewCount = s.viewCount !== undefined ? s.viewCount : (s.view_count || 0);
                      const status = s.status || "ONGOING";
                      const imgUrl =
                        s.coverImage ||
                        "https://placehold.co/150x200/111827/FBBF24?text=No+Cover";
                      const desc =
                        s.summary ||
                        "Chưa có tóm tắt";

                      return (
                        <tr key={currentStoryId} className="hover:bg-gray-750/50 transition">
                          <td className="p-4">
                            <img src={imgUrl} alt="Cover" className="w-12 h-16 object-cover rounded border border-gray-700 shadow" onError={(e) => { e.target.src = "https://placehold.co/150x200/111827/FBBF24?text=Error"; }} />
                          </td>
                          <td className="p-4 font-mono text-gray-400">#{currentStoryId}</td>
                          <td className="p-4 font-bold text-gray-200">{s.title || "Chưa đặt tên"}</td>
                          <td className="p-4 text-gray-400 text-sm">{s.author || "Ẩn danh"}</td>
                          <td className="p-4 text-gray-400 text-xs max-w-xs truncate" title={desc}>{desc}</td>
                          <td className="p-4 text-center font-mono text-sm text-amber-500">{viewCount.toLocaleString()}</td>
                          <td className="p-4 text-center">
                            <span className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase ${status === 'ONGOING' ? 'bg-green-950/80 text-green-400 border border-green-900' : 'bg-blue-950/80 text-blue-400 border border-blue-900'}`}>
                              {status}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <button onClick={() => openStoryModal(s)} className="text-blue-400 hover:underline mr-4 text-xs font-bold">Sửa</button>
                            <button onClick={() => handleDeleteStory(currentStoryId, s.title)} className="text-red-400 hover:underline text-xs font-bold">Xóa</button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: QUẢN LÝ CHƯƠNG */}
        {activeTab === 'chapters' && (
          <div className="space-y-6">
            <div className="bg-gray-800 p-4 rounded-xl border border-gray-700 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center space-x-2">
                <span className="text-amber-400 text-sm font-bold">🎯 Bộ lọc:</span>
                <span className="bg-gray-900 text-white px-3 py-1 rounded-lg text-xs font-mono font-bold">Đang xem Truyện ID: #{storyId}</span>
              </div>
              <div className="flex items-center space-x-2">
                <form onSubmit={(e) => { e.preventDefault(); setStoryId(parseInt(inputId) || 5); }} className="flex items-center space-x-2">
                  <input type="number" value={inputId} onChange={(e) => setInputId(e.target.value)} className="w-20 bg-gray-900 border border-gray-600 rounded-lg px-2 py-1 text-center text-sm focus:outline-none focus:border-amber-400" />
                  <button type="submit" className="bg-gray-700 hover:bg-gray-600 text-amber-400 text-xs font-bold px-3 py-1.5 rounded-lg transition">Lọc</button>
                </form>
                <button onClick={() => openChapterModal()} className="bg-amber-500 hover:bg-amber-600 text-gray-900 text-xs font-bold px-3 py-1.5 rounded-lg transition">
                  + Thêm Chương Mới
                </button>
              </div>
            </div>

            <div className="bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-700">
              {loadingChapters ? (
                <div className="p-8 text-center text-amber-400 font-bold animate-pulse">Đang tải danh sách chương...</div>
              ) : chapters.length === 0 ? (
                <div className="p-8 text-center text-gray-400">Truyện ID #{storyId} này chưa có chương nào!</div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-700/50 text-amber-400 font-bold text-sm border-b border-gray-700">
                      <th className="p-4 w-20">ID</th>
                      <th className="p-4 w-28 text-center">Số Chương</th>
                      <th className="p-4">Tên Chương Truyện</th>
                      <th className="p-4 text-center w-48">Hành Động</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700/50">
                    {chapters.map((chap) => {
                      const currentChapterNumber = chap.chapterNumber !== undefined ? chap.chapterNumber : (chap.chapterNumber || 0);
                      const currentChapterId = chap.chapterId || chap.id;
                      return (
                        <tr key={currentChapterId} className="hover:bg-gray-750/50 transition">
                          <td className="p-4 font-mono text-gray-400">#{currentChapterId}</td>
                          <td className="p-4 text-center">
                            <span className="bg-gray-900 text-amber-400 text-xs px-2.5 py-1 rounded-full font-bold">Chương {currentChapterNumber}</span>
                          </td>
                          <td className="p-4 font-medium text-gray-200">{chap.title || chap.chapterTitle || "Chương không tiêu đề"}</td>
                          <td className="p-4 flex justify-center space-x-2">
                            <button onClick={() => openChapterModal(chap)} className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-1.5 rounded transition">Sửa</button>
                            <button onClick={() => handleDeleteChapter(currentChapterId, currentChapterNumber)} className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3 py-1.5 rounded transition">Xóa</button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: QUẢN LÝ THỂ LOẠI */}
        {activeTab === 'genres' && (
          <div className="bg-gray-800 rounded-xl shadow-2xl border border-gray-700 p-6">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-lg font-bold text-amber-400">Danh mục thể loại</h3>
              </div>
              <button onClick={() => openGenreModal()} className="bg-amber-500 hover:bg-amber-600 text-gray-900 text-xs font-bold px-4 py-2.5 rounded-lg transition shadow-md">
                + Thêm Thể Loại
              </button>
            </div>

            {loadingGenres ? (
              <div className="p-12 text-center text-amber-400 font-bold animate-pulse">Đang đồng bộ thể loại...</div>
            ) : genres.length === 0 ? (
              <div className="p-12 text-center text-gray-400">Chưa cấu hình thể loại nào!</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-700/50 text-amber-400 font-bold text-sm border-b border-gray-700">
                      <th className="p-4 w-20">ID</th>
                      <th className="p-4 w-52">Tên Thể Loại</th>
                      <th className="p-4">Mô Tả Chi Tiết</th>
                      <th className="p-4 text-center w-40">Hành Động</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700/50">
                    {genres.map(g => {
                      const currentGenreId = g.id || g.genreId;
                      return (
                        <tr key={currentGenreId} className="hover:bg-gray-750/50 transition">
                          <td className="p-4 font-mono text-gray-400">#{currentGenreId}</td>
                          <td className="p-4 font-bold text-amber-300 tracking-wide">{g.name}</td>
                          <td className="p-4 text-gray-300 text-sm">{g.description || "Chưa có mô tả"}</td>
                          <td className="p-4 text-center">
                            <button onClick={() => openGenreModal(g)} className="text-blue-400 hover:underline mr-4 text-xs font-bold">Sửa</button>
                            <button onClick={() => handleDeleteGenre(currentGenreId, g.name)} className="text-red-400 hover:underline text-xs font-bold">Xóa</button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ==========================================
          MODALS BỔ SUNG ĐỦ CRUD
         ========================================== */}

      {/* MODAL TRUYỆN - ĐÃ CÓ THỂ LOẠI + SỬA ĐẦY ĐỦ */}
      {isStoryModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 border border-gray-700 rounded-xl w-full max-w-lg p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
            <h3 className="text-xl font-bold text-amber-400 mb-4">
              {editingStory ? `✏️ Chỉnh sửa truyện #${editingStory.id || editingStory.storyId}` : '➕ Thêm truyện mới'}
            </h3>

            <form onSubmit={handleSaveStory} className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Tên truyện *</label>
                <input
                  type="text"
                  value={storyForm.title}
                  onChange={(e) => setStoryForm({ ...storyForm, title: e.target.value })}
                  className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Tác giả</label>
                <input
                  type="text"
                  value={storyForm.author}
                  onChange={(e) => setStoryForm({ ...storyForm, author: e.target.value })}
                  className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">URL Ảnh bìa</label>
                <input
                  type="text"
                  value={storyForm.coverImage}
                  onChange={(e) => setStoryForm({ ...storyForm, coverImage: e.target.value })}
                  placeholder="https://example.com/cover.jpg"
                  className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-400 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Tóm tắt truyện</label>
                <textarea
                  value={storyForm.summary}
                  onChange={(e) => setStoryForm({ ...storyForm, summary: e.target.value })}
                  rows="4"
                  placeholder="Nhập tóm tắt nội dung cốt truyện..."
                  className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-400 resize-none"
                />
              </div>

              {/* === PHẦN THỂ LOẠI === */}
              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-2">Thể loại</label>
                <div className="bg-gray-900 border border-gray-600 rounded-lg p-3 max-h-48 overflow-y-auto grid grid-cols-2 gap-2">
                  {genres.length === 0 ? (
                    <p className="text-gray-500 col-span-2 text-center py-4">Chưa có thể loại. Hãy tạo ở tab "Quản Lý Thể Loại" trước.</p>
                  ) : (
                    genres.map(genre => {
                      const gId = genre.id || genre.genreId;
                      return (
                        <label key={gId} className="flex items-center gap-2 cursor-pointer hover:bg-gray-800 p-1 rounded">
                          <input
                            type="checkbox"
                            checked={storyForm.genreIds.includes(gId)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setStoryForm(prev => ({
                                  ...prev,
                                  genreIds: [...prev.genreIds, gId]
                                }));
                              } else {
                                setStoryForm(prev => ({
                                  ...prev,
                                  genreIds: prev.genreIds.filter(id => id !== gId)
                                }));
                              }
                            }}
                            className="accent-amber-500"
                          />
                          <span className="text-sm">{genre.name}</span>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Trạng thái</label>
                  <select
                    value={storyForm.status}
                    onChange={(e) => setStoryForm({ ...storyForm, status: e.target.value })}
                    className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="ONGOING">ONGOING</option>
                    <option value="COMPLETED">COMPLETED</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Lượt xem ban đầu</label>
                  <input
                    type="number"
                    value={storyForm.viewCount || 0}
                    onChange={(e) => setStoryForm({ ...storyForm, viewCount: parseInt(e.target.value) || 0 })}
                    className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsStoryModalOpen(false)}
                  className="bg-gray-700 hover:bg-gray-600 px-5 py-2 rounded-lg text-sm font-bold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-600 text-gray-900 px-5 py-2 rounded-lg text-sm font-bold"
                >
                  {editingStory ? "Cập nhật" : "Thêm truyện"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CHƯƠNG TRUYỆN */}
      {isChapterModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 border border-gray-700 rounded-xl w-full max-w-lg p-6 shadow-2xl">
            <h3 className="text-xl font-bold text-amber-400 mb-4">
              {editingChapter ? `📝 Chỉnh Sửa Chương ${editingChapter?.chapterNumber || editingChapter?.chapterNumber}` : `➕ Thêm chương mới cho Truyện #${storyId}`}
            </h3>
            <form onSubmit={handleSaveChapter} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Số chương</label>
                <input type="number" value={chapterForm.chapterNumber} onChange={(e) => setChapterForm({ ...chapterForm, chapterNumber: e.target.value })} className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-400" required />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Tên chương truyện</label>
                <input type="text" value={chapterForm.title} onChange={(e) => setChapterForm({ ...chapterForm, title: e.target.value })} className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-400" required />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Nội dung chi tiết chương</label>
                <textarea value={chapterForm.content} onChange={(e) => setChapterForm({ ...chapterForm, content: e.target.value })} rows="6" className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-400 resize-none" />
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setIsChapterModalOpen(false)} className="bg-gray-700 hover:bg-gray-600 text-white font-bold px-4 py-2 rounded-lg text-sm">Hủy bỏ</button>
                <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-gray-900 font-bold px-4 py-2 rounded-lg text-sm">Lưu thay đổi</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL THỂ LOẠI */}
      {isGenreModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 border border-gray-700 rounded-xl w-full max-w-lg p-6 shadow-2xl">
            <h3 className="text-xl font-bold text-amber-400 mb-4">
              {editingGenre ? '✏️ Cập nhật danh mục' : '➕ Thêm Thể Loại Mới'}
            </h3>
            <form onSubmit={handleSaveGenre} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Tên thể loại</label>
                <input type="text" value={genreForm.name} onChange={(e) => setGenreForm({ ...genreForm, name: e.target.value })} className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-400" required />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Mô tả ngắn</label>
                <textarea value={genreForm.description} onChange={(e) => setGenreForm({ ...genreForm, description: e.target.value })} rows="3" className="w-full bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-400 resize-none" />
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setIsGenreModalOpen(false)} className="bg-gray-700 hover:bg-gray-600 text-white font-bold px-4 py-2 rounded-lg text-sm">Hủy</button>
                <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-gray-900 font-bold px-4 py-2 rounded-lg text-sm">Lưu cấu hình</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default App; 
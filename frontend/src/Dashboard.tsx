import {
  Search,
  Bell,
  Plus,
  LayoutDashboard,
  Images,
  Heart,
  Trash2,
  Settings,
  CloudUpload,
  Image as ImageIcon,
  MoreHorizontal,
  FolderOpen,
} from "lucide-react";

import "./App.css";

const galleryItems = [
  { id: 1, name: "Mountain Escape", category: "Nature", date: "Today", color: "gallery-purple", icon: "🏔️" },
  { id: 2, name: "Golden Sunset", category: "Photography", date: "Yesterday", color: "gallery-orange", icon: "🌅" },
  { id: 3, name: "Ocean Dreams", category: "Nature", date: "Dec 05, 2026", color: "gallery-blue", icon: "🌊" },
  { id: 4, name: "Creative Space", category: "Design", date: "Dec 04, 2026", color: "gallery-pink", icon: "🎨" },
  { id: 5, name: "Green Paradise", category: "Nature", date: "Dec 03, 2026", color: "gallery-green", icon: "🌿" },
  { id: 6, name: "City Lights", category: "Photography", date: "Dec 02, 2026", color: "gallery-dark", icon: "🌃" },
];

function Dashboard() {
  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Images size={23} /></div>
          <span>Pixora<span className="brand-dot">.</span></span>
        </div>

        <div className="sidebar-label">MENU</div>

        <nav className="sidebar-nav">
          <a className="nav-item active" href="#dashboard"><LayoutDashboard size={19} /><span>Dashboard</span></a>
          <a className="nav-item" href="#gallery"><Images size={19} /><span>My Gallery</span></a>
          <a className="nav-item" href="#favorites"><Heart size={19} /><span>Favorites</span></a>
          <a className="nav-item" href="#trash"><Trash2 size={19} /><span>Trash</span></a>
        </nav>

        <div className="sidebar-label storage-label">STORAGE</div>

        <div className="storage-card">
          <div className="storage-icon"><CloudUpload size={21} /></div>
          <p className="storage-title">Cloud Storage</p>
          <p className="storage-description">Your images, always safe.</p>
          <div className="storage-progress"><div /></div>
          <p className="storage-caption">Cloud storage connected</p>
        </div>

        <div className="sidebar-bottom">
          <a className="nav-item" href="#settings"><Settings size={19} /><span>Settings</span></a>
          <div className="user-profile">
            <div className="avatar">A</div>
            <div>
              <p className="user-name">My Account</p>
              <p className="user-email">Welcome to Pixora</p>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-divider">/</span>
            <strong>Dashboard</strong>
          </div>

          <div className="topbar-actions">
            <div className="search-box">
              <Search size={18} />
              <input placeholder="Search your images..." />
              <span className="search-shortcut">⌘ K</span>
            </div>
            <button className="notification-button" aria-label="Notifications"><Bell size={19} /><span /></button>
          </div>
        </header>

        <section className="welcome-section">
          <div>
            <p className="eyebrow">YOUR CREATIVE SPACE</p>
            <h1>Good to see you! <span>✨</span></h1>
            <p className="welcome-description">
              Manage your memories, organize your creativity, and keep everything in one beautiful place.
            </p>
          </div>
          <button className="upload-button"><Plus size={19} />Upload Images</button>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon purple-icon"><Images size={22} /></div>
            <p>Total Images</p><h2>06</h2><span>Across your gallery</span>
          </div>
          <div className="stat-card">
            <div className="stat-icon pink-icon"><Heart size={22} /></div>
            <p>Favorites</p><h2>00</h2><span>Your special moments</span>
          </div>
          <div className="stat-card">
            <div className="stat-icon blue-icon"><CloudUpload size={22} /></div>
            <p>Cloud Storage</p><h2>Connected</h2><span>AWS S3 storage</span>
          </div>
        </section>

        <section className="gallery-section" id="gallery">
          <div className="gallery-heading">
            <div><h2>Your Gallery</h2><p>All your creative moments in one place.</p></div>
            <button className="view-all-button">View all <span>→</span></button>
          </div>

          <div className="gallery-toolbar">
            <div className="gallery-filters">
              <button className="filter-button selected">All Images</button>
              <button className="filter-button">Recently Added</button>
              <button className="filter-button">Favorites</button>
            </div>
            <button className="sort-button"><FolderOpen size={16} />Recently added</button>
          </div>

          <div className="gallery-grid">
            {galleryItems.map((item) => (
              <article className="image-card" key={item.id}>
                <div className={`image-placeholder ${item.color}`}>
                  <span>{item.icon}</span>
                  <button className="image-menu" aria-label={`More options for ${item.name}`}>
                    <MoreHorizontal size={20} />
                  </button>
                </div>
                <div className="image-card-info">
                  <div><h3>{item.name}</h3><p>{item.category} · {item.date}</p></div>
                  <button className="card-icon-button" aria-label="Image details"><ImageIcon size={18} /></button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <footer className="dashboard-footer">
          <span>© 2026 Pixora. Your memories, beautifully organized.</span>
          <span>Made with care ♡</span>
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;
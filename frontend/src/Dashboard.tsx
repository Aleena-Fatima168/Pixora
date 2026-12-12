
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";
import axios from "axios";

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
  FolderOpen,
  X,
  ChevronLeft,
  ChevronRight,
  Download,
  Sun,
  Moon,
  Menu,
} from "lucide-react";

import {
  getImages,
  uploadImage,
  deleteImage,
} from "./services/images";

import type { PixoraImage } from "./services/images";

import "./App.css";

type PanelType = "settings" | "notifications" | "trash" | null;
type GalleryFilter = "all" | "recent" | "favorites";

function Dashboard() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [images, setImages] = useState<PixoraImage[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const [selectedImage, setSelectedImage] =
    useState<PixoraImage | null>(null);

  // Theme
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const savedTheme = localStorage.getItem("pixora_theme");
    return savedTheme === "dark" ? "dark" : "light";
  });

  // Sidebar and panels
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [activePanel, setActivePanel] =
    useState<PanelType>(null);

  // Notifications
  const [notifications, setNotifications] = useState<
    { id: number; message: string; time: string }[]
  >([]);

  // Gallery filters
  const [galleryFilter, setGalleryFilter] =
    useState<GalleryFilter>("all");

  // Favorites saved in browser
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("pixora_favorites");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Save theme
  useEffect(() => {
    localStorage.setItem("pixora_theme", theme);
  }, [theme]);

  // Save favorites
  useEffect(() => {
    localStorage.setItem(
      "pixora_favorites",
      JSON.stringify(favoriteIds)
    );
  }, [favoriteIds]);

  // Add notification
  const addNotification = (message: string) => {
    setNotifications((current) => [
      {
        id: Date.now(),
        message,
        time: new Date().toLocaleTimeString(),
      },
      ...current,
    ]);
  };

  // Toggle favorite
  const toggleFavorite = (id: string) => {
    const isFavorite = favoriteIds.includes(id);

    setFavoriteIds((current) =>
      isFavorite
        ? current.filter((item) => item !== id)
        : [...current, id]
    );

    addNotification(
      isFavorite
        ? "Image removed from favorites."
        : "Image added to favorites."
    );
  };

  // Fetch images
  const loadImages = useCallback(async () => {
    try {
      const data = await getImages();

      setImages(data);
      setError("");
    } catch (err) {
      if (
        axios.isAxiosError(err) &&
        err.response?.status === 401
      ) {
        localStorage.removeItem("pixora_token");
        navigate("/login");
        return;
      }

      setError("Unable to load images. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [navigate]);

  // Authentication and initial loading
  useEffect(() => {
    if (!localStorage.getItem("pixora_token")) {
      navigate("/login");
      return;
    }

    void loadImages();
  }, [loadImages, navigate]);

  // Scroll to section
  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // Selected image position
  const selectedIndex = selectedImage
    ? images.findIndex((image) => image.id === selectedImage.id)
    : -1;

  // Preview navigation
  const showPreviousImage = () => {
    if (selectedIndex > 0) {
      setSelectedImage(images[selectedIndex - 1]);
    }
  };

  const showNextImage = () => {
    if (
      selectedIndex >= 0 &&
      selectedIndex < images.length - 1
    ) {
      setSelectedImage(images[selectedIndex + 1]);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    if (!selectedImage) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedImage(null);
      }

      if (event.key === "ArrowLeft") {
        setSelectedImage((current) => {
          if (!current) return null;

          const index = images.findIndex(
            (image) => image.id === current.id
          );

          return index > 0 ? images[index - 1] : current;
        });
      }

      if (event.key === "ArrowRight") {
        setSelectedImage((current) => {
          if (!current) return null;

          const index = images.findIndex(
            (image) => image.id === current.id
          );

          return index >= 0 && index < images.length - 1
            ? images[index + 1]
            : current;
        });
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedImage, images]);

  // Upload image to AWS S3
  const handleUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG, WebP and GIF images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Image size must be 10MB or less.");
      event.target.value = "";
      return;
    }

    try {
      setIsUploading(true);
      setError("");

      await uploadImage(file);
      await loadImages();

      addNotification(`${file.name} uploaded successfully.`);
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message ||
          "Image upload failed. Please try again."
        : "Image upload failed. Please try again.";

      setError(message);
      addNotification(message);
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  // Delete image
  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this image?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");

      await deleteImage(id);

      setImages((current) =>
        current.filter((image) => image.id !== id)
      );

      setFavoriteIds((current) =>
        current.filter((item) => item !== id)
      );

      setSelectedImage((current) =>
        current?.id === id ? null : current
      );

      addNotification("Image deleted successfully.");
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message ||
          "Unable to delete image. Please try again."
        : "Unable to delete image. Please try again.";

      setError(message);
      addNotification(message);
    } finally {
      setDeletingId(null);
    }
  };

  // Filter and sort images
  const filteredImages = images
    .filter((image) =>
      image.fileName.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter((image) => {
      if (galleryFilter === "favorites") {
        return favoriteIds.includes(image.id);
      }

      return true;
    })
    .sort((a, b) => {
      if (galleryFilter === "recent") {
        return (
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
        );
      }

      return 0;
    });

  // Format date
  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString();

  return (
    <div className="app-container" data-theme={theme}>

      {/* SIDEBAR */}
      <aside
        className={`sidebar ${sidebarCollapsed ? "collapsed" : ""}`}
      >
        <div className="brand">
          <div className="brand-icon">
            <Images size={23} />
          </div>

          <span>
            Pixora<span className="brand-dot">.</span>
          </span>
        </div>

        <div className="sidebar-label">MENU</div>

        <nav className="sidebar-nav">
          <button
            className="nav-item active"
            onClick={() => scrollToSection("dashboard")}
            title="Dashboard"
          >
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </button>

          <button
            className={`nav-item ${
              galleryFilter === "all" ? "" : ""
            }`}
            onClick={() => {
              setGalleryFilter("all");
              scrollToSection("gallery");
            }}
            title="My Gallery"
          >
            <Images size={19} />
            <span>My Gallery</span>
          </button>

          <button
            className="nav-item"
            onClick={() => {
              setGalleryFilter("favorites");
              scrollToSection("gallery");
            }}
            title="Favorites"
          >
            <Heart size={19} />
            <span>Favorites</span>
          </button>

          <button
            className="nav-item"
            onClick={() => setActivePanel("trash")}
            title="Trash"
          >
            <Trash2 size={19} />
            <span>Trash</span>
          </button>
        </nav>

        <div className="sidebar-label storage-label">
          STORAGE
        </div>

        <div className="storage-card">
          <div className="storage-icon">
            <CloudUpload size={21} />
          </div>

          <p className="storage-title">Cloud Storage</p>

          <p className="storage-description">
            Your images, always safe.
          </p>

          <div className="storage-progress">
            <div />
          </div>

          <p className="storage-caption">
            Cloud storage connected
          </p>
        </div>

        <div className="sidebar-bottom">
          <button
            className="nav-item"
            onClick={() => setActivePanel("settings")}
            title="Settings"
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="user-profile">
            <div className="avatar">A</div>

            <div>
              <p className="user-name">My Account</p>
              <p className="user-email">Welcome to Pixora</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content" id="dashboard">

        {/* TOPBAR */}
        <header className="topbar">

          <div className="breadcrumb">
            <button
              className="menu-toggle"
              onClick={() =>
                setSidebarCollapsed((current) => !current)
              }
              aria-label="Toggle sidebar"
              title="Toggle sidebar"
            >
              <Menu size={20} />
            </button>

            <span>Workspace</span>
            <span className="breadcrumb-divider">/</span>
            <strong>Dashboard</strong>
          </div>

          <div className="topbar-actions">

            <div className="search-box">
              <Search size={18} />

              <input
                placeholder="Search your images..."
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
              />

              <span className="search-shortcut">⌘ K</span>
            </div>

            <button
              className="theme-toggle"
              onClick={() =>
                setTheme((current) =>
                  current === "light" ? "dark" : "light"
                )
              }
              aria-label="Toggle theme"
              title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            >
              {theme === "light" ? (
                <Moon size={19} />
              ) : (
                <Sun size={19} />
              )}
            </button>

            <button
              className="notification-button"
              onClick={() => setActivePanel("notifications")}
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={19} />
              {notifications.length > 0 && <span />}
            </button>

          </div>
        </header>

        {/* WELCOME */}
        <section className="welcome-section">

          <div>
            <p className="eyebrow">YOUR CREATIVE SPACE</p>

            <h1>
              Good to see you! <span>✨</span>
            </h1>

            <p className="welcome-description">
              Manage your memories, organize your creativity,
              and keep everything in one beautiful place.
            </p>
          </div>

          <button
            className="upload-button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
          >
            <Plus size={19} />
            {isUploading ? "Uploading..." : "Upload Images"}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            hidden
            onChange={handleUpload}
          />

        </section>

        {/* ERROR */}
        {error && (
          <div className="dashboard-error" role="alert">
            {error}
          </div>
        )}

        {/* STATS */}
        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-icon purple-icon">
              <Images size={22} />
            </div>

            <p>Total Images</p>
            <h2>{images.length.toString().padStart(2, "0")}</h2>
            <span>Across your gallery</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon pink-icon">
              <Heart size={22} />
            </div>

            <p>Favorites</p>
            <h2>{favoriteIds.length.toString().padStart(2, "0")}</h2>
            <span>Your special moments</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue-icon">
              <CloudUpload size={22} />
            </div>

            <p>Cloud Storage</p>
            <h2>Connected</h2>
            <span>AWS S3 storage</span>
          </div>

        </section>

        {/* GALLERY */}
        <section className="gallery-section" id="gallery">

          <div className="gallery-heading">
            <div>
              <h2>Your Gallery</h2>

              <p>
                All your creative moments in one place.
              </p>
            </div>

            <button
              className="view-all-button"
              onClick={() => {
                setGalleryFilter("all");
                setSearchTerm("");
              }}
            >
              View all <span>→</span>
            </button>
          </div>

          <div className="gallery-toolbar">

            <div className="gallery-filters">

              <button
                className={`filter-button ${
                  galleryFilter === "all" ? "selected" : ""
                }`}
                onClick={() => setGalleryFilter("all")}
              >
                All Images
              </button>

              <button
                className={`filter-button ${
                  galleryFilter === "recent" ? "selected" : ""
                }`}
                onClick={() => setGalleryFilter("recent")}
              >
                Recently Added
              </button>

              <button
                className={`filter-button ${
                  galleryFilter === "favorites" ? "selected" : ""
                }`}
                onClick={() => setGalleryFilter("favorites")}
              >
                Favorites
              </button>

            </div>

            <button
              className="sort-button"
              onClick={() => setGalleryFilter("recent")}
              title="Show recently added images"
            >
              <FolderOpen size={16} />
              Recently added
            </button>

          </div>

          {/* LOADING */}
          {isLoading ? (
            <p className="gallery-message">
              Loading your images...
            </p>

          ) : filteredImages.length === 0 ? (

            <div className="gallery-message">
              <ImageIcon size={36} />

              <h3>
                {searchTerm
                  ? "No matching images"
                  : galleryFilter === "favorites"
                    ? "No favorite images yet"
                    : "Your gallery is empty"}
              </h3>

              <p>
                {searchTerm
                  ? "Try another image name."
                  : galleryFilter === "favorites"
                    ? "Add images to your favorites to see them here."
                    : "Upload your first image to get started!"}
              </p>
            </div>

          ) : (

            <div className="gallery-grid">

              {filteredImages.map((image) => (

                <article className="image-card" key={image.id}>

                  <div className="image-placeholder">

                    <img
                      className="image-photo"
                      src={image.fileUrl}
                      alt={image.fileName}
                      onClick={() => setSelectedImage(image)}
                      title="Click to preview"
                    />

                    <button
                      className="image-menu"
                      aria-label={`Delete ${image.fileName}`}
                      onClick={() => handleDelete(image.id)}
                      disabled={deletingId === image.id}
                      title="Delete image"
                    >
                      <Trash2 size={18} />
                    </button>

                    <button
                      className="card-icon-button"
                      style={{
                        position: "absolute",
                        top: "12px",
                        left: "12px",
                        zIndex: 2,
                      }}
                      onClick={() => toggleFavorite(image.id)}
                      aria-label="Toggle favorite"
                      title={
                        favoriteIds.includes(image.id)
                          ? "Remove from favorites"
                          : "Add to favorites"
                      }
                    >
                      <Heart
                        size={18}
                        fill={
                          favoriteIds.includes(image.id)
                            ? "currentColor"
                            : "none"
                        }
                        color={
                          favoriteIds.includes(image.id)
                            ? "#e75480"
                            : "currentColor"
                        }
                      />
                    </button>

                  </div>

                  <div className="image-card-info">

                    <div>
                      <h3>{image.fileName}</h3>

                      <p>
                        {formatDate(image.createdAt)}
                      </p>
                    </div>

                    <button
                      className="card-icon-button"
                      aria-label="Image details"
                      title={`${(
                        image.fileSize /
                        (1024 * 1024)
                      ).toFixed(2)} MB`}
                      onClick={() => setSelectedImage(image)}
                    >
                      <ImageIcon size={18} />
                    </button>

                  </div>

                </article>

              ))}

            </div>
          )}

        </section>

        {/* FOOTER */}
        <footer className="dashboard-footer">
          <span>
            © 2026 Pixora. Your memories, beautifully organized.
          </span>

          <span>Made with care ♡</span>
        </footer>

      </main>

      {/* SETTINGS / NOTIFICATIONS / TRASH PANEL */}
      {activePanel && (

        <div
          className="panel-overlay"
          onClick={() => setActivePanel(null)}
        >

          <aside
            className="side-panel"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="panel-header">

              <h2>
                {activePanel === "settings"
                  ? "Settings"
                  : activePanel === "notifications"
                    ? "Notifications"
                    : "Trash"}
              </h2>

              <button
                className="panel-close"
                onClick={() => setActivePanel(null)}
                aria-label="Close panel"
              >
                <X size={20} />
              </button>

            </div>

            {/* SETTINGS */}
            {activePanel === "settings" && (

              <>
                <div className="panel-section">
                  <h3>Appearance</h3>

                  <p>
                    Customize the appearance of your Pixora workspace.
                  </p>

                  <button
                    className="panel-action"
                    onClick={() =>
                      setTheme((current) =>
                        current === "light" ? "dark" : "light"
                      )
                    }
                  >
                    <span>
                      {theme === "light" ? "Dark Mode" : "Light Mode"}
                      <small>
                        Switch your workspace appearance
                      </small>
                    </span>

                    {theme === "light" ? (
                      <Moon size={20} />
                    ) : (
                      <Sun size={20} />
                    )}
                  </button>
                </div>

                <div className="panel-section">
                  <h3>Gallery</h3>

                  <p>
                    Manage your image collection.
                  </p>

                  <button
                    className="panel-action"
                    onClick={() => {
                      setGalleryFilter("all");
                      setActivePanel(null);
                      scrollToSection("gallery");
                    }}
                  >
                    <span>
                      Open My Gallery
                      <small>View all uploaded images</small>
                    </span>

                    <Images size={20} />
                  </button>
                </div>

                <div className="panel-section">
                  <h3>Account</h3>

                  <p>
                    You are currently signed in to Pixora.
                  </p>

                  <button
                    className="panel-action"
                    onClick={() => {
                      const confirmed = window.confirm(
                        "Are you sure you want to log out?"
                      );

                      if (confirmed) {
                        localStorage.removeItem("pixora_token");
                        navigate("/login");
                      }
                    }}
                  >
                    <span>
                      Log Out
                      <small>Sign out of your account</small>
                    </span>

                    <X size={20} />
                  </button>
                </div>
              </>
            )}

            {/* NOTIFICATIONS */}
            {activePanel === "notifications" && (

              <div className="panel-section">

                {notifications.length === 0 ? (
                  <div className="gallery-message">
                    <Bell size={32} />
                    <h3>No notifications</h3>
                    <p>
                      Your latest activity will appear here.
                    </p>
                  </div>
                ) : (
                  <>
                    <button
                      className="panel-action"
                      onClick={() => setNotifications([])}
                    >
                      Clear all notifications
                      <X size={17} />
                    </button>

                    {notifications.map((notification) => (
                      <div
                        className="notification-item"
                        key={notification.id}
                      >
                        <p>{notification.message}</p>
                        <small>{notification.time}</small>
                      </div>
                    ))}
                  </>
                )}

              </div>
            )}

            {/* TRASH */}
            {activePanel === "trash" && (

              <div className="panel-section">
                <Trash2 size={32} />

                <h3>Trash is not available yet</h3>

                <p>
                  Deleted images are currently permanently removed.
                  A Trash feature with restore and permanent-delete
                  options requires a backend update.
                </p>
              </div>
            )}

          </aside>
        </div>
      )}

      {/* FULL SCREEN IMAGE PREVIEW */}
      {selectedImage && (

        <div
          className="preview-overlay"
          onClick={() => setSelectedImage(null)}
        >

          <div
            className="preview-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="preview-header">

              <div>
                <h2>{selectedImage.fileName}</h2>

                <p>
                  {(
                    selectedImage.fileSize /
                    (1024 * 1024)
                  ).toFixed(2)} MB
                  {" · "}
                  {formatDate(selectedImage.createdAt)}
                </p>
              </div>

              <button
                className="preview-close"
                onClick={() => setSelectedImage(null)}
                aria-label="Close preview"
                title="Close preview"
              >
                <X size={22} />
              </button>

            </div>

            <div className="preview-image-area">

              <button
                className="preview-navigation"
                onClick={showPreviousImage}
                disabled={selectedIndex <= 0}
                aria-label="Previous image"
              >
                <ChevronLeft size={26} />
              </button>

              <img
                src={selectedImage.fileUrl}
                alt={selectedImage.fileName}
                className="preview-image"
              />

              <button
                className="preview-navigation"
                onClick={showNextImage}
                disabled={
                  selectedIndex < 0 ||
                  selectedIndex >= images.length - 1
                }
                aria-label="Next image"
              >
                <ChevronRight size={26} />
              </button>

            </div>

            <div className="preview-footer">

              <span>
                Image {selectedIndex + 1} of {images.length}
              </span>

              <a
                href={selectedImage.fileUrl}
                download={selectedImage.fileName}
                target="_blank"
                rel="noreferrer"
                className="preview-download"
              >
                <Download size={17} />
                Download
              </a>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default Dashboard;

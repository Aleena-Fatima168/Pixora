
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
} from "lucide-react";

import {
  getImages,
  uploadImage,
  deleteImage,
} from "./services/images";

import type { PixoraImage } from "./services/images";

import "./App.css";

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

  // Fetch images from backend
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

      setError("Images load nahi ho sakin. Please try again.");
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

  // Selected image position
  const selectedIndex = selectedImage
    ? images.findIndex((image) => image.id === selectedImage.id)
    : -1;

  // Image preview navigation
  const showPreviousImage = () => {
    if (selectedIndex > 0) {
      setSelectedImage(images[selectedIndex - 1]);
    }
  };

  const showNextImage = () => {
    if (selectedIndex >= 0 && selectedIndex < images.length - 1) {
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
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            "Image upload failed. Please try again."
        );
      } else {
        setError("Image upload failed. Please try again.");
      }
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

      setImages((currentImages) =>
        currentImages.filter((image) => image.id !== id)
      );

      setSelectedImage((current) =>
        current?.id === id ? null : current
      );
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            "Image delete nahi ho saki. Please try again."
        );
      } else {
        setError("Image delete nahi ho saki. Please try again.");
      }
    } finally {
      setDeletingId(null);
    }
  };

  // Search images
  const filteredImages = images.filter((image) =>
    image.fileName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Format date
  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString();

  return (
    <div className="app-container">

      {/* SIDEBAR */}
      <aside className="sidebar">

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
          <a className="nav-item active" href="#dashboard">
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </a>

          <a className="nav-item" href="#gallery">
            <Images size={19} />
            <span>My Gallery</span>
          </a>

          <a className="nav-item" href="#favorites">
            <Heart size={19} />
            <span>Favorites</span>
          </a>

          <a className="nav-item" href="#trash">
            <Trash2 size={19} />
            <span>Trash</span>
          </a>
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
          <a className="nav-item" href="#settings">
            <Settings size={19} />
            <span>Settings</span>
          </a>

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
              className="notification-button"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <span />
            </button>

          </div>
        </header>

        {/* WELCOME SECTION */}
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

        {/* ERROR MESSAGE */}
        {error && (
          <div className="dashboard-error">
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
            <h2>00</h2>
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

            <button className="view-all-button">
              View all <span>→</span>
            </button>
          </div>

          <div className="gallery-toolbar">

            <div className="gallery-filters">
              <button className="filter-button selected">
                All Images
              </button>

              <button className="filter-button">
                Recently Added
              </button>

              <button className="filter-button">
                Favorites
              </button>
            </div>

            <button className="sort-button">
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

            /* EMPTY GALLERY */
            <div className="gallery-message">
              <ImageIcon size={36} />

              <h3>
                {searchTerm
                  ? "No matching images"
                  : "Your gallery is empty"}
              </h3>

              <p>
                {searchTerm
                  ? "Try another image name."
                  : "Upload your first image to get started!"}
              </p>
            </div>

          ) : (

            /* IMAGE GRID */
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

            {/* PREVIEW HEADER */}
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
              >
                <X size={22} />
              </button>

            </div>

            {/* PREVIEW IMAGE */}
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

            {/* PREVIEW FOOTER */}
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

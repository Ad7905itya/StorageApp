import { FaFolderPlus, FaUpload, FaUser, FaSignInAlt, FaUserPlus, FaShieldAlt } from "react-icons/fa";
import { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function DirectoryHeader({
  directoryName,
  onCreateFolderClick,
  onUploadFilesClick,
  fileInputRef,
  handleFileSelect,
}) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);

  const fetchCurrentUser = async () => {
    try {
      const response = await fetch("/user/me", {
        credentials: "include",
      });
      const data = await response.json();
      setUser(data);
    } catch (err) {
      console.log("User not authenticated");
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/user/logout", {
        method: "POST",
        credentials: "include",
      });
      setUser(null);
      setShowUserMenu(false);
      navigate("/login");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const handleLogoutAll = async () => {
    try {
      await fetch("/user/logout-All", {
        method: "POST",
        credentials: "include",
      });
      setUser(null);
      setShowUserMenu(false);
      navigate("/login");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };

    if (showUserMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showUserMenu]);

  return (
    <header className="directory-header">
      <h1>{directoryName}</h1>
      <div className="header-links">
        {/* Create Folder (icon button) */}
        <button
          className="icon-button"
          title="Create Folder"
          onClick={onCreateFolderClick}
        >
          <FaFolderPlus />
        </button>

        {/* Upload Files (icon button) - multiple files */}
        <button
          className="icon-button"
          title="Upload Files"
          onClick={onUploadFilesClick}
        >
          <FaUpload />
        </button>

        {user?.role === "admin" && (
          <button
            className="icon-button"
            title="Admin Dashboard"
            onClick={() => navigate("/admin")}
          >
            <FaShieldAlt />
          </button>
        )}
        <input
          ref={fileInputRef}
          id="file-upload"
          type="file"
          style={{ display: "none" }}
          multiple // Allows multiple file selection
          onChange={handleFileSelect}
        />

        {/* Auth Section */}
        <div className="auth-section">
          {user && !user.error ? (
            // User is logged in - show user dropdown
            <div className="user-menu-container" ref={userMenuRef}>
              <button
                className="icon-button user-icon-button"
                title="User Menu"
                onClick={() => setShowUserMenu(!showUserMenu)}
              >
                <FaUser />
              </button>

              {showUserMenu && (
                <div className="user-dropdown-menu">
                  <div className="user-info">
                    <p className="user-name">{user.name}</p>
                    <p className="user-email">{user.email}</p>
                  </div>
                  <button className="logout-button" onClick={handleLogout}>
                    Logout
                  </button>
                  <button className="logout-button" onClick={handleLogoutAll}>
                    LogoutAll
                  </button>
                </div>
              )}
            </div>
          ) : (
            // User is not logged in - show login and register icons
            <>
              <button
                className="icon-button"
                title="Login"
                onClick={() => navigate("/login")}
              >
                <FaSignInAlt />
              </button>
              <button
                className="icon-button"
                title="Register"
                onClick={() => navigate("/register")}
              >
                <FaUserPlus />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default DirectoryHeader;

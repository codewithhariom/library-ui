import React from 'react';
import './Sidebar.css'; // For Sidebar specific styles
import { ReactComponent as BookBaseLogo } from '../../../assets/bookbase-logo.svg'; // Assuming you have an SVG logo
import { ReactComponent as DiscoverIcon } from '../../../assets/icons/discover.svg'; // Example icons
import { ReactComponent as CategoryIcon } from '../../../assets/icons/category.svg';
import { ReactComponent as LibraryIcon } from '../../../assets/icons/library.svg';
import { ReactComponent as DownloadIcon } from '../../../assets/icons/download.svg';
import { ReactComponent as AudioBookIcon } from '../../../assets/icons/audiobook.svg';
import { ReactComponent as FavoriteIcon } from '../../../assets/icons/favorite.svg';
import { ReactComponent as SettingsIcon } from '../../../assets/icons/settings.svg';
import { ReactComponent as SupportIcon } from '../../../assets/icons/support.svg';
import { ReactComponent as LogoutIcon } from '../../../assets/icons/logout.svg';
import { ReactComponent as IssueIcon } from '../../../assets/icons/issue.svg';
import { NavLink, useNavigate } from "react-router-dom";
import { userLogout } from 'app/auth/services/authService';

const Sidebar = () => {
  const navigate = useNavigate();
  const logout=  ()=>{
    try{
      userLogout()
      navigate("/login")
    }catch(err){
      navigate("/login")
    }
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <BookBaseLogo className="sidebar-logo" />
        <span className="sidebar-title">My Library</span>
      </div>
      <nav className="sidebar-nav">
        <ul>
          <li className="nav-item active">
            <DiscoverIcon className="nav-icon" />
            <NavLink to="/" activeclassname="active">
              <span>Dashboard</span>
            </NavLink>
          </li>
          <li className="nav-item">
            <LibraryIcon className="nav-icon" />
            <NavLink to="/books" activeclassname="active">
              <span>Book</span>
            </NavLink>
          </li>
          <li className="nav-item">
            <IssueIcon className="nav-icon" />
            <NavLink to="/issue-return" activeclassname="active">
              <span>Issue / Return</span>
            </NavLink>
          </li>
          <li className="nav-item">
            <CategoryIcon className="nav-icon" />
            <span>Category</span>
          </li>
          <li className="nav-item">
            <LibraryIcon className="nav-icon" />
            <span>My Library</span>
          </li>
          <li className="nav-item">
            <DownloadIcon className="nav-icon" />
            <span>Download</span>
          </li>
          <li className="nav-item">
            <AudioBookIcon className="nav-icon" />
            <span>Audio Books</span>
          </li>
          <li className="nav-item">
            <FavoriteIcon className="nav-icon" />
            <span>Favourite</span>
          </li>
        </ul>
        <div className="sidebar-divider"></div>
        <ul>
          <li className="nav-item">
            <SettingsIcon className="nav-icon" />
            <span>Settings</span>
          </li>
          <li className="nav-item">
            <SupportIcon className="nav-icon" />
            <span>Support</span>
          </li>
          <li className="nav-item logout" onClick={logout}>
            <LogoutIcon className="nav-icon" />
            <span>Logout</span>
          </li>
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;
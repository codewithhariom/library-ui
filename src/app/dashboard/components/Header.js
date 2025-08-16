import React from 'react';
import './Header.css';
import { ReactComponent as SearchIcon } from '../../../assets//icons/search.svg'; // Example icon
import { ReactComponent as NotificationIcon } from '../../../assets//icons/notification.svg';
import userAvatar from '../../../assets//user-avatar.jpg'; // Example user avatar image

const Header = () => {
  return (
    <header className="header">
      <div className="search-bar">
        <SearchIcon className="search-icon" />
        <input type="text" placeholder="Search your favourite books" />
      </div>
      <div className="user-profile">
        <NotificationIcon className="notification-icon" />
        <div className="profile-details">
          <img src={userAvatar} alt="User Avatar" className="user-avatar" />
          <span>Rologun</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
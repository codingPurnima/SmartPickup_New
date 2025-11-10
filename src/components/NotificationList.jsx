import React from "react";

function NotificationList({ notifications }) {
  return (
    <div className="notification-card">
      <h3>Notifications</h3>
      {notifications.length === 0 ? (
        <p>No new notifications</p>
      ) : (
        <ul>
          {notifications.map((n, index) => (
            <li key={index}>{n.message}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default NotificationList;

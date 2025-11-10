import React, { useEffect, useState } from "react";
import InfoCard from "../components/InfoCard.jsx";
import NotificationList from "../components/NotificationList.jsx";
import { getParentDetails, getNotifications } from "../services/api.js";
import "./ParentDashboard.css";

function ParentDashboard() {
  const [parent, setParent] = useState(null);
  const [notifications, setNotifications] = useState([]);

  // Simulate parent ID from URL (later we’ll use useParams)
  const parentId = "TEMP123";

  useEffect(() => {
    async function fetchData() {
      const parentData = await getParentDetails(parentId);
      const notifData = await getNotifications(parentId);
      setParent(parentData);
      setNotifications(notifData);
    }
    fetchData();
  }, []);

  if (!parent) return <p>Loading...</p>;

  return (
    <div className="dashboard-container">
      <h1>Welcome, {parent.name}</h1>
      <InfoCard parent={parent} />
      <NotificationList notifications={notifications} />
    </div>
  );
}

export default ParentDashboard;

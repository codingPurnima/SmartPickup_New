import React from "react";

function InfoCard({ parent }) {
  return (
    <div className="info-card">
      <h2>Parent Details</h2>
      <p><b>Name:</b> {parent.name}</p>
      <p><b>Child:</b> {parent.childName}</p>
      <p><b>Vehicle:</b> {parent.vehicleNumber}</p>
      <p><b>Last Pickup:</b> {parent.lastPickup}</p>
    </div>
  );
}

export default InfoCard;

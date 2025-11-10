export async function getParentDetails(parentId) {
  // You can later replace this with a real API call
  return {
    id: parentId,
    name: "John Doe",
    childName: "Jane Doe",
    vehicleNumber: "MH12AB1234",
    lastPickup: "2025-10-31 3:45 PM",
  };
}

export async function getNotifications(parentId) {
  // Simulate notifications
  return [
    { message: "Pickup request accepted" },
    { message: "Child safely picked up" },
  ];
}

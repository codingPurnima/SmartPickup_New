import React, { useState, useEffect } from 'react';
import { Bell, Car, Users, LogOut, UserPlus, Shield, Clock, CheckCircle, XCircle } from 'lucide-react';

// Mock data
const initialParents = [
  {
    id: 1,
    email: 'john.smith@email.com',
    password: 'parent123',
    name: 'John Smith',
    phone: '+1-555-0101',
    students: [
      { id: 1, name: 'Emma Smith', grade: '5th', class: 'A' },
      { id: 2, name: 'Liam Smith', grade: '3rd', class: 'B' }
    ],
    vehicles: [
      { id: 1, plate: 'ABC123', model: 'Toyota Camry', color: 'Blue' },
      { id: 2, plate: 'XYZ789', model: 'Honda CR-V', color: 'Silver' }
    ],
    lastPickup: '2025-11-08 15:30'
  },
  {
    id: 2,
    email: 'mary.johnson@email.com',
    password: 'parent123',
    name: 'Mary Johnson',
    phone: '+1-555-0102',
    students: [
      { id: 3, name: 'Olivia Johnson', grade: '4th', class: 'C' }
    ],
    vehicles: [
      { id: 3, plate: 'DEF456', model: 'Ford Explorer', color: 'Black' }
    ],
    lastPickup: '2025-11-07 16:00'
  }
];

const initialAdmins = [
  { id: 1, email: 'admin@school.com', password: 'admin123', name: 'School Admin' }
];

function App() {
  const [currentPage, setCurrentPage] = useState('login');
  const [userType, setUserType] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [parents, setParents] = useState(initialParents);
  const [admins, setAdmins] = useState(initialAdmins);
  const [pickupQueue, setPickupQueue] = useState([]);
  const [notifications, setNotifications] = useState([]);

  // Login/Register states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [registerData, setRegisterData] = useState({
    email: '',
    password: '',
    name: '',
    phone: '',
    userType: 'parent'
  });

  // Admin - Add vehicle state
  const [scanPlate, setScanPlate] = useState('');

  // Check queue position and send notifications
  useEffect(() => {
    if (pickupQueue.length > 0 && userType === 'parent' && currentUser) {
      const position = pickupQueue.findIndex(item => item.parentId === currentUser.id);
      
      if (position === 0) {
        addNotification('Your turn! Please proceed to pickup area.');
      } else if (position === 1) {
        addNotification('Your kid is next in queue, be ready!');
      }
    }
  }, [pickupQueue, userType, currentUser]);

  const addNotification = (message) => {
    const newNotif = { id: Date.now(), message, time: new Date().toLocaleTimeString() };
    setNotifications(prev => [newNotif, ...prev].slice(0, 5));
  };

  const handleLogin = (e) => {
    e.preventDefault();
    
    let user = null;
    let type = null;

    // Check parents
    const parent = parents.find(p => p.email === loginEmail && p.password === loginPassword);
    if (parent) {
      user = parent;
      type = 'parent';
    }

    // Check admins
    const admin = admins.find(a => a.email === loginEmail && a.password === loginPassword);
    if (admin) {
      user = admin;
      type = 'admin';
    }

    if (user) {
      setCurrentUser(user);
      setUserType(type);
      setCurrentPage(type === 'parent' ? 'parent-dashboard' : 'admin-dashboard');
      setLoginEmail('');
      setLoginPassword('');
    } else {
      alert('Invalid credentials');
    }
  };

  const handleRegister = (e) => {
    e.preventDefault();
    
    if (registerData.userType === 'parent') {
      const newParent = {
        id: parents.length + 1,
        email: registerData.email,
        password: registerData.password,
        name: registerData.name,
        phone: registerData.phone,
        students: [],
        vehicles: [],
        lastPickup: null
      };
      setParents([...parents, newParent]);
      alert('Parent registered successfully! Please login.');
    } else {
      const newAdmin = {
        id: admins.length + 1,
        email: registerData.email,
        password: registerData.password,
        name: registerData.name
      };
      setAdmins([...admins, newAdmin]);
      alert('Admin registered successfully! Please login.');
    }
    
    setIsRegistering(false);
    setRegisterData({ email: '', password: '', name: '', phone: '', userType: 'parent' });
  };

  const handleScanVehicle = () => {
    if (!scanPlate.trim()) return;

    const parent = parents.find(p => 
      p.vehicles.some(v => v.plate.toUpperCase() === scanPlate.toUpperCase())
    );

    if (parent) {
      const vehicle = parent.vehicles.find(v => v.plate.toUpperCase() === scanPlate.toUpperCase());
      const alreadyInQueue = pickupQueue.some(item => item.parentId === parent.id);
      
      if (!alreadyInQueue) {
        const newQueueItem = {
          id: Date.now(),
          parentId: parent.id,
          parentName: parent.name,
          students: parent.students,
          vehicle: vehicle,
          time: new Date().toLocaleTimeString()
        };
        setPickupQueue(prev => [...prev, newQueueItem]);
        
        // Announce
        parent.students.forEach(student => {
          setTimeout(() => {
            alert(`🔊 ANNOUNCEMENT: ${student.name}, be ready for pickup!`);
          }, 100);
        });
      } else {
        alert('This parent is already in the queue!');
      }
    } else {
      alert('License plate not found in system!');
    }
    
    setScanPlate('');
  };

  const removeFromQueue = (queueItemId) => {
    const item = pickupQueue.find(q => q.id === queueItemId);
    if (item) {
      // Update last pickup time
      setParents(prev => prev.map(p => 
        p.id === item.parentId 
          ? { ...p, lastPickup: new Date().toLocaleString() }
          : p
      ));
    }
    setPickupQueue(prev => prev.filter(q => q.id !== queueItemId));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setUserType(null);
    setCurrentPage('login');
    setNotifications([]);
  };

  // Login/Register Page
  if (currentPage === 'login') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
          <div className="text-center mb-8">
            <div className="bg-indigo-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Car className="text-white" size={32} />
            </div>
            <h1 className="text-3xl font-bold text-gray-800">Smart Pickup</h1>
            <p className="text-gray-600 mt-2">School Management System</p>
          </div>

          {!isRegistering ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="your@email.com"
                  onKeyPress={(e) => e.key === 'Enter' && handleLogin(e)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="••••••••"
                  onKeyPress={(e) => e.key === 'Enter' && handleLogin(e)}
                />
              </div>
              <button
                onClick={(e) => handleLogin(e)}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition"
              >
                Login
              </button>
              <button
                onClick={() => setIsRegistering(true)}
                className="w-full border border-indigo-600 text-indigo-600 py-3 rounded-lg font-semibold hover:bg-indigo-50 transition"
              >
                <UserPlus className="inline mr-2" size={18} />
                Register
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">User Type</label>
                <select
                  value={registerData.userType}
                  onChange={(e) => setRegisterData({...registerData, userType: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="parent">Parent</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                <input
                  type="text"
                  value={registerData.name}
                  onChange={(e) => setRegisterData({...registerData, name: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  onKeyPress={(e) => e.key === 'Enter' && handleRegister(e)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={registerData.email}
                  onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  onKeyPress={(e) => e.key === 'Enter' && handleRegister(e)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                <input
                  type="password"
                  value={registerData.password}
                  onChange={(e) => setRegisterData({...registerData, password: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  onKeyPress={(e) => e.key === 'Enter' && handleRegister(e)}
                />
              </div>
              {registerData.userType === 'parent' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                  <input
                    type="tel"
                    value={registerData.phone}
                    onChange={(e) => setRegisterData({...registerData, phone: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    onKeyPress={(e) => e.key === 'Enter' && handleRegister(e)}
                  />
                </div>
              )}
              <button
                onClick={(e) => handleRegister(e)}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition"
              >
                Register
              </button>
              <button
                onClick={() => setIsRegistering(false)}
                className="w-full border border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition"
              >
                Back to Login
              </button>
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center">Demo Credentials:</p>
            <p className="text-xs text-gray-500 text-center">Parent: john.smith@email.com / parent123</p>
            <p className="text-xs text-gray-500 text-center">Admin: admin@school.com / admin123</p>
          </div>
        </div>
      </div>
    );
  }

  // Parent Dashboard
  if (currentPage === 'parent-dashboard') {
    const queuePosition = pickupQueue.findIndex(item => item.parentId === currentUser.id);
    const isInQueue = queuePosition !== -1;

    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-indigo-600 text-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <Car size={32} />
              <div>
                <h1 className="text-2xl font-bold">Parent Dashboard</h1>
                <p className="text-indigo-200 text-sm">{currentUser.name}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 bg-indigo-700 px-4 py-2 rounded-lg hover:bg-indigo-800 transition"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Notifications */}
          {notifications.length > 0 && (
            <div className="mb-6 bg-amber-50 border-l-4 border-amber-500 p-4 rounded-lg">
              <div className="flex items-center mb-2">
                <Bell className="text-amber-600 mr-2" size={20} />
                <h3 className="font-semibold text-amber-900">Notifications</h3>
              </div>
              {notifications.map(notif => (
                <div key={notif.id} className="text-sm text-amber-800 mt-1">
                  {notif.message} <span className="text-amber-600">({notif.time})</span>
                </div>
              ))}
            </div>
          )}

          {/* Queue Status */}
          {isInQueue && (
            <div className="mb-6 bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
              <h3 className="font-semibold text-green-900 mb-2">Queue Status</h3>
              <p className="text-green-800">
                You are <span className="font-bold">#{queuePosition + 1}</span> in the pickup queue
              </p>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-6">
            {/* Parent Info */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <Users className="mr-2 text-indigo-600" />
                Parent Information
              </h2>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="font-semibold text-gray-800">{currentUser.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-semibold text-gray-800">{currentUser.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Phone</p>
                  <p className="font-semibold text-gray-800">{currentUser.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Last Pickup</p>
                  <p className="font-semibold text-gray-800 flex items-center">
                    <Clock className="mr-2 text-gray-500" size={16} />
                    {currentUser.lastPickup || 'No pickups yet'}
                  </p>
                </div>
              </div>
            </div>

            {/* Students */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Associated Students</h2>
              {currentUser.students.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No students registered</p>
              ) : (
                <div className="space-y-3">
                  {currentUser.students.map(student => (
                    <div key={student.id} className="bg-indigo-50 p-4 rounded-lg">
                      <p className="font-semibold text-gray-800">{student.name}</p>
                      <p className="text-sm text-gray-600">Grade {student.grade} - Class {student.class}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Vehicles */}
            <div className="bg-white rounded-xl shadow-md p-6 md:col-span-2">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <Car className="mr-2 text-indigo-600" />
                Registered Vehicles
              </h2>
              {currentUser.vehicles.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No vehicles registered</p>
              ) : (
                <div className="grid md:grid-cols-3 gap-4">
                  {currentUser.vehicles.map(vehicle => (
                    <div key={vehicle.id} className="bg-gradient-to-br from-indigo-50 to-blue-50 p-4 rounded-lg border border-indigo-200">
                      <div className="bg-white px-3 py-2 rounded-md text-center mb-3 font-bold text-lg border-2 border-indigo-600">
                        {vehicle.plate}
                      </div>
                      <p className="text-sm text-gray-700">{vehicle.model}</p>
                      <p className="text-sm text-gray-600">{vehicle.color}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Admin Dashboard
  if (currentPage === 'admin-dashboard') {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-indigo-600 text-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <Shield size={32} />
              <div>
                <h1 className="text-2xl font-bold">Admin Dashboard</h1>
                <p className="text-indigo-200 text-sm">{currentUser.name}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 bg-indigo-700 px-4 py-2 rounded-lg hover:bg-indigo-800 transition"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Left Column - Scanner & Stats */}
            <div className="lg:col-span-1 space-y-6">
              {/* Vehicle Scanner */}
              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Scan Vehicle</h2>
                <div className="space-y-3">
                  <input
                    type="text"
                    value={scanPlate}
                    onChange={(e) => setScanPlate(e.target.value.toUpperCase())}
                    placeholder="Enter License Plate"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-center text-xl font-bold uppercase focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    onKeyPress={(e) => e.key === 'Enter' && handleScanVehicle()}
                  />
                  <button
                    onClick={handleScanVehicle}
                    className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition flex items-center justify-center"
                  >
                    <Car className="mr-2" size={20} />
                    Scan & Add to Queue
                  </button>
                </div>
              </div>

              {/* Statistics */}
              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Statistics</h2>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                    <span className="text-gray-700">Total Parents</span>
                    <span className="font-bold text-blue-600">{parents.length}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                    <span className="text-gray-700">In Queue</span>
                    <span className="font-bold text-green-600">{pickupQueue.length}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                    <span className="text-gray-700">Total Students</span>
                    <span className="font-bold text-purple-600">
                      {parents.reduce((sum, p) => sum + p.students.length, 0)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Queue Display */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Pickup Queue</h2>
                
                {pickupQueue.length === 0 ? (
                  <div className="text-center py-12">
                    <Car className="mx-auto text-gray-300 mb-4" size={64} />
                    <p className="text-gray-500 text-lg">No vehicles in queue</p>
                    <p className="text-gray-400 text-sm">Scan a license plate to add to queue</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pickupQueue.map((item, index) => (
                      <div
                        key={item.id}
                        className={`border-2 rounded-xl p-4 transition ${
                          index === 0
                            ? 'bg-green-50 border-green-500 shadow-lg'
                            : 'bg-gray-50 border-gray-300'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center mb-2">
                              <span className={`text-2xl font-bold mr-3 ${
                                index === 0 ? 'text-green-600' : 'text-gray-600'
                              }`}>
                                #{index + 1}
                              </span>
                              <div>
                                <p className="font-bold text-lg text-gray-800">{item.parentName}</p>
                                <p className="text-sm text-gray-600">{item.time}</p>
                              </div>
                            </div>
                            
                            <div className="ml-11 space-y-2">
                              <div className="flex items-center space-x-2">
                                <Car className="text-indigo-600" size={18} />
                                <span className="font-mono font-bold text-indigo-600">{item.vehicle.plate}</span>
                                <span className="text-gray-600">• {item.vehicle.model} ({item.vehicle.color})</span>
                              </div>
                              
                              <div className="flex flex-wrap gap-2">
                                {item.students.map(student => (
                                  <span
                                    key={student.id}
                                    className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm font-medium"
                                  >
                                    {student.name}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                          
                          <button
                            onClick={() => removeFromQueue(item.id)}
                            className={`ml-4 px-4 py-2 rounded-lg font-semibold transition flex items-center ${
                              index === 0
                                ? 'bg-green-600 text-white hover:bg-green-700'
                                : 'bg-gray-600 text-white hover:bg-gray-700'
                            }`}
                          >
                            <CheckCircle className="mr-2" size={18} />
                            Complete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* All Parents List */}
              <div className="bg-white rounded-xl shadow-md p-6 mt-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">All Registered Parents</h2>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b-2 border-gray-200">
                        <th className="text-left py-3 px-4 text-gray-700 font-semibold">Parent Name</th>
                        <th className="text-left py-3 px-4 text-gray-700 font-semibold">Students</th>
                        <th className="text-left py-3 px-4 text-gray-700 font-semibold">Vehicles</th>
                        <th className="text-left py-3 px-4 text-gray-700 font-semibold">Last Pickup</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parents.map(parent => (
                        <tr key={parent.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4">{parent.name}</td>
                          <td className="py-3 px-4">
                            {parent.students.map(s => s.name).join(', ') || 'None'}
                          </td>
                          <td className="py-3 px-4">
                            {parent.vehicles.map(v => v.plate).join(', ') || 'None'}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600">
                            {parent.lastPickup || 'Never'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export default App;
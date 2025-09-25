import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import TenantRequest from './pages/TenantRequest';
import AdminDashboard from './pages/AdminDashboard';
import TenantAdminLogin from './pages/TenantAdminLogin';
import TenantAdminDashboard from './pages/TenantAdminDashboard';
import UserLogin from './pages/UserLogin';
import SuperUserLogin from './pages/SuperUserLogin';
import DocumentsDashboard from './pages/DocumentsDashboard';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <nav className="bg-white/80 backdrop-blur-md shadow-lg border-b border-gray-200/50">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  MTQuery
                </Link>
              </div>
              <div className="flex items-center space-x-6">
                <Link 
                  to="/tenant-request" 
                  className="text-gray-600 hover:text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                >
                  Request Access
                </Link>
                <Link 
                  to="/tenant-login" 
                  className="text-gray-600 hover:text-purple-600 hover:bg-purple-50 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                >
                  Tenant Login
                </Link>
                <Link 
                  to="/tenant-dashboard" 
                  className="text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                >
                  Tenant Dashboard
                </Link>
                <Link 
                  to="/user-login" 
                  className="text-gray-600 hover:text-orange-600 hover:bg-orange-50 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                >
                  User Login
                </Link>
                <Link 
                  to="/documents" 
                  className="text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                >
                  Documents
                </Link>
              </div>
            </div>
          </div>
        </nav>

        <main>
          <Routes>
            <Route path="/" element={
              <div className="max-w-6xl mx-auto mt-16 p-8">
                <div className="text-center mb-16">
                  <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-4">
                    Welcome to MTQuery
                  </h1>
                  <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
                    The ultimate Multi-Tenant Query Platform for modern organizations
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="bg-white/70 backdrop-blur-sm p-8 rounded-2xl shadow-xl border border-white/20 flex flex-col justify-between hover:shadow-2xl hover:scale-105 transition-all duration-300 group">
                    <div>
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                      <h2 className="text-2xl font-bold text-gray-800 mb-4">For Tenants</h2>
                      <p className="text-gray-600 mb-6 leading-relaxed">
                        Request access to our query platform and manage your organization's users.
                      </p>
                    </div>
                    <Link 
                      to="/tenant-request" 
                      className="inline-flex items-center justify-center bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl"
                    >
                      Request Access
                    </Link>
                  </div>
                  <div className="bg-white/70 backdrop-blur-sm p-8 rounded-2xl shadow-xl border border-white/20 flex flex-col justify-between hover:shadow-2xl hover:scale-105 transition-all duration-300 group">
                    <div>
                      <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <h2 className="text-2xl font-bold text-gray-800 mb-4">For Administrators</h2>
                      <p className="text-gray-600 mb-6 leading-relaxed">
                        Review tenant requests and manage the query platform.
                      </p>
                    </div>
                    <Link 
                      to="/admin" 
                      className="inline-flex items-center justify-center bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-3 rounded-xl font-semibold hover:from-green-700 hover:to-green-800 transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl"
                    >
                      Admin Dashboard
                    </Link>
                  </div>
                  <div className="bg-white/70 backdrop-blur-sm p-8 rounded-2xl shadow-xl border border-white/20 flex flex-col justify-between hover:shadow-2xl hover:scale-105 transition-all duration-300 group">
      <div>
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
      </div>
                      <h2 className="text-2xl font-bold text-gray-800 mb-4">For Users</h2>
                      <p className="text-gray-600 mb-6 leading-relaxed">
                        Login to access your tenant's query resources and features.
                      </p>
                    </div>
                    <Link 
                      to="/user-login" 
                      className="inline-flex items-center justify-center bg-gradient-to-r from-purple-600 to-purple-700 text-white px-6 py-3 rounded-xl font-semibold hover:from-purple-700 hover:to-purple-800 transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl"
                    >
                      User Login
                    </Link>
                  </div>
                </div>
              </div>
            } />
            <Route path="/tenant-request" element={<TenantRequest />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/tenant-login" element={<TenantAdminLogin />} />
            <Route path="/tenant-dashboard" element={<TenantAdminDashboard />} />
            <Route path="/user-login" element={<UserLogin />} />
            <Route path="/super-user-login" element={<SuperUserLogin />} />
            <Route path="/documents" element={<DocumentsDashboard />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;

import React, { useEffect, useState } from 'react';
import { Search, User, Shield } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/auth/admin/users/');
      setUsers(response.data.results || response.data);
    } catch (error) {
      toast.error('Failed to fetch users');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredUsers = users.filter(u =>
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.full_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="pt-20 min-h-screen">
      <div className="page-container py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white font-display">Manage Users</h1>
            <p className="text-gray-400 mt-1">{users.length} total users</p>
          </div>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search users..."
            className="input-field pl-12"
          />
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <div key={i} className="card h-16 animate-pulse" />)}
          </div>
        ) : (
          <div className="card overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-700">
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">User</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium hidden md:table-cell">Phone</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">Role</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium hidden lg:table-cell">Joined</th>
                  <th className="text-left p-4 text-gray-400 text-sm font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map(user => (
                  <tr key={user.id} className="border-b border-dark-700/50 hover:bg-dark-700/30 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-primary-500 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                          {user.first_name?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="text-white font-medium text-sm">{user.full_name}</p>
                          <p className="text-gray-500 text-xs">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 hidden md:table-cell">
                      <span className="text-gray-300 text-sm">{user.phone || 'N/A'}</span>
                    </td>
                    <td className="p-4">
                      <span className={`badge text-xs ${user.role === 'admin' ? 'badge-primary' : 'badge-info'}`}>
                        {user.role === 'admin' ? (
                          <span className="flex items-center gap-1"><Shield className="w-3 h-3" /> Admin</span>
                        ) : 'User'}
                      </span>
                    </td>
                    <td className="p-4 hidden lg:table-cell">
                      <span className="text-gray-400 text-sm">
                        {new Date(user.date_joined).toLocaleDateString('en-IN')}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`badge text-xs ${user.is_active ? 'badge-success' : 'badge-danger'}`}>
                        {user.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredUsers.length === 0 && (
              <div className="p-8 text-center text-gray-400">No users found</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;

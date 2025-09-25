import React, { useState } from "react";
import Button from "../components/atoms/Button";
import AddUserModal from "./AddUserModal";

interface User {
  id: number;
  name: string;
  email: string;
}

const TenantAdminDashboard: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [users, setUsers] = useState<User[]>([
    { id: 1, name: "Alice", email: "alice@example.com" },
    { id: 2, name: "Bob", email: "bob@example.com" },
  ]);

  const handleAddUser = (user: User) => {
    setUsers([...users, user]);
  };

  return (
    <div className="max-w-3xl mx-auto mt-12">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Query Platform - Tenant Admin Dashboard</h1>
        <Button onClick={() => setShowModal(true)}>Add User</Button>
      </div>

      <table className="w-full border border-gray-300 rounded">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-2 border">Name</th>
            <th className="p-2 border">Email</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id}>
              <td className="p-2 border">{u.name}</td>
              <td className="p-2 border">{u.email}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <AddUserModal 
          onClose={() => setShowModal(false)} 
          onAddUser={handleAddUser} 
        />
      )}
    </div>
  );
};

export default TenantAdminDashboard;

import React, { useState } from "react";
import Button from "../components/atoms/Button";

interface TenantRequest {
  id: number;
  companyName: string;
  email: string;
  contactName: string;
  status: "pending" | "approved" | "rejected";
}

const AdminDashboard: React.FC = () => {
  const [requests, setRequests] = useState<TenantRequest[]>([
    {
      id: 1,
      companyName: "Acme Corp",
      email: "admin@acme.com",
      contactName: "John Doe",
      status: "pending"
    },
    {
      id: 2,
      companyName: "Tech Solutions",
      email: "contact@techsolutions.com",
      contactName: "Jane Smith",
      status: "pending"
    }
  ]);

  const handleApprove = (id: number) => {
    setRequests(requests.map(req => 
      req.id === id ? { ...req, status: "approved" } : req
    ));
    alert("Tenant approved! Credentials sent via email.");
  };

  const handleReject = (id: number) => {
    setRequests(requests.map(req => 
      req.id === id ? { ...req, status: "rejected" } : req
    ));
    alert("Tenant request rejected.");
  };

  return (
    <div className="max-w-4xl mx-auto mt-12 p-6">
      <h1 className="text-3xl font-bold mb-6">Query Platform Admin Dashboard</h1>
      <h2 className="text-xl font-semibold mb-4">Pending Tenant Requests</h2>
      
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 text-left">Company</th>
              <th className="p-4 text-left">Contact</th>
              <th className="p-4 text-left">Email</th>
              <th className="p-4 text-left">Status</th>
              <th className="p-4 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map(request => (
              <tr key={request.id} className="border-t">
                <td className="p-4">{request.companyName}</td>
                <td className="p-4">{request.contactName}</td>
                <td className="p-4">{request.email}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-sm ${
                    request.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                    request.status === "approved" ? "bg-green-100 text-green-800" :
                    "bg-red-100 text-red-800"
                  }`}>
                    {request.status}
                  </span>
                </td>
                <td className="p-4">
                  {request.status === "pending" && (
                    <div className="flex gap-2">
                      <Button 
                        onClick={() => handleApprove(request.id)}
                        className="bg-green-600 hover:bg-green-700 text-sm px-3 py-1"
                      >
                        Approve
                      </Button>
                      <Button 
                        onClick={() => handleReject(request.id)}
                        className="bg-red-600 hover:bg-red-700 text-sm px-3 py-1"
                      >
                        Reject
                      </Button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;

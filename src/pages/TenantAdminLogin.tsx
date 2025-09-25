import React, { useState } from "react";
import FormField from "../components/molecules/FormField";
import Button from "../components/atoms/Button";

const TenantAdminLogin: React.FC = () => {
  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock login - in real app, this would validate credentials
    if (form.email && form.password) {
      alert("Login successful! Redirecting to dashboard...");
      // In a real app, you would redirect to the tenant admin dashboard
    } else {
      alert("Please fill in all fields");
    }
  };

  return (
    <div className="max-w-md mx-auto mt-16 p-6 bg-white shadow-md rounded">
      <h1 className="text-2xl font-bold mb-6 text-center">Query Platform - Tenant Admin Login</h1>
      <form onSubmit={handleSubmit}>
        <FormField
          label="Email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Your email"
          type="email"
          required
        />
        <FormField
          label="Password"
          name="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Your password"
          type="password"
          required
        />
        <Button type="submit" className="w-full">Login</Button>
      </form>
      <p className="text-sm text-gray-600 mt-4 text-center">
        Demo: Use any email and password to login
      </p>
    </div>
  );
};

export default TenantAdminLogin;

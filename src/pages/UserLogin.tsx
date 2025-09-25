import React, { useState } from "react";
import FormField from "../components/molecules/FormField";
import Button from "../components/atoms/Button";

const UserLogin: React.FC = () => {
  const [form, setForm] = useState({
    tenantKey: "",
    email: "",
    password: ""
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock login - in real app, this would validate credentials with tenant key
    if (form.tenantKey && form.email && form.password) {
      alert(`Login successful! Welcome to tenant: ${form.tenantKey}`);
      // In a real app, you would redirect to the user dashboard
    } else {
      alert("Please fill in all fields");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-2xl border border-white/20">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            User Login
          </h1>
          <p className="text-gray-600">Access your tenant's query resources</p>
        </div>
      <form onSubmit={handleSubmit}>
        <FormField
          label="Tenant Key"
          name="tenantKey"
          value={form.tenantKey}
          onChange={handleChange}
          placeholder="Your tenant key"
          required
        />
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
        <Button type="submit" className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200">
          Login
        </Button>
      </form>
      <p className="text-sm text-gray-500 mt-6 text-center bg-gray-50 p-3 rounded-lg">
        Demo: Use any tenant key, email and password to login
      </p>
      </div>
    </div>
  );
};

export default UserLogin;

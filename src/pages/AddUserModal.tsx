import React, { useState } from "react";
import Button from "../components/atoms/Button";
import FormField from "../components/molecules/FormField";

interface User {
  id: number;
  name: string;
  email: string;
}

interface AddUserModalProps {
  onClose: () => void;
  onAddUser: (user: User) => void;
}

const AddUserModal: React.FC<AddUserModalProps> = ({ onClose, onAddUser }) => {
  const [form, setForm] = useState({ name: "", email: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddUser({ id: Date.now(), ...form });
    alert(`User credentials sent to ${form.email}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
      <div className="bg-white p-6 rounded shadow-md w-96">
        <h2 className="text-xl font-bold mb-4">Add User</h2>
        <form onSubmit={handleSubmit}>
          <FormField 
            label="Name" 
            name="name" 
            value={form.name} 
            onChange={handleChange} 
            required 
          />
          <FormField 
            label="Email" 
            name="email" 
            value={form.email} 
            onChange={handleChange} 
            type="email" 
            required 
          />
          <div className="flex justify-end mt-4">
            <Button 
              type="button" 
              onClick={onClose} 
              className="mr-2 bg-gray-400 hover:bg-gray-500"
            >
              Cancel
            </Button>
            <Button type="submit">Add User</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddUserModal;

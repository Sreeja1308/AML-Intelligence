import { useState } from "react";
import api from "../api";

export default function TransactionForm() {
  const [form, setForm] = useState({
    sender_id: "",
    receiver_id: "",
    amount: "",
    timestamp: ""
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // Validate inputs
      if (!form.sender_id || !form.receiver_id || !form.amount) {
        alert("Please fill all required fields");
        return;
      }

      const response = await api.post("/transactions", {
        transactions: [{
          sender_id: parseInt(form.sender_id),
          receiver_id: parseInt(form.receiver_id),
          amount: parseFloat(form.amount),
          timestamp: form.timestamp || new Date().toISOString().split('T')[0]
        }]
      });

      alert(`✅ Transaction Added Successfully!`);
      
      // Clear form
      setForm({
        sender_id: "",
        receiver_id: "",
        amount: "",
        timestamp: ""
      });
    } catch (error) {
      console.error("Error adding transaction:", error);
      alert("❌ Failed to add transaction. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Sender ID *</label>
        <input
          type="number"
          name="sender_id"
          placeholder="Enter sender ID"
          className="w-full p-3 bg-white/10 border border-white/20 rounded-xl text-white"
          value={form.sender_id}
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Receiver ID *</label>
        <input
          type="number"
          name="receiver_id"
          placeholder="Enter receiver ID"
          className="w-full p-3 bg-white/10 border border-white/20 rounded-xl text-white"
          value={form.receiver_id}
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Amount ($) *</label>
        <input
          type="number"
          name="amount"
          placeholder="Enter amount"
          step="0.01"
          min="0.01"
          className="w-full p-3 bg-white/10 border border-white/20 rounded-xl text-white"
          value={form.amount}
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Date</label>
        <input
          type="date"
          name="timestamp"
          className="w-full p-3 bg-white/10 border border-white/20 rounded-xl text-white"
          value={form.timestamp}
          onChange={handleChange}
        />
      </div>

      <button
        type="submit"
        className="button-primary"
        disabled={submitting}
      >
        {submitting ? "Adding..." : "Submit Transaction"}
      </button>
    </form>
  );
}
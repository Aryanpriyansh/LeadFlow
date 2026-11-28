
import { useEffect, useState } from "react";
import "./App.css";

const API = "https://leadflow-ji6x.onrender.com/api/leads";

function App() {
  const [leads, setLeads] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  const emptyForm = {
    name: "",
    company: "",
    email: "",
    service: "",
    budget: "",
    status: "New",
  };

  const [form, setForm] = useState(emptyForm);

  const fetchLeads = async () => {
    const response = await fetch(API);
    const data = await response.json();
    setLeads(data);
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = {
      ...form,
      budget: Number(form.budget),
    };

    if (editId) {
      await fetch(`${API}/${editId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    } else {
      await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    }

    setForm(emptyForm);
    setShowForm(false);
    setEditId(null);
    fetchLeads();
  };

  const handleEdit = (lead) => {
    setForm({
      ...lead,
      budget: String(lead.budget),
    });
    setEditId(lead.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this lead?")) return;

    await fetch(`${API}/${id}`, { method: "DELETE" });
    fetchLeads();
  };

  const qualified = leads.filter(l => l.status === "Qualified").length;
  const won = leads.filter(l => l.status === "Won").length;

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>LeadFlow.</h2>
        <p className="menu-label">WORKSPACE</p>
        <div className="menu active">▦ Dashboard</div>
        <div className="menu">♧ All Leads</div>
        <div className="menu">◷ Pipeline</div>
      </aside>

      <main className="main">
        <header>
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back! Here's your sales overview.</p>
          </div>
          <span className="avatar">A</span>
        </header>

        <section className="stats">
          <div className="stat-card">
            <p>Total Leads</p>
            <h2>{leads.length}</h2>
          </div>
          <div className="stat-card">
            <p>Qualified Leads</p>
            <h2>{qualified}</h2>
          </div>
          <div className="stat-card">
            <p>Won Deals</p>
            <h2>{won}</h2>
          </div>
        </section>

        <section className="table-card">
          <div className="table-header">
            <div>
              <h2>All Leads</h2>
              <p>Manage your potential customers.</p>
            </div>

            <button onClick={() => {
              setForm(emptyForm);
              setEditId(null);
              setShowForm(true);
            }}>
              + Add Lead
            </button>
          </div>

          {showForm && (
            <form className="lead-form" onSubmit={handleSubmit}>
              <h3>{editId ? "Edit Lead" : "Add New Lead"}</h3>

              <input name="name" placeholder="Full Name"
                value={form.name} onChange={handleChange} required />

              <input name="company" placeholder="Company"
                value={form.company} onChange={handleChange} />

              <input name="email" type="email" placeholder="Email"
                value={form.email} onChange={handleChange} />

              <input name="service" placeholder="Interested Service"
                value={form.service} onChange={handleChange} />

              <input name="budget" type="number" min="0"
                placeholder="Budget (₹)" value={form.budget}
                onChange={handleChange} required />

              <select name="status" value={form.status}
                onChange={handleChange}>
                {["New", "Contacted", "Qualified", "Proposal", "Won", "Lost"].map(status => (
                  <option key={status}>{status}</option>
                ))}
              </select>

              <div className="form-actions">
                <button type="submit">
                  {editId ? "Save Changes" : "Create Lead"}
                </button>
                <button type="button" className="cancel-btn"
                  onClick={() => setShowForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Company</th>
                  <th>Service</th>
                  <th>Budget</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {leads.map(lead => (
                  <tr key={lead.id}>
                    <td>{lead.name}</td>
                    <td>{lead.company}</td>
                    <td>{lead.service}</td>
                    <td>₹{Number(lead.budget).toLocaleString("en-IN")}</td>
                    <td><span className="status">{lead.status}</span></td>
                    <td>
                      <button className="edit-btn"
                        onClick={() => handleEdit(lead)}>
                        Edit
                      </button>
                      <button className="delete-btn"
                        onClick={() => handleDelete(lead.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;

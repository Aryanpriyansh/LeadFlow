
import { useEffect, useState } from "react";
import "./App.css";

const API = "https://leadflow-ji6x.onrender.com/api/leads";

const STATUSES = ["New", "Contacted", "Qualified", "Proposal", "Won", "Lost"];

const emptyForm = {
  name: "",
  company: "",
  email: "",
  service: "",
  budget: "",
  status: "New",
};

function App() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchLeads = async () => {
    try {
      setError("");
      const response = await fetch(API);

      if (!response.ok) {
        throw new Error("Unable to load leads.");
      }

      const data = await response.json();
      setLeads(data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const qualified = leads.filter(
    (lead) => lead.status === "Qualified"
  ).length;

  const won = leads.filter(
    (lead) => lead.status === "Won"
  ).length;

  const pipelineValue = leads
    .filter((lead) => !["Won", "Lost"].includes(lead.status))
    .reduce((total, lead) => total + Number(lead.budget || 0), 0);

  const filteredLeads = leads.filter((lead) => {
    const query = search.toLowerCase();

    const matchesSearch =
      lead.name?.toLowerCase().includes(query) ||
      lead.company?.toLowerCase().includes(query) ||
      lead.email?.toLowerCase().includes(query);

    const matchesStatus =
      filter === "All" || lead.status === filter;

    return matchesSearch && matchesStatus;
  });

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const openAddForm = () => {
    setForm(emptyForm);
    setEditId(null);
    setShowForm(true);
  };

  const openEditForm = (lead) => {
    setForm({
      ...lead,
      budget: String(lead.budget ?? ""),
    });
    setEditId(lead.id);
    setShowForm(true);
  };

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);

    const data = {
      ...form,
      budget: Number(form.budget),
    };

    try {
      const response = await fetch(
        editId ? `${API}/${editId}` : API,
        {
          method: editId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      );

      if (!response.ok) {
        throw new Error("Could not save the lead.");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditId(null);
      await fetchLeads();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this lead permanently?")) return;

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Could not delete the lead.");
      }

      await fetchLeads();
    } catch (err) {
      alert(err.message);
    }
  };

  const getInitials = (name = "") =>
    name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  const statusClass = (status) =>
    `status-badge status-${status?.toLowerCase()}`;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">L</div>
          <span>LeadFlow<span className="brand-dot">.</span></span>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          <button
            className={activePage === "Dashboard" ? "nav-item active" : "nav-item"}
            onClick={() => setActivePage("Dashboard")}
          >
            <span>▦</span> Dashboard
          </button>

          <button
            className={activePage === "Leads" ? "nav-item active" : "nav-item"}
            onClick={() => setActivePage("Leads")}
          >
            <span>♧</span> All Leads
          </button>

          <button
            className={activePage === "Pipeline" ? "nav-item active" : "nav-item"}
            onClick={() => setActivePage("Pipeline")}
          >
            <span>◷</span> Pipeline
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <div className="help-icon">✦</div>
            <div>
              <strong>Need a hand?</strong>
              <p>Manage your growth with LeadFlow.</p>
            </div>
          </div>

          <div className="profile">
            <div className="profile-avatar">A</div>
            <div className="profile-info">
              <strong>Admin</strong>
              <span>Workspace owner</span>
            </div>
            <span className="profile-menu">•••</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> {activePage}
          </div>

          <div className="topbar-right">
            <div className="connection-status">
              <span className="online-dot"></span>
              Connected
            </div>
            <div className="top-avatar">A</div>
          </div>
        </header>

        <div className="page-content">
          <section className="page-heading">
            <div>
              <div className="eyebrow">YOUR SALES WORKSPACE</div>
              <h1>{activePage === "Dashboard" ? "Overview" : activePage}</h1>
              <p>
                {activePage === "Dashboard"
                  ? "Track your leads, manage relationships and grow your business."
                  : activePage === "Leads"
                  ? "All your potential customers, in one place."
                  : "Keep track of every opportunity in your sales journey."}
              </p>
            </div>

            <button className="primary-button" onClick={openAddForm}>
              <span>＋</span> Add new lead
            </button>
          </section>

          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-top">
                <span>Total leads</span>
                <span className="stat-icon purple">♧</span>
              </div>
              <div className="stat-value">{leads.length}</div>
              <div className="stat-note">Across your workspace</div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Qualified leads</span>
                <span className="stat-icon blue">✧</span>
              </div>
              <div className="stat-value">{qualified}</div>
              <div className="stat-note">Ready for the next step</div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Won deals</span>
                <span className="stat-icon green">✓</span>
              </div>
              <div className="stat-value">{won}</div>
              <div className="stat-note">Successfully converted</div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Pipeline value</span>
                <span className="stat-icon orange">₹</span>
              </div>
              <div className="stat-value currency-value">
                {formatCurrency(pipelineValue)}
              </div>
              <div className="stat-note">Active opportunities</div>
            </div>
          </section>

          <section className="leads-section">
            <div className="section-heading">
              <div>
                <h2>
                  {activePage === "Pipeline" ? "Sales pipeline" : "All leads"}
                </h2>
                <p>Manage and track your customer relationships.</p>
              </div>
              <span className="lead-count">{filteredLeads.length} records</span>
            </div>

            <div className="toolbar">
              <div className="search-box">
                <span>⌕</span>
                <input
                  type="text"
                  placeholder="Search leads or companies..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <select
                className="filter-select"
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
              >
                <option value="All">All statuses</option>
                {STATUSES.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>

            {error && <div className="error-message">{error}</div>}

            {loading ? (
              <div className="empty-state">Loading your leads...</div>
            ) : filteredLeads.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">♧</div>
                <h3>No leads found</h3>
                <p>Try another search or add your first lead.</p>
                <button className="primary-button" onClick={openAddForm}>
                  ＋ Add a lead
                </button>
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="leads-table">
                  <thead>
                    <tr>
                      <th>CONTACT</th>
                      <th>COMPANY</th>
                      <th>SERVICE</th>
                      <th>BUDGET</th>
                      <th>STATUS</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredLeads.map((lead) => (
                      <tr key={lead.id}>
                        <td>
                          <div className="contact-cell">
                            <div className="contact-avatar">
                              {getInitials(lead.name)}
                            </div>
                            <div>
                              <strong>{lead.name}</strong>
                              <span>{lead.email || "No email added"}</span>
                            </div>
                          </div>
                        </td>
                        <td className="company-cell">{lead.company || "—"}</td>
                        <td>{lead.service || "—"}</td>
                        <td className="budget-cell">
                          {formatCurrency(lead.budget)}
                        </td>
                        <td>
                          <span className={statusClass(lead.status)}>
                            {lead.status}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button
                              className="icon-button"
                              title="Edit lead"
                              onClick={() => openEditForm(lead)}
                            >
                              ✎
                            </button>
                            <button
                              className="icon-button delete-action"
                              title="Delete lead"
                              onClick={() => handleDelete(lead.id)}
                            >
                              ×
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <footer className="page-footer">
            <span>© 2026 LeadFlow</span>
            <span>Built for better customer relationships.</span>
          </footer>
        </div>
      </main>

      {showForm && (
        <div className="modal-overlay" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setShowForm(false);
        }}>
          <form className="lead-modal" onSubmit={handleSubmit}>
            <div className="modal-heading">
              <div>
                <h2>{editId ? "Edit lead" : "Add a new lead"}</h2>
                <p>Enter the details of your potential customer.</p>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <label>
              Full name *
              <input
                name="name"
                placeholder="e.g. Rahul Sharma"
                value={form.name}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Company
              <input
                name="company"
                placeholder="Company name"
                value={form.company}
                onChange={handleChange}
              />
            </label>

            <label>
              Email address
              <input
                name="email"
                type="email"
                placeholder="name@company.com"
                value={form.email}
                onChange={handleChange}
              />
            </label>

            <label>
              Interested service
              <input
                name="service"
                placeholder="e.g. Performance Marketing"
                value={form.service}
                onChange={handleChange}
              />
            </label>

            <div className="form-row">
              <label>
                Budget (₹) *
                <input
                  name="budget"
                  type="number"
                  min="0"
                  placeholder="150000"
                  value={form.budget}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Status
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  {STATUSES.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving ? "Saving..." : editId ? "Save changes" : "Create lead"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;


import { randomUUID } from "crypto";

let leads = [
  {
    id: randomUUID(),
    name: "Rahul Sharma",
    company: "Acme Technologies",
    email: "rahul@example.com",
    service: "Performance Marketing",
    budget: 200000,
    status: "Qualified",
  },
  {
    id: randomUUID(),
    name: "Priya Mehta",
    company: "Growth Labs",
    email: "priya@example.com",
    service: "Lead Generation",
    budget: 100000,
    status: "New",
  },
];

export function getLeads() {
  return leads;
}

export function addLead(data) {
  const lead = {
    id: randomUUID(),
    ...data,
    status: data.status || "New",
  };

  leads.push(lead);
  return lead;
}

export function updateLead(id, data) {
  const index = leads.findIndex((lead) => lead.id === id);

  if (index === -1) return null;

  leads[index] = { ...leads[index], ...data, id };
  return leads[index];
}

export function deleteLead(id) {
  const existing = leads.find((lead) => lead.id === id);

  if (!existing) return false;

  leads = leads.filter((lead) => lead.id !== id);
  return true;
}

import { useState, useMemo } from "react";

const GENDERS = ["Male", "Female", "Other"];

const createId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export default function App() {
  const [members, setMembers] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    name: "",
    gender: "",
    dob: "",
    fatherId: "",
    motherId: "",
  });

  const selectedMember = useMemo(
    () => members.find((m) => m.id === selectedId) || null,
    [members, selectedId]
  );

  const filteredMembers = useMemo(() => {
    if (!search.trim()) return members;
    const q = search.toLowerCase();
    return members.filter((m) => m.name.toLowerCase().includes(q));
  }, [search, members]);

  const roots = useMemo(
    () => members.filter((m) => !m.fatherId && !m.motherId),
    [members]
  );

  const getChildren = (id) =>
    members.filter((m) => m.fatherId === id || m.motherId === id);

  const getParents = (member) => {
    if (!member) return { father: null, mother: null };
    return {
      father: member.fatherId
        ? members.find((m) => m.id === member.fatherId)
        : null,
      mother: member.motherId
        ? members.find((m) => m.id === member.motherId)
        : null,
    };
  };

  const getSiblings = (member) => {
    if (!member) return [];
    return members.filter((m) => {
      if (m.id === member.id) return false;
      const shareFather = m.fatherId && m.fatherId === member.fatherId;
      const shareMother = m.motherId && m.motherId === member.motherId;
      return shareFather || shareMother;
    });
  };

  const startCreate = () => {
    setEditingId(null);
    setForm({
      name: "",
      gender: "",
      dob: "",
      fatherId: "",
      motherId: "",
    });
  };

  const startEdit = (member) => {
    setEditingId(member.id);
    setForm({
      name: member.name || "",
      gender: member.gender || "",
      dob: member.dob || "",
      fatherId: member.fatherId || "",
      motherId: member.motherId || "",
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      alert("Name is required");
      return;
    }

    const fatherId = form.fatherId || null;
    const motherId = form.motherId || null;

    if (editingId) {
      setMembers((prev) =>
        prev.map((m) =>
          m.id === editingId
            ? {
                ...m,
                name: form.name.trim(),
                gender: form.gender,
                dob: form.dob,
                fatherId,
                motherId,
              }
            : m
        )
      );
      setSelectedId(editingId);
    } else {
      const newId = createId();
      const newMember = {
        id: newId,
        name: form.name.trim(),
        gender: form.gender,
        dob: form.dob,
        fatherId,
        motherId,
      };
      setMembers((prev) => [...prev, newMember]);
      setSelectedId(newId);
    }

    startCreate();
  };

  const handleDelete = (id) => {
    const m = members.find((x) => x.id === id);
    if (!m) return;
    if (!window.confirm(`Delete ${m.name}?`)) return;

    setMembers((prev) => prev.filter((x) => x.id !== id));
    setSelectedId(null);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(members, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "family-tree.json";
    a.click();
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (!Array.isArray(data)) {
          alert("Invalid JSON");
          return;
        }
        setMembers(data);
        setSelectedId(data[0]?.id ?? null);
        alert("Imported successfully!");
      } catch {
        alert("JSON error");
      }
    };

    reader.readAsText(file);
  };

  const renderTreeNode = (member) => {
    const children = getChildren(member.id);

    return (
      <div key={member.id} className="pl-4 border-l border-slate-700">
        <button
          onClick={() => setSelectedId(member.id)}
          className={`mb-1 px-2 py-1 rounded ${
            selectedId === member.id
              ? "bg-emerald-600/30 text-emerald-200"
              : "hover:bg-slate-800"
          }`}
        >
          {member.name}
        </button>
        {children.length > 0 && (
          <div className="ml-4 space-y-1">
            {children.map((child) => renderTreeNode(child))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen p-6 flex justify-center bg-slate-950 text-slate-100">
      <div className="max-w-6xl w-full grid md:grid-cols-2 gap-6">

        
        <div className="space-y-4">
          
         
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
            <h2 className="text-lg font-semibold mb-2">
              {editingId ? "Edit Member" : "Add Member"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Full name"
                className="w-full px-3 py-2 rounded bg-slate-800 border border-slate-700"
              />

              <div className="grid grid-cols-2 gap-3">
                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  className="px-3 py-2 rounded bg-slate-800 border border-slate-700"
                >
                  <option value="">Gender</option>
                  {GENDERS.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>

                <input
                  type="date"
                  name="dob"
                  value={form.dob}
                  onChange={handleChange}
                  className="px-3 py-2 rounded bg-slate-800 border border-slate-700"
                />
              </div>

              <select
                name="fatherId"
                value={form.fatherId}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded bg-slate-800 border border-slate-700"
              >
                <option value="">Select Father</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>

              <select
                name="motherId"
                value={form.motherId}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded bg-slate-800 border border-slate-700"
              >
                <option value="">Select Mother</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>

              <button className="bg-emerald-500 px-4 py-2 rounded text-slate-900 font-semibold">
                {editingId ? "Update" : "Add"}
              </button>
            </form>
          </div>

        
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
            <h2 className="text-lg font-semibold mb-3">Search</h2>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search members..."
              className="w-full px-3 py-2 rounded bg-slate-800 border border-slate-700"
            />
            <div className="mt-3 space-y-1 max-h-40 overflow-y-auto">
              {filteredMembers.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSelectedId(m.id)}
                  className="block w-full text-left px-2 py-1 rounded hover:bg-slate-700"
                >
                  {m.name}
                </button>
              ))}
            </div>
          </div>

        </div>

       
        <div className="space-y-4">

        
          <div className="flex items-center justify-between bg-slate-900 p-4 rounded-xl border border-slate-800">
            <button
              onClick={handleExport}
              className="px-3 py-2 bg-emerald-600 rounded text-slate-900 font-semibold"
            >
              Export JSON
            </button>

            <label className="cursor-pointer px-3 py-2 bg-slate-700 rounded">
              Import JSON
              <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
            </label>
          </div>

         
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
            <h2 className="text-lg font-semibold mb-3">Family Tree</h2>

            {roots.length === 0 ? (
              <p className="text-slate-500 text-sm">No roots found.</p>
            ) : (
              roots.map((root) => <div key={root.id}>{renderTreeNode(root)}</div>)
            )}
          </div>

        
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
            <h2 className="text-lg font-semibold mb-3">Member Details</h2>

            {!selectedMember ? (
              <p className="text-slate-500 text-sm">Select someone from the tree.</p>
            ) : (
              <div className="space-y-2">
                <h3 className="text-xl font-bold">{selectedMember.name}</h3>
                <p>Gender: {selectedMember.gender || "-"}</p>
                <p>DOB: {selectedMember.dob || "-"}</p>

                <hr className="border-slate-700" />

                <p className="font-semibold">Parents:</p>
                <p>Father: {getParents(selectedMember).father?.name || "-"}</p>
                <p>Mother: {getParents(selectedMember).mother?.name || "-"}</p>

                <p className="font-semibold mt-3">Children:</p>
                {getChildren(selectedMember.id).map((c) => (
                  <p key={c.id}>• {c.name}</p>
                )) || "-"}

                <p className="font-semibold mt-3">Siblings:</p>
                {getSiblings(selectedMember).map((s) => (
                  <p key={s.id}>• {s.name}</p>
                )) || "-"}

                <button
                  onClick={() => startEdit(selectedMember)}
                  className="mt-4 px-3 py-2 rounded bg-slate-700 hover:bg-slate-600"
                >
                  Edit
                </button>

                <button
                  onClick={() => handleDelete(selectedMember.id)}
                  className="mt-4 ml-3 px-3 py-2 bg-red-600 rounded text-white"
                >
                  Delete
                </button>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import axios from "axios";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Building2,
  Eye,
  X,
  AlertTriangle,
} from "lucide-react";
import Toast from "../components/ui/Toast";

const API_BASE = import.meta.env.VITE_API_BASE_URL;

const inputClass = "w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-solid)] px-3.5 py-2.5 text-sm font-medium text-[var(--text)] outline-none transition-colors focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary-soft)]";
const labelClass = "mb-1.5 block text-sm font-bold text-[var(--text)]";

function Departments() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // "add" or "edit"
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [formData, setFormData] = useState({ name: "", code: "" });
  const [errors, setErrors] = useState({});
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toastType, setToastType] = useState("success");

  // Fetch departments
  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/api/departments`);
      setDepartments(res.data);
    } catch (err) {
      console.error("Fetch error:", err);
      setToastType("error");
      setToastMsg("Failed to load departments");
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  // Filter departments by search
  const filteredDepartments = departments.filter((dept) =>
    dept.name.toLowerCase().includes(search.toLowerCase()) ||
    dept.code.toLowerCase().includes(search.toLowerCase())
  );

  // Open modal for add
  const handleAdd = () => {
    setModalMode("add");
    setFormData({ name: "", code: "" });
    setErrors({});
    setShowModal(true);
  };

  // Open modal for edit
  const handleEdit = (dept) => {
    setModalMode("edit");
    setSelectedDepartment(dept);
    setFormData({ name: dept.name, code: dept.code });
    setErrors({});
    setShowModal(true);
  };

  // Open view modal
  const handleView = (dept) => {
    setSelectedDepartment(dept);
    setShowViewModal(true);
  };

  // Open delete modal
  const handleDeleteClick = (dept) => {
    setSelectedDepartment(dept);
    setShowDeleteModal(true);
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Department name is required";
    if (!formData.code.trim()) newErrors.code = "Department code is required";
    if (formData.code.length > 10) newErrors.code = "Code must be 10 characters or less";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submit (add/edit)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      if (modalMode === "add") {
        await axios.post(`${API_BASE}/api/departments`, formData);
        setToastType("success");
        setToastMsg("Department added successfully!");
      } else {
        await axios.put(`${API_BASE}/api/departments/${selectedDepartment.id}`, formData);
        setToastType("success");
        setToastMsg("Department updated successfully!");
      }
      setShowToast(true);
      setShowModal(false);
      fetchDepartments();
    } catch (err) {
      console.error("Submit error:", err);
      setToastType("error");
      setToastMsg(modalMode === "add" ? "Failed to add department" : "Failed to update department");
      setShowToast(true);
    }
  };

  // Handle delete confirm
  const handleDeleteConfirm = async () => {
    try {
      await axios.delete(`${API_BASE}/api/departments/${selectedDepartment.id}`);
      setToastType("success");
      setToastMsg("Department deleted successfully!");
      setShowToast(true);
      setShowDeleteModal(false);
      fetchDepartments();
    } catch (err) {
      console.error("Delete error:", err);
      setToastType("error");
      setToastMsg("Failed to delete department");
      setShowToast(true);
    }
  };

  // Format date
  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="flex flex-col gap-5 lg:gap-6">
      {/* Page header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
            Departments
          </h1>
          <p className="mt-1.5 text-sm font-semibold text-[var(--text-muted)]">
            Home <span className="text-[var(--text-soft)]">&gt;</span> Departments
          </p>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="btn-primary-gradient w-full shrink-0 sm:w-auto"
        >
          <Plus className="h-[18px] w-[18px]" strokeWidth={2.5} />
          Add Department
        </button>
      </header>

      {/* Search bar */}
      <section className="rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-4 shadow-[var(--shadow-card)] backdrop-blur-[18px] sm:p-5">
        <label className="relative min-w-0 flex-1 lg:min-w-[220px] lg:max-w-sm">
          <span className="sr-only">Search departments</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-soft)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search departments by name or code..."
            className="w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-solid)] py-2.5 pl-10 pr-3.5 text-sm font-medium text-[var(--text)] outline-none placeholder:text-[var(--text-soft)] focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary-soft)]"
          />
        </label>
      </section>

      {/* Departments table */}
      <section className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] shadow-[var(--shadow-card)] backdrop-blur-[18px]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left text-sm">
            <thead>
              <tr className="bg-[var(--surface-muted)] text-[11px] font-extrabold uppercase tracking-wide text-[var(--text-muted)]">
                <th className="w-16 px-4 py-3.5 text-center">Sr. No.</th>
                <th className="px-5 py-3.5 sm:px-6">Department Name</th>
                <th className="px-4 py-3.5">Code</th>
                <th className="px-4 py-3.5">Created At</th>
                <th className="px-5 py-3.5 sm:px-6">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-sm font-semibold text-[var(--text-muted)] sm:px-6">
                    Loading departments...
                  </td>
                </tr>
              ) : filteredDepartments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-sm font-semibold text-[var(--text-muted)] sm:px-6">
                    <div className="flex flex-col items-center gap-3">
                      <Building2 className="h-10 w-10 text-[var(--text-soft)]" />
                      <p>No departments found</p>
                      <p className="text-xs text-[var(--text-soft)]">
                        {search ? "Try a different search term" : "Add your first department to get started"}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredDepartments.map((dept, index) => (
                  <tr
                    key={dept.id}
                    className="border-b border-[var(--divider)] transition-colors last:border-b-0 hover:bg-[var(--primary-softer)]/50"
                  >
                    <td className="px-4 py-3.5 text-center text-sm font-bold text-[var(--text-muted)]">
                      {index + 1}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-[var(--text)] sm:px-6">
                      {dept.name}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex min-h-[26px] items-center rounded-[7px] bg-[var(--primary-soft)] px-2.5 text-xs font-extrabold text-[var(--primary-dark)]">
                        {dept.code}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-muted)]">
                      {formatDate(dept.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 sm:px-6">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`View ${dept.name}`}
                          onClick={() => handleView(dept)}
                          className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-soft)] bg-[var(--surface-solid)] text-[var(--text-muted)] transition-colors hover:border-[var(--border)] hover:text-[var(--primary-dark)]"
                        >
                          <Eye className="h-4 w-4" strokeWidth={2} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Edit ${dept.name}`}
                          onClick={() => handleEdit(dept)}
                          className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-soft)] bg-[var(--surface-solid)] text-[var(--text-muted)] transition-colors hover:border-[var(--border)] hover:text-[var(--primary-dark)]"
                        >
                          <Pencil className="h-4 w-4" strokeWidth={2} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${dept.name}`}
                          onClick={() => handleDeleteClick(dept)}
                          className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-soft)] bg-[var(--surface-solid)] text-[var(--danger)] transition-colors hover:border-[var(--danger-soft)] hover:bg-[var(--danger-soft)]"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={2} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Count */}
        {!loading && filteredDepartments.length > 0 && (
          <div className="border-t border-[var(--divider)] px-4 py-4 sm:px-6">
            <p className="text-sm font-semibold text-[var(--text-muted)]">
              Total: <span className="font-bold text-[var(--text)]">{filteredDepartments.length}</span> department{filteredDepartments.length !== 1 ? "s" : ""}
            </p>
          </div>
        )}
      </section>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="mx-4 max-w-md w-full rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-6 shadow-[var(--shadow-card)] backdrop-blur-[18px]">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--text)]">
                {modalMode === "add" ? "Add Department" : "Edit Department"}
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
              >
                <X className="h-5 w-5" strokeWidth={2} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label htmlFor="dept-name" className={labelClass}>Department Name</label>
                <input
                  id="dept-name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Computer Science And Engineering"
                  className={inputClass}
                />
                {errors.name && <p className="mt-1.5 text-xs font-semibold text-[var(--danger)]">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="dept-code" className={labelClass}>Department Code</label>
                <input
                  id="dept-code"
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. CSE"
                  maxLength={10}
                  className={inputClass}
                />
                {errors.code && <p className="mt-1.5 text-xs font-semibold text-[var(--danger)]">{errors.code}</p>}
              </div>

              <div className="mt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[var(--surface-solid)] px-5 text-sm font-bold text-[var(--text)] shadow-[var(--shadow-soft)] transition-colors hover:border-[var(--border)] hover:bg-[var(--primary-softer)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary-gradient min-h-[40px] px-5 text-sm font-bold"
                >
                  {modalMode === "add" ? "Add Department" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal */}
      {showViewModal && selectedDepartment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="mx-4 max-w-md w-full rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-6 shadow-[var(--shadow-card)] backdrop-blur-[18px]">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--text)]">Department Details</h2>
              <button
                type="button"
                onClick={() => setShowViewModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
              >
                <X className="h-5 w-5" strokeWidth={2} />
              </button>
            </div>

            <div className="flex flex-col gap-4">
              <div className="rounded-[var(--radius-md)] bg-[var(--surface-muted)] p-4">
                <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">Department Name</p>
                <p className="text-base font-bold text-[var(--text)]">{selectedDepartment.name}</p>
              </div>

              <div className="rounded-[var(--radius-md)] bg-[var(--surface-muted)] p-4">
                <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">Department Code</p>
                <p className="text-base font-bold text-[var(--text)]">{selectedDepartment.code}</p>
              </div>

              <div className="rounded-[var(--radius-md)] bg-[var(--surface-muted)] p-4">
                <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">Created At</p>
                <p className="text-base font-bold text-[var(--text)]">{formatDate(selectedDepartment.createdAt)}</p>
              </div>

              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowViewModal(false)}
                  className="btn-primary-gradient min-h-[40px] px-5 text-sm font-bold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedDepartment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="mx-4 max-w-md w-full rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-6 shadow-[var(--shadow-card)] backdrop-blur-[18px]">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--danger-soft)]">
                <AlertTriangle className="h-6 w-6 text-[var(--danger)]" strokeWidth={2} />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-[var(--text)]">Delete Department</h3>
                <p className="mt-2 text-sm text-[var(--text-muted)]">
                  Are you sure you want to delete <span className="font-semibold text-[var(--text)]">{selectedDepartment.name}</span>? This action cannot be undone.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
              >
                <X className="h-5 w-5" strokeWidth={2} />
              </button>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-soft)] bg-[var(--surface-solid)] px-5 text-sm font-bold text-[var(--text)] shadow-[var(--shadow-soft)] transition-colors hover:border-[var(--border)] hover:bg-[var(--primary-softer)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="inline-flex min-h-[40px] items-center justify-center rounded-[var(--radius-md)] border border-[var(--danger)] bg-[var(--danger)] px-5 text-sm font-bold text-white shadow-[var(--shadow-soft)] transition-colors hover:border-[var(--danger-dark)] hover:bg-[var(--danger-dark)]"
              >
                Delete Department
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {showToast && (
        <Toast type={toastType} message={toastMsg} onClose={() => setShowToast(false)} />
      )}
    </div>
  );
}

export default Departments;

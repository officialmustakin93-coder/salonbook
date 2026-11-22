"use client";

import { useEffect, useRef, useState } from "react";
import {
  serviceCategories,
  type AdminService,
  type CreateServiceInput,
  type ServiceCategory,
  type UpdateServiceInput,
} from "@/lib/admin-service-types";
import styles from "@/components/admin-dashboard.module.css";

type FormMode = "add" | "edit";

type ServiceFormData = {
  category: ServiceCategory;
  name: string;
  slug: string;
  description: string;
  price: string;
  durationMinutes: string;
  imageUrl: string;
  isActive: boolean;
};

type FormErrors = Partial<Record<keyof ServiceFormData, string>>;

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function emptyFormData(): ServiceFormData {
  return {
    category: "Hair",
    name: "",
    slug: "",
    description: "",
    price: "",
    durationMinutes: "",
    imageUrl: "",
    isActive: true,
  };
}

function validateForm(data: ServiceFormData): FormErrors {
  const errors: FormErrors = {};

  if (!data.name.trim()) {
    errors.name = "Service name is required.";
  }
  if (!data.slug.trim()) {
    errors.slug = "Service slug is required.";
  }
  if (!data.description.trim()) {
    errors.description = "Description is required.";
  }
  const price = Number(data.price);
  if (!data.price.trim() || Number.isNaN(price) || price < 0) {
    errors.price = "Price must be zero or greater.";
  }
  if (data.durationMinutes.trim() !== "") {
    const duration = Number(data.durationMinutes);
    if (Number.isNaN(duration) || duration < 1) {
      errors.durationMinutes = "Duration must be at least 1 minute.";
    }
  }
  if (!data.imageUrl.trim()) {
    errors.imageUrl = "Image URL is required.";
  }

  return errors;
}

async function fetchAdmin<T>(
  path: string,
  method: "GET" | "POST" | "PATCH" | "DELETE",
  body: unknown = undefined,
): Promise<T> {
  const response = await fetch(`/api/admin/services${path}`, {
    method,
    headers: {
      Accept: "application/json",
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(body ? { body: JSON.stringify(body) } : {}),
    },
    credentials: "same-origin",
    cache: "no-store",
  });

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error(`The admin service returned an invalid response.`);
  }

  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      !Array.isArray(payload) &&
      "error" in payload &&
      typeof (payload as Record<string, unknown>).error === "string"
        ? (payload as Record<string, unknown>).error
        : "The admin service request failed.";
    throw new Error(String(message));
  }

  return payload as T;
}

export default function AdminServiceManager() {
  const [services, setServices] = useState<AdminService[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [formMode, setFormMode] = useState<FormMode>("add");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState<ServiceFormData>(emptyFormData());
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [formLoading, setFormLoading] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [deletingServiceId, setDeletingServiceId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [refreshKey, setRefreshKey] = useState(0);

  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      setLoading(true);
      setErrorMessage("");
      try {
        const result = await fetchAdmin<{ services: AdminService[] }>(
          "",
          "GET",
        );
        if (!isMounted) return;
        const filtered =
          statusFilter === "all"
            ? result.services
            : statusFilter === "active"
              ? result.services.filter((service) => service.isActive)
              : result.services.filter((service) => !service.isActive);
        setServices(filtered);
      } catch (error) {
        if (isMounted) {
          if (error instanceof Error) {
            setErrorMessage(error.message);
          } else {
            setErrorMessage("Unable to load services. Please try again.");
          }
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    void load();
    return () => {
      isMounted = false;
    };
  }, [statusFilter, refreshKey]);

  function openAddForm() {
    setFormMode("add");
    setEditingServiceId(null);
    setFormData(emptyFormData());
    setFormErrors({});
    setIsFormOpen(true);
  }

  function openEditForm(service: AdminService) {
    setFormMode("edit");
    setEditingServiceId(service.id);
    setFormData({
      category: service.category,
      name: service.name,
      slug: service.slug,
      description: service.description,
      price: String(service.price),
      durationMinutes: String(service.durationMinutes ?? ""),
      imageUrl: service.imageUrl,
      isActive: service.isActive,
    });
    setFormErrors({});
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setFormData(emptyFormData());
    setFormErrors({});
    setEditingServiceId(null);
  }

  function handleInputChange(
    key: keyof ServiceFormData,
    value: string | boolean,
  ) {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (formErrors[key]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }

    if (key === "name" && formMode === "add") {
      setFormData((prev) => ({
        ...prev,
        slug: generateSlug(String(value)),
      }));
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    const errors = validateForm(formData);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      formRef.current?.focus();
      return;
    }

    setFormLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    const input: CreateServiceInput = {
      category: formData.category,
      name: formData.name.trim(),
      slug: formData.slug.trim().toLowerCase(),
      description: formData.description.trim(),
      price: Number(formData.price),
      durationMinutes:
        formData.durationMinutes.trim() === ""
          ? null
          : Number(formData.durationMinutes),
      imageUrl: formData.imageUrl.trim(),
      isActive: formData.isActive,
    };

    try {
      if (formMode === "add" && editingServiceId === null) {
        await fetchAdmin<{ data: { id: string } }>(
          "",
          "POST",
          input,
        );
        setSuccessMessage("Service created successfully.");
      } else if (formMode === "edit" && editingServiceId !== null) {
        const updateInput: UpdateServiceInput = {
          ...(formData.name.trim() ? { name: formData.name.trim() } : {}),
          ...(formData.slug.trim() ? { slug: formData.slug.trim() } : {}),
          ...(formData.description.trim()
            ? { description: formData.description.trim() }
            : {}),
          ...(formData.price.trim()
            ? { price: Number(formData.price) }
            : {}),
          ...(formData.durationMinutes.trim()
            ? {
              durationMinutes:
                formData.durationMinutes.trim() === ""
                  ? null
                  : Number(formData.durationMinutes),
            }
            : {}),
          ...(formData.imageUrl.trim()
            ? { imageUrl: formData.imageUrl.trim() }
            : {}),
          ...({ isActive: formData.isActive }),
        };
        await fetchAdmin<{ data: { id: string } }>(
          `/${encodeURIComponent(editingServiceId)}`,
          "PATCH",
          updateInput,
        );
        setSuccessMessage("Service updated successfully.");
      }

      closeForm();
      setRefreshKey((prev) => prev + 1);
    } catch (error) {
      if (error instanceof Error) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Service could not be saved. Please try again.");
      }
    } finally {
      setFormLoading(false);
    }
  }

  async function handleDelete(service: AdminService) {
    if (
      !window.confirm(`Delete "${service.name}"? This cannot be undone.`)
    ) {
      return;
    }

    setDeletingServiceId(service.id);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await fetchAdmin<{ data: { id: string } }>(
        `/${encodeURIComponent(service.id)}`,
        "DELETE",
      );
      setSuccessMessage("Service deleted successfully.");
      setRefreshKey((prev) => prev + 1);
    } catch (error) {
      if (error instanceof Error) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Service could not be deleted. Please try again.");
      }
    } finally {
      setDeletingServiceId(null);
    }
  }

  if (loading) {
    return (
      <section className={styles.page}>
        <p className={styles.sessionMessage} role="status">
          Loading services…
        </p>
      </section>
    );
  }

  return (
    <section className={styles.page} aria-labelledby="admin-services-heading">
      <header className={styles.pageHeader}>
        <span className="eyebrow">SalonBook Administration</span>
        <h1 id="admin-services-heading">Service Management</h1>
        <p>
          Add, edit, and organize salon services. Changes apply to the public
          service catalog immediately.
        </p>
      </header>

      {errorMessage && (
        <p className={styles.error} role="alert">
          {errorMessage}
        </p>
      )}
      {successMessage && (
        <p className={styles.status} role="status">
          {successMessage}
        </p>
      )}

      <div className={styles.filters}>
        <label>
          <span>Service status</span>
          <select
            defaultValue={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value as "all" | "active" | "inactive");
            }}
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
        <button
          type="button"
          className={`${styles.actionButton} ${styles.confirmAction}`}
          onClick={openAddForm}
        >
          Add Service
        </button>
      </div>

      {services.length > 0 ? (
        <div className={styles.bookingList}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #ece7de" }}>
                <th
                  style={{
                    textAlign: "left",
                    padding: "12px 8px",
                    fontSize: "11px",
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "var(--muted)",
                  }}
                >
                  Category
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "12px 8px",
                    fontSize: "11px",
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "var(--muted)",
                  }}
                >
                  Name
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "12px 8px",
                    fontSize: "11px",
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "var(--muted)",
                  }}
                >
                  Slug
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "12px 8px",
                    fontSize: "11px",
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "var(--muted)",
                  }}
                >
                  Price
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "12px 8px",
                    fontSize: "11px",
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "var(--muted)",
                  }}
                >
                  Duration
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "12px 8px",
                    fontSize: "11px",
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "var(--muted)",
                  }}
                >
                  Status
                </th>
                <th
                  style={{
                    textAlign: "right",
                    padding: "12px 8px",
                    fontSize: "11px",
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "var(--muted)",
                  }}
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {services.map((service) => (
                <tr
                  key={service.id}
                  style={{
                    borderBottom: "1px solid #ece7de",
                    padding: "12px 0",
                  }}
                >
                  <td style={{ padding: "12px 8px" }}>{service.category}</td>
                  <td style={{ padding: "12px 8px" }}>{service.name}</td>
                  <td style={{ padding: "12px 8px" }}>{service.slug}</td>
                  <td style={{ padding: "12px 8px" }}>
                    ৳{service.price.toFixed(2)}
                  </td>
                  <td style={{ padding: "12px 8px" }}>
                    {service.durationMinutes ?? "—"} min
                  </td>
                  <td style={{ padding: "12px 8px" }}>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "4px 10px",
                        border: "1px solid transparent",
                        borderRadius: "999px",
                        fontSize: "10px",
                        fontWeight: 800,
                        letterSpacing: "0.07em",
                        textTransform: "uppercase",
                        lineHeight: 1,
                        background: service.isActive
                          ? "#edf2eb"
                          : "#f9eee9",
                        color: service.isActive ? "#203b33" : "#7a3422",
                        borderColor: service.isActive
                          ? "#9aab9e"
                          : "#d7aaa0",
                      }}
                    >
                      {service.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td style={{ padding: "12px 8px", textAlign: "right" }}>
                    <button
                      type="button"
                      onClick={() => openEditForm(service)}
                      disabled={formLoading || deletingServiceId !== null}
                      style={{
                        padding: "6px 12px",
                        fontSize: "11px",
                        fontWeight: 800,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                        border: "1px solid var(--brand)",
                        borderRadius: "2px",
                        background: "var(--brand)",
                        color: "#fffefa",
                        cursor: "pointer",
                        marginRight: "6px",
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(service)}
                      disabled={formLoading || deletingServiceId !== null}
                      style={{
                        padding: "6px 12px",
                        fontSize: "11px",
                        fontWeight: 800,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                        border: "1px solid #d7aaa0",
                        borderRadius: "2px",
                        background: "#fffefa",
                        color: "#7a3422",
                        cursor: "pointer",
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className={styles.emptyState}>
          No services found. Add your first service below.
        </p>
      )}

      {isFormOpen && (
        <form
          ref={formRef}
          className={styles.dialog}
          onSubmit={handleSubmit}
        >
        <h3 style={{ margin: "0 0 16px", fontSize: "20px", fontWeight: 700 }}>
          {formMode === "add" ? "Add New Service" : "Edit Service"}
        </h3>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label style={{ fontSize: "12px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--brand)" }}>
              Category
            </label>
            <select
              value={formData.category}
              onChange={(event) =>
                handleInputChange("category", event.target.value as ServiceCategory)
              }
              style={{
                width: "100%",
                minHeight: "48px",
                padding: "0 14px",
                border: "1px solid #d5cec1",
                borderRadius: "2px",
                background: "#fbfaf6",
                font: "inherit",
                fontSize: "13px",
              }}
            >
              {serviceCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label style={{ fontSize: "12px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--brand)" }}>
              Name
            </label>
            <input
              value={formData.name}
              onChange={(event) =>
                handleInputChange("name", event.target.value)
              }
              style={{
                width: "100%",
                minHeight: "48px",
                padding: "0 14px",
                border: `1px solid ${formErrors.name ? "#d7aaa0" : "#d5cec1"}`,
                borderRadius: "2px",
                background: "#fbfaf6",
                font: "inherit",
                fontSize: "13px",
              }}
            />
            {formErrors.name && (
              <p style={{ color: "#7a3422", fontSize: "12px", margin: "4px 0 0" }}>
                {formErrors.name}
              </p>
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <label style={{ fontSize: "12px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--brand)" }}>
            Slug
          </label>
          <input
            value={formData.slug}
            onChange={(event) => handleInputChange("slug", event.target.value)}
            style={{
              width: "100%",
              minHeight: "48px",
              padding: "0 14px",
              border: `1px solid ${formErrors.slug ? "#d7aaa0" : "#d5cec1"}`,
              borderRadius: "2px",
              background: "#fbfaf6",
              font: "inherit",
              fontSize: "13px",
            }}
          />
          {formErrors.slug && (
            <p style={{ color: "#7a3422", fontSize: "12px", margin: "4px 0 0" }}>
              {formErrors.slug}
            </p>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <label style={{ fontSize: "12px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--brand)" }}>
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(event) =>
              handleInputChange("description", event.target.value)
            }
            rows={3}
            style={{
              width: "100%",
              minHeight: "96px",
              padding: "0 14px",
              border: `1px solid ${formErrors.description ? "#d7aaa0" : "#d5cec1"}`,
              borderRadius: "2px",
              background: "#fbfaf6",
              font: "inherit",
              fontSize: "13px",
            }}
          />
          {formErrors.description && (
            <p style={{ color: "#7a3422", fontSize: "12px", margin: "4px 0 0" }}>
              {formErrors.description}
            </p>
          )}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label style={{ fontSize: "12px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--brand)" }}>
              Price (৳)
            </label>
            <input
              type="number"
              value={formData.price}
              onChange={(event) =>
                handleInputChange("price", event.target.value)
              }
              style={{
                width: "100%",
                minHeight: "48px",
                padding: "0 14px",
                border: `1px solid ${formErrors.price ? "#d7aaa0" : "#d5cec1"}`,
                borderRadius: "2px",
                background: "#fbfaf6",
                font: "inherit",
                fontSize: "13px",
              }}
            />
            {formErrors.price && (
              <p style={{ color: "#7a3422", fontSize: "12px", margin: "4px 0 0" }}>
                {formErrors.price}
              </p>
            )}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label style={{ fontSize: "12px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--brand)" }}>
              Duration (min)
            </label>
            <input
              type="number"
              value={formData.durationMinutes}
              onChange={(event) =>
                handleInputChange("durationMinutes", event.target.value)
              }
              style={{
                width: "100%",
                minHeight: "48px",
                padding: "0 14px",
                border: `1px solid ${formErrors.durationMinutes ? "#d7aaa0" : "#d5cec1"}`,
                borderRadius: "2px",
                background: "#fbfaf6",
                font: "inherit",
                fontSize: "13px",
              }}
            />
            {formErrors.durationMinutes && (
              <p style={{ color: "#7a3422", fontSize: "12px", margin: "4px 0 0" }}>
                {formErrors.durationMinutes}
              </p>
            )}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label style={{ fontSize: "12px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--brand)" }}>
              Image URL
            </label>
            <input
              value={formData.imageUrl}
              onChange={(event) =>
                handleInputChange("imageUrl", event.target.value)
              }
              style={{
                width: "100%",
                minHeight: "48px",
                padding: "0 14px",
                border: `1px solid ${formErrors.imageUrl ? "#d7aaa0" : "#d5cec1"}`,
                borderRadius: "2px",
                background: "#fbfaf6",
                font: "inherit",
                fontSize: "13px",
              }}
            />
            {formErrors.imageUrl && (
              <p style={{ color: "#7a3422", fontSize: "12px", margin: "4px 0 0" }}>
                {formErrors.imageUrl}
              </p>
            )}
          </div>
        </div>

        <div style={{ marginTop: "20px", display: "flex", alignItems: "center", gap: "12px" }}>
          <input
            type="checkbox"
            checked={formData.isActive}
            onChange={(event) =>
              handleInputChange("isActive", event.target.checked)
            }
            style={{ width: "18px", height: "18px" }}
          />
          <label style={{ margin: "0", fontSize: "14px", color: "var(--foreground)" }}>
            Active (visible in public catalog)
          </label>
        </div>

        <div style={{ marginTop: "24px", display: "flex", gap: "12px", justifyContent: "flex-end" }}>
          <button
            type="button"
            onClick={closeForm}
            disabled={formLoading}
            style={{
              padding: "10px 20px",
              fontSize: "13px",
              fontWeight: 800,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              border: "1px solid var(--line)",
              borderRadius: "2px",
              background: "#fffefa",
              color: "var(--muted)",
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={formLoading}
            style={{
              padding: "10px 20px",
              fontSize: "13px",
              fontWeight: 800,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              border: "1px solid var(--brand)",
              borderRadius: "2px",
              background: "var(--brand)",
              color: "#fffefa",
              cursor: "pointer",
            }}
          >
            {formLoading ? "Saving…" : formMode === "add" ? "Create Service" : "Update Service"}
          </button>
        </div>
      </form>
      )}
    </section>
  );
}

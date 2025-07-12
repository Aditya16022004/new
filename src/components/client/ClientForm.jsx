import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown, faUpload, faTrash } from "@fortawesome/free-solid-svg-icons";

const ClientForm = () => {
  const { clientId } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!clientId;

  const [client, setClient] = useState({
    org_name: "",
    reg_number: "",
    client_type: "Direct",
    is_active: "Active",
    logo_url: "",
    contact_person_name: "",
    contact_person_mobile: "",
    contact_person_email: "",
    org_website: "",
    ho_address: "",
    country_id: "",
  });

  const [originalClient, setOriginalClient] = useState(null);
  const [countries, setCountries] = useState([]);
  const [logoPreview, setLogoPreview] = useState(null);
  const [popup, setPopup] = useState({ message: "", type: "" });

  useEffect(() => {
    if (isEditMode) {
      fetch(`${import.meta.env.VITE_API_BASE_URL}/client/${clientId}`)
        .then((res) => res.json())
        .then((data) => {
          setClient(data);
          setOriginalClient(data);
        })
        .catch(console.error);
    }
    fetch(`${import.meta.env.VITE_API_BASE_URL}/countries`)
      .then((res) => res.json())
      .then((data) => setCountries(data))
      .catch(console.error);
  }, [clientId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setClient((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoPreview(URL.createObjectURL(file));
      setClient((prev) => ({ ...prev, logo_file: file }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...client,
      is_active: client.is_active === "Active",
      updated_by: localStorage.getItem("userId"),
    };

    const method = isEditMode ? "PUT" : "POST";
    const endpoint = isEditMode
      ? `${import.meta.env.VITE_API_BASE_URL}/client/${clientId}`
      : `${import.meta.env.VITE_API_BASE_URL}/client`;

    try {
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to save client");

      setPopup({ message: isEditMode ? "Client updated" : "Client created", type: "success" });

      setTimeout(() => {
        navigate("/client");
      }, 1500);
    } catch (error) {
      console.error(error);
      setPopup({ message: error.message, type: "error" });
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this client?")) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/client/${clientId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed");

      setPopup({ message: "Client deleted", type: "success" });
      setTimeout(() => {
        navigate("/client");
      }, 1500);
    } catch (err) {
      console.error(err);
      setPopup({ message: err.message, type: "error" });
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">{isEditMode ? "Edit Client" : "Create Client"}</h1>

      {popup.message && (
        <div className={`mb-4 p-3 rounded ${popup.type === "error" ? "bg-red-500" : "bg-green-500"} text-white`}>
          {popup.message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input type="text" name="org_name" value={client.org_name} onChange={handleChange} placeholder="Client Name" className="p-2 border rounded" required />
        <input type="text" name="reg_number" value={client.reg_number} onChange={handleChange} placeholder="Registration Number" className="p-2 border rounded" disabled={isEditMode} />
        <select name="client_type" value={client.client_type} onChange={handleChange} className="p-2 border rounded">
          <option>Direct</option>
          <option>Indirect</option>
        </select>
        <select name="is_active" value={client.is_active} onChange={handleChange} className="p-2 border rounded">
          <option>Active</option>
          <option>Inactive</option>
        </select>
        <input type="text" name="contact_person_name" value={client.contact_person_name} onChange={handleChange} placeholder="Contact Person Name" className="p-2 border rounded" />
        <input type="email" name="contact_person_email" value={client.contact_person_email} onChange={handleChange} placeholder="Contact Email" className="p-2 border rounded" />
        <input type="text" name="contact_person_mobile" value={client.contact_person_mobile} onChange={handleChange} placeholder="Contact Mobile" className="p-2 border rounded" />
        <input type="text" name="org_website" value={client.org_website} onChange={handleChange} placeholder="Website" className="p-2 border rounded" />
        <input type="text" name="ho_address" value={client.ho_address} onChange={handleChange} placeholder="HO Address" className="p-2 border rounded" />
        <select name="country_id" value={client.country_id || ""} onChange={handleChange} className="p-2 border rounded">
          <option value="">Select Country</option>
          {countries.map((c) => (
            <option key={c.country_id} value={c.country_id}>
              {c.country_name}
            </option>
          ))}
        </select>

        <div className="flex flex-col">
          <input type="file" onChange={handleLogoChange} accept="image/*" className="mb-2" />
          {logoPreview || client.logo_url ? (
            <img src={logoPreview || client.logo_url} alt="Preview" className="w-32 h-32 object-contain border rounded" />
          ) : null}
        </div>

        <div className="flex gap-4 col-span-2 mt-4">
          <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">
            {isEditMode ? "Update Client" : "Create Client"}
          </button>
          <button type="button" onClick={() => navigate("/client")} className="px-4 py-2 bg-gray-400 text-white rounded">
            Cancel
          </button>
          {isEditMode && (
            <button type="button" onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded">
              <FontAwesomeIcon icon={faTrash} /> Delete
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default ClientForm;

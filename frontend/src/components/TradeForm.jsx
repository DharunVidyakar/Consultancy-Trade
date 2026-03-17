import { useEffect, useState } from "react";
import { api } from "../services/api";

const emptyPurchaseRow = {
  party: "",
  billNo: "",
  weight: "",
  rate: "",
  amount: "",
};

const emptySaleRow = {
  party: "",
  billNo: "",
  weight: "",
  rate: "",
  amount: "",
};

const initialState = {
  purchaseDate: "",
  saleDate: "",
  purchaseRows: [{ ...emptyPurchaseRow }],
  saleRows: [{ ...emptySaleRow }],
  transport: "",
  transportName: "",
  transportPhone: "",
};

export default function TradeForm({ refresh, editingTrade, onFinishEdit }) {
  const [form, setForm] = useState(initialState);
  const [saving, setSaving] = useState(false);
  const [expandedPurchaseRows, setExpandedPurchaseRows] = useState(new Set([0]));
  const [expandedSaleRows, setExpandedSaleRows] = useState(new Set([0]));

  useEffect(() => {
    if (editingTrade) {
      setForm({
        purchaseDate: editingTrade.purchaseDate || editingTrade.date || "",
        saleDate: editingTrade.saleDate || editingTrade.date || "",
        purchaseRows: [
          {
            party: editingTrade.purchaseParty || "",
            billNo: editingTrade.purchaseBillNo || "",
            weight: editingTrade.purchaseWeight ?? "",
            rate: editingTrade.purchaseRate ?? "",
            amount: editingTrade.purchaseAmount ?? "",
          },
        ],
        saleRows: [
          {
            party: editingTrade.saleParty || "",
            billNo: editingTrade.saleBillNo || "",
            weight: editingTrade.saleWeight ?? "",
            rate: editingTrade.saleRate ?? "",
            amount: editingTrade.saleAmount ?? "",
          },
        ],
        transport: editingTrade.transport || "",
        transportName: "",
        transportPhone: "",
      });
      setExpandedPurchaseRows(new Set([0]));
      setExpandedSaleRows(new Set([0]));
    } else {
      setForm(initialState);
      setExpandedPurchaseRows(new Set([0]));
      setExpandedSaleRows(new Set([0]));
    }
  }, [editingTrade]);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePurchaseRowChange = (index, field, value) => {
    setForm((prev) => {
      const rows = prev.purchaseRows.map((row, i) =>
        i === index ? { ...row, [field]: value } : row
      );
      const current = rows[index];
      const w = parseFloat(current.weight);
      const r = parseFloat(current.rate);
      rows[index] = {
        ...current,
        amount:
          !Number.isNaN(w) && !Number.isNaN(r) ? (w * r).toFixed(2) : "",
      };
      return { ...prev, purchaseRows: rows };
    });
  };

  const handleSaleRowChange = (index, field, value) => {
    setForm((prev) => {
      const rows = prev.saleRows.map((row, i) =>
        i === index ? { ...row, [field]: value } : row
      );
      const current = rows[index];
      const w = parseFloat(current.weight);
      const r = parseFloat(current.rate);
      rows[index] = {
        ...current,
        amount:
          !Number.isNaN(w) && !Number.isNaN(r) ? (w * r).toFixed(2) : "",
      };
      return { ...prev, saleRows: rows };
    });
  };

  const addPurchaseRow = () => {
    const newIndex = form.purchaseRows.length;
    setForm((prev) => ({
      ...prev,
      purchaseRows: [...prev.purchaseRows, { ...emptyPurchaseRow }],
    }));
    // Don't expand the new row - it will be collapsed by default
    setExpandedPurchaseRows(new Set([0])); // Only first row expanded
  };

  const togglePurchaseRow = (index) => {
    setExpandedPurchaseRows((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const removePurchaseRow = (index) => {
    if (form.purchaseRows.length > 1) {
      setForm((prev) => ({
        ...prev,
        purchaseRows: prev.purchaseRows.filter((_, i) => i !== index),
      }));
    }
  };

  const addSaleRow = () => {
    const newIndex = form.saleRows.length;
    setForm((prev) => ({
      ...prev,
      saleRows: [...prev.saleRows, { ...emptySaleRow }],
    }));
    // Don't expand the new row - it will be collapsed by default
    setExpandedSaleRows(new Set([0])); // Only first row expanded
  };

  const toggleSaleRow = (index) => {
    setExpandedSaleRows((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const removeSaleRow = (index) => {
    if (form.saleRows.length > 1) {
      setForm((prev) => ({
        ...prev,
        saleRows: prev.saleRows.filter((_, i) => i !== index),
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const purchaseParty = form.purchaseRows
        .map((r) => r.party)
        .filter(Boolean)
        .join(" | ");
      const purchaseBillNo = form.purchaseRows
        .map((r) => r.billNo)
        .filter(Boolean)
        .join(" | ");
      const saleParty = form.saleRows
        .map((r) => r.party)
        .filter(Boolean)
        .join(" | ");
      const saleBillNo = form.saleRows
        .map((r) => r.billNo)
        .filter(Boolean)
        .join(" | ");

      const purchaseWeightTotal = form.purchaseRows.reduce(
        (sum, r) => sum + (parseFloat(r.weight) || 0),
        0
      );
      const purchaseAmountTotal = form.purchaseRows.reduce(
        (sum, r) => sum + (parseFloat(r.amount) || 0),
        0
      );
      const saleWeightTotal = form.saleRows.reduce(
        (sum, r) => sum + (parseFloat(r.weight) || 0),
        0
      );
      const saleAmountTotal = form.saleRows.reduce(
        (sum, r) => sum + (parseFloat(r.amount) || 0),
        0
      );

      const payload = {
        purchaseDate: form.purchaseDate || undefined,
        saleDate: form.saleDate || undefined,
        date: form.purchaseDate || form.saleDate || undefined, // backward compatibility
        purchaseParty,
        purchaseBillNo,
        purchaseWeight: purchaseWeightTotal,
        purchaseRate: Number(form.purchaseRows[0].rate) || 0,
        purchaseAmount: purchaseAmountTotal,
        saleParty,
        saleBillNo,
        saleWeight: saleWeightTotal,
        saleRate: Number(form.saleRows[0].rate) || 0,
        saleAmount: saleAmountTotal,
        transport: [form.transport, form.transportName, form.transportPhone]
          .filter(Boolean)
          .join(" | "),
      };

      if (editingTrade && editingTrade._id) {
        await api.put(`/trades/${editingTrade._id}`, payload);
      } else {
        await api.post("/trades", payload);
      }
      setForm(initialState);
      if (refresh) {
        refresh();
      }
      if (onFinishEdit) {
        onFinishEdit();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="trade-form">
      <h3>Add Trade</h3>

      <div className="sections-grid">
        <div className="section">
          <h4>Purchase</h4>
        <label>
          Purchase Date
          <input
            type="date"
            name="purchaseDate"
            value={form.purchaseDate}
            onChange={handleFieldChange}
          />
        </label>
        {form.purchaseRows.map((row, index) => (
          <div key={`purchase-row-${index}`} className="form-row-group">
            {form.purchaseRows.length > 1 && (
              <button
                type="button"
                className="remove-row-button"
                onClick={() => removePurchaseRow(index)}
                title="Remove row"
              >
                ✕
              </button>
            )}
            <label>
              Purchase Party
              <input
                type="text"
                value={row.party}
                onChange={(e) =>
                  handlePurchaseRowChange(index, "party", e.target.value)
                }
                required={index === 0}
              />
            </label>
            <label>
              Purchase Bill No
              <input
                type="text"
                value={row.billNo}
                onChange={(e) =>
                  handlePurchaseRowChange(index, "billNo", e.target.value)
                }
                required={index === 0}
              />
            </label>
            <label>
              Weight
              <input
                type="number"
                step="0.01"
                value={row.weight}
                onChange={(e) =>
                  handlePurchaseRowChange(index, "weight", e.target.value)
                }
                required={index === 0}
              />
            </label>
            <label>
              Rate
              <input
                type="number"
                step="0.01"
                value={row.rate}
                onChange={(e) =>
                  handlePurchaseRowChange(index, "rate", e.target.value)
                }
                required={index === 0}
              />
            </label>
            <label>
              Amount
              <input
                type="number"
                step="0.01"
                value={row.amount}
                readOnly
                className="readonly-input"
              />
            </label>
          </div>
        ))}
        <button type="button" className="add-row-button" onClick={addPurchaseRow}>
          + Add purchase row
        </button>
        </div>

        <div className="section">
          <h4>Sale</h4>
        <label>
          Sale Date
          <input
            type="date"
            name="saleDate"
            value={form.saleDate}
            onChange={handleFieldChange}
          />
        </label>
        {form.saleRows.map((row, index) => {
          const isExpanded = expandedSaleRows.has(index);
          const hasData = row.party || row.billNo || row.weight || row.rate;
          
          return (
            <div key={`sale-row-${index}`} className="form-row-container">
              <div className="form-row-header">
                {form.saleRows.length > 1 && index > 0 && (
                  <button
                    type="button"
                    className="remove-row-button-header"
                    onClick={() => removeSaleRow(index)}
                    title="Remove row"
                  >
                    ✕ Remove
                  </button>
                )}
                {index > 0 && (
                  <button
                    type="button"
                    className="toggle-row-button"
                    onClick={() => toggleSaleRow(index)}
                    title={isExpanded ? "Collapse" : "Expand"}
                  >
                    {isExpanded ? "−" : "+"} Sale Row {index + 1}
                    {hasData && !isExpanded && (
                      <span className="row-summary">
                        {" "}({row.party || "No party"} - {row.weight || 0} kg)
                      </span>
                    )}
                  </button>
                )}
              </div>
              {(index === 0 || isExpanded) && (
                <div className="form-row-group">
                  <label>
                    Sale Party
                    <input
                      type="text"
                      value={row.party}
                      onChange={(e) =>
                        handleSaleRowChange(index, "party", e.target.value)
                      }
                      required={index === 0}
                    />
                  </label>
                  <label>
                    Sale Bill No
                    <input
                      type="text"
                      value={row.billNo}
                      onChange={(e) =>
                        handleSaleRowChange(index, "billNo", e.target.value)
                      }
                      required={index === 0}
                    />
                  </label>
                  <label>
                    Weight
                    <input
                      type="number"
                      step="0.01"
                      value={row.weight}
                      onChange={(e) =>
                        handleSaleRowChange(index, "weight", e.target.value)
                      }
                      required={index === 0}
                    />
                  </label>
                  <label>
                    Rate
                    <input
                      type="number"
                      step="0.01"
                      value={row.rate}
                      onChange={(e) =>
                        handleSaleRowChange(index, "rate", e.target.value)
                      }
                      required={index === 0}
                    />
                  </label>
                  <label>
                    Amount
                    <input
                      type="number"
                      step="0.01"
                      value={row.amount}
                      readOnly
                      className="readonly-input"
                    />
                  </label>
                </div>
              )}
            </div>
          );
        })}
        <button type="button" className="add-row-button" onClick={addSaleRow}>
          + Add sale row
        </button>
        </div>

        <div className="section">
          <h4>Transport</h4>
        <label>
          Transport (lorry / remarks)
          <input
            type="text"
            name="transport"
            value={form.transport}
            onChange={handleFieldChange}
            required
          />
        </label>
        <label>
          Transport Name
          <input
            type="text"
            name="transportName"
            value={form.transportName}
            onChange={handleFieldChange}
            required
          />
        </label>
        <label>
          Transport Phone No
          <input
            type="text"
            name="transportPhone"
            value={form.transportPhone}
            onChange={handleFieldChange}
            required
          />
        </label>
        </div>
      </div>

      <div className="submit-button-container">
        <button type="submit" disabled={saving} className="submit-button">
          {saving ? "Saving..." : "Save Trade"}
        </button>
      </div>
    </form>
  );
}

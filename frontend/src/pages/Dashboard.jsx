import { useEffect, useState } from "react";
import { api } from "../services/api";
import TradeForm from "../components/TradeForm";
import TradeTable from "../components/TradeTable";
import FilterSidebar from "../components/FilterSidebar";
import Navbar from "../components/Navbar";
import * as XLSX from "xlsx";

export default function Dashboard() {
  const [allTrades, setAllTrades] = useState([]);
  const [visibleTrades, setVisibleTrades] = useState([]);
  const [filters, setFilters] = useState({});
  const [modalTrade, setModalTrade] = useState(null);
  const [editingTrade, setEditingTrade] = useState(null);
  const [isFilterSidebarOpen, setIsFilterSidebarOpen] = useState(false);

  const fetchTrades = async () => {
    // send only simple equality filters to backend
    const query = {};
    if (filters.purchaseParty) query.purchaseParty = filters.purchaseParty;
    if (filters.saleParty) query.saleParty = filters.saleParty;
    if (filters.purchaseBillNo) query.purchaseBillNo = filters.purchaseBillNo;
    if (filters.saleBillNo) query.saleBillNo = filters.saleBillNo;
    if (filters.purchaseDate) query.purchaseDate = filters.purchaseDate;
    if (filters.saleDate) query.saleDate = filters.saleDate;
    if (filters.transport) query.transport = filters.transport;
    // backward compatibility
    if (filters.date) query.date = filters.date;

    const res = await api.get("/trades", { params: query });
    setAllTrades(res.data);
  };

  // load from backend when main equality filters change
  useEffect(() => {
    fetchTrades();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    filters.purchaseParty,
    filters.saleParty,
    filters.purchaseBillNo,
    filters.saleBillNo,
    filters.purchaseDate,
    filters.saleDate,
    filters.transport,
  ]);

  // apply rich filters on frontend
  useEffect(() => {
    let list = [...allTrades];

    // Date range filters
    if (filters.fromDate) {
      list = list.filter((t) => {
        const tradeDate = t.purchaseDate || t.saleDate || t.date || "";
        return tradeDate >= filters.fromDate;
      });
    }
    if (filters.toDate) {
      list = list.filter((t) => {
        const tradeDate = t.purchaseDate || t.saleDate || t.date || "";
        return tradeDate <= filters.toDate;
      });
    }

    // Purchase date range filters
    if (filters.purchaseDateFrom) {
      list = list.filter((t) => {
        const purchaseDate = t.purchaseDate || t.date || "";
        return purchaseDate >= filters.purchaseDateFrom;
      });
    }
    if (filters.purchaseDateTo) {
      list = list.filter((t) => {
        const purchaseDate = t.purchaseDate || t.date || "";
        return purchaseDate <= filters.purchaseDateTo;
      });
    }

    // Sale date range filters
    if (filters.saleDateFrom) {
      list = list.filter((t) => {
        const saleDate = t.saleDate || t.date || "";
        return saleDate >= filters.saleDateFrom;
      });
    }
    if (filters.saleDateTo) {
      list = list.filter((t) => {
        const saleDate = t.saleDate || t.date || "";
        return saleDate <= filters.saleDateTo;
      });
    }

    // Purchase date filter (backward compatibility)
    if (filters.purchaseDate) {
      list = list.filter((t) => {
        const purchaseDate = t.purchaseDate || t.date || "";
        return purchaseDate === filters.purchaseDate;
      });
    }

    // Sale date filter (backward compatibility)
    if (filters.saleDate) {
      list = list.filter((t) => {
        const saleDate = t.saleDate || t.date || "";
        return saleDate === filters.saleDate;
      });
    }

    // Amount range filters
    const minPur = filters.minPurchaseAmount
      ? Number(filters.minPurchaseAmount)
      : null;
    const maxPur = filters.maxPurchaseAmount
      ? Number(filters.maxPurchaseAmount)
      : null;
    const minSale = filters.minSaleAmount
      ? Number(filters.minSaleAmount)
      : null;
    const maxSale = filters.maxSaleAmount
      ? Number(filters.maxSaleAmount)
      : null;

    if (minPur != null) {
      list = list.filter((t) => t.purchaseAmount >= minPur);
    }
    if (maxPur != null) {
      list = list.filter((t) => t.purchaseAmount <= maxPur);
    }
    if (minSale != null) {
      list = list.filter((t) => t.saleAmount >= minSale);
    }
    if (maxSale != null) {
      list = list.filter((t) => t.saleAmount <= maxSale);
    }

    // Generic equality / contains filters for other scalar fields
    const specialKeys = new Set([
      "purchaseParty",
      "saleParty",
      "purchaseBillNo",
      "saleBillNo",
      "purchaseDate",
      "saleDate",
      "purchaseDateFrom",
      "purchaseDateTo",
      "saleDateFrom",
      "saleDateTo",
      "date",
      "fromDate",
      "toDate",
      "minPurchaseAmount",
      "maxPurchaseAmount",
      "minSaleAmount",
      "maxSaleAmount",
      "searchText",
      "transport",
    ]);

    Object.entries(filters).forEach(([key, value]) => {
      if (!value || specialKeys.has(key)) return;
      const q = String(value).toLowerCase();
      list = list.filter((t) =>
        String(t[key] ?? "").toLowerCase().includes(q)
      );
    });

    // Unified text search across all fields
    if (filters.searchText) {
      const q = filters.searchText.toLowerCase();
      list = list.filter((t) => {
        return (
          t.purchaseParty?.toLowerCase().includes(q) ||
          t.saleParty?.toLowerCase().includes(q) ||
          t.purchaseBillNo?.toLowerCase().includes(q) ||
          t.saleBillNo?.toLowerCase().includes(q) ||
          t.transport?.toLowerCase().includes(q) ||
          (t.purchaseDate && t.purchaseDate.toLowerCase().includes(q)) ||
          (t.saleDate && t.saleDate.toLowerCase().includes(q)) ||
          (t.date && t.date.toLowerCase().includes(q))
        );
      });
    }

    setVisibleTrades(list);
  }, [allTrades, filters]);

  const clearFilters = () => {
    setFilters({});
  };

  const [viewContext, setViewContext] = useState(null);

  const handleView = (trade, context = null) => {
    setViewContext(context);
    setModalTrade(trade);
  };

  const handleEdit = (trade, context = null) => {
    setViewContext(context);
    setEditingTrade(trade);
    setModalTrade(null);
  };

  const handleDelete = async (trade, context = null) => {
    if (context?.viewType === "sale" && context?.saleIndex !== undefined) {
      // If deleting a specific sale, we need to remove that sale from the trade
      // For now, show confirmation and delete the entire trade
      const confirmMsg = `Delete sale to ${trade.saleParty?.split(" | ")[context.saleIndex] || "this party"}? This will remove the entire trade record.`;
      if (window.confirm(confirmMsg)) {
        await api.delete(`/trades/${trade._id}`);
        alert("Trade deleted");
        if (modalTrade?._id === trade._id) {
          setModalTrade(null);
        }
        fetchTrades();
      }
    } else {
      // Delete entire trade
      if (window.confirm("Delete this entire trade record?")) {
        await api.delete(`/trades/${trade._id}`);
        alert("Trade deleted");
        if (modalTrade?._id === trade._id) {
          setModalTrade(null);
        }
        fetchTrades();
      }
    }
  };

  const closeModal = () => {
    setModalTrade(null);
    setViewContext(null);
  };

  const exportToExcel = () => {
    // Prepare data for Excel export
    // Use split trades to show individual sale rows
    const exportData = visibleTrades.flatMap((trade) => {
      // Parse sale entries
      const saleParties = (trade.saleParty || "").split(" | ").filter(Boolean);
      const saleBillNos = (trade.saleBillNo || "").split(" | ").filter(Boolean);
      const saleWeightStr = (trade.saleWeight || "").toString();
      const saleRateStr = (trade.saleRate || "").toString();
      const saleAmountStr = (trade.saleAmount || "").toString();
      
      const saleWeights = saleWeightStr.includes(" | ")
        ? saleWeightStr.split(" | ").map(w => parseFloat(w) || 0)
        : [parseFloat(trade.saleWeight) || 0];
      const saleRates = saleRateStr.includes(" | ")
        ? saleRateStr.split(" | ").map(r => parseFloat(r) || 0)
        : [parseFloat(trade.saleRate) || 0];
      const saleAmounts = saleAmountStr.includes(" | ")
        ? saleAmountStr.split(" | ").map(a => parseFloat(a) || 0)
        : [parseFloat(trade.saleAmount) || 0];
      
      const saleCount = Math.max(saleParties.length, saleBillNos.length, 1);
      const totalSaleWeight = saleWeights.reduce((sum, w) => sum + w, 0) || trade.saleWeight || 0;
      const totalPurchaseAmount = trade.purchaseAmount || 0;
      
      // Create rows for each sale
      return saleParties.map((saleParty, index) => {
        const saleWeight = saleWeights[index] !== undefined ? saleWeights[index] : (totalSaleWeight / saleCount);
        const saleRate = saleRates[index] !== undefined ? saleRates[index] : (saleRates[0] || 0);
        const saleAmount = saleAmounts[index] !== undefined ? saleAmounts[index] : (saleAmounts[0] || 0);
        const saleBillNo = saleBillNos[index] || "";
        
        const weightRatio = totalSaleWeight > 0 ? saleWeight / totalSaleWeight : 1 / saleCount;
        const proportionalPurchaseAmount = totalPurchaseAmount * weightRatio;
        const profit = saleAmount - proportionalPurchaseAmount;
        
        return {
          "Purchase Date": trade.purchaseDate || trade.date || "",
          "Purchase Party": trade.purchaseParty || "",
          "Purchase Bill No": trade.purchaseBillNo || "",
          "Purchase Weight": trade.purchaseWeight || 0,
          "Purchase Rate": trade.purchaseRate || 0,
          "Purchase Amount": index === 0 ? trade.purchaseAmount : "", // Show only on first row
          "Sale Date": trade.saleDate || trade.date || "",
          "Sale Party": saleParty.trim(),
          "Sale Bill No": saleBillNo.trim(),
          "Sale Weight": saleWeight,
          "Sale Rate": saleRate,
          "Sale Amount": saleAmount,
          "Transport": trade.transport || "",
          "Profit": profit.toFixed(2),
        };
      });
    });

    // Create workbook and worksheet
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Trades");

    // Set column widths
    const colWidths = [
      { wch: 12 }, // Purchase Date
      { wch: 18 }, // Purchase Party
      { wch: 15 }, // Purchase Bill No
      { wch: 12 }, // Purchase Weight
      { wch: 12 }, // Purchase Rate
      { wch: 15 }, // Purchase Amount
      { wch: 12 }, // Sale Date
      { wch: 18 }, // Sale Party
      { wch: 15 }, // Sale Bill No
      { wch: 12 }, // Sale Weight
      { wch: 12 }, // Sale Rate
      { wch: 15 }, // Sale Amount
      { wch: 15 }, // Transport
      { wch: 12 }, // Profit
    ];
    ws["!cols"] = colWidths;

    // Generate filename with current date
    const fileName = `Vinayak_Energies_Trades_${new Date().toISOString().split("T")[0]}.xlsx`;
    
    // Download file
    XLSX.writeFile(wb, fileName);
  };

  const formatDate = (value) => {
    if (!value) return "N/A";
    const str = String(value);
    if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
      const [y, m, d] = str.slice(0, 10).split("-");
      return `${d}-${m}-${y}`;
    }
    return str;
  };

  return (
    <div className="dashboard-page">
      <Navbar />
      <header className="dashboard-header" style={{ marginTop: "70px" }}>
        <div>
          <div className="dashboard-title">Consultancy Trade Book</div>
          <div className="dashboard-subtitle">
            Digitized purchase &amp; sales log with smart filters
          </div>
        </div>
        <span className="dashboard-badge">Live data</span>
      </header>

      <div className="dashboard-actions-bar">
        <button
          className="filter-toggle-btn"
          onClick={() => setIsFilterSidebarOpen(true)}
        >
          <span className="filter-toggle-icon">☰</span>
          <span>Filters</span>
        </button>
      </div>

      <div className="dashboard-grid">
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">New Trade Entry</h2>
            <span className="card-caption">
              Mirror of your physical log book row
            </span>
          </div>
          <TradeForm
            refresh={fetchTrades}
            editingTrade={editingTrade}
            onFinishEdit={() => setEditingTrade(null)}
          />
        </section>
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">All Trades</h2>
            <span className="card-caption">
              {visibleTrades.length} record
              {visibleTrades.length === 1 ? "" : "s"} after filters
            </span>
          </div>
          <button
            className="excel-download-btn"
            onClick={exportToExcel}
            title="Download as Excel"
          >
            <span className="excel-icon">📊</span>
            <span>Export Excel</span>
          </button>
        </div>
        <div className="trade-table-wrapper">
          <TradeTable
            trades={visibleTrades}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </div>
      </section>

      {modalTrade && (() => {
        // Parse sale entries for display
        const saleParties = (modalTrade.saleParty || "").split(" | ").filter(Boolean);
        const saleBillNos = (modalTrade.saleBillNo || "").split(" | ").filter(Boolean);
        const saleWeightStr = (modalTrade.saleWeight || "").toString();
        const saleRateStr = (modalTrade.saleRate || "").toString();
        const saleAmountStr = (modalTrade.saleAmount || "").toString();
        
        const saleWeights = saleWeightStr.includes(" | ")
          ? saleWeightStr.split(" | ").map(w => parseFloat(w) || 0)
          : [parseFloat(modalTrade.saleWeight) || 0];
        const saleRates = saleRateStr.includes(" | ")
          ? saleRateStr.split(" | ").map(r => parseFloat(r) || 0)
          : [parseFloat(modalTrade.saleRate) || 0];
        const saleAmounts = saleAmountStr.includes(" | ")
          ? saleAmountStr.split(" | ").map(a => parseFloat(a) || 0)
          : [parseFloat(modalTrade.saleAmount) || 0];
        const saleDates = (modalTrade.saleDate || modalTrade.date || "").toString().split(" | ").filter(Boolean);
        
        const saleCount = Math.max(saleParties.length, saleBillNos.length, 1);
        
        // Filter sales based on view context
        let displaySales = [];
        if (viewContext?.viewType === "sale" && viewContext?.saleIndex !== undefined) {
          // Show only the clicked sale
          const idx = viewContext.saleIndex;
          displaySales = [{
            party: saleParties[idx] || "",
            billNo: saleBillNos[idx] || "",
            weight: saleWeights[idx] !== undefined ? saleWeights[idx] : (saleWeights[0] || 0),
            rate: saleRates[idx] !== undefined ? saleRates[idx] : (saleRates[0] || 0),
            amount: saleAmounts[idx] !== undefined ? saleAmounts[idx] : (saleAmounts[0] || 0),
            date: saleDates[idx] || saleDates[0] || modalTrade.saleDate || modalTrade.date || "",
          }];
        } else {
          // Show all sales (purchase clicked or no context)
          displaySales = saleParties.map((party, idx) => ({
            party: party || "",
            billNo: saleBillNos[idx] || "",
            weight: saleWeights[idx] !== undefined ? saleWeights[idx] : (saleWeights[0] || 0),
            rate: saleRates[idx] !== undefined ? saleRates[idx] : (saleRates[0] || 0),
            amount: saleAmounts[idx] !== undefined ? saleAmounts[idx] : (saleAmounts[0] || 0),
            date: saleDates[idx] || saleDates[0] || modalTrade.saleDate || modalTrade.date || "",
          }));
        }

        return (
          <div className="modal-backdrop">
            <div className="modal">
              <div className="modal-header">
                <h3>
                  Trade details
                  {viewContext?.viewType === "sale" && viewContext?.saleIndex !== undefined && (
                    <span style={{ fontSize: "0.85rem", fontWeight: "normal", color: "#64748b", marginLeft: "0.5rem" }}>
                      (Sale {viewContext.saleIndex + 1} of {saleCount})
                    </span>
                  )}
                </h3>
                <button
                  type="button"
                  className="modal-close"
                  onClick={closeModal}
                >
                  ×
                </button>
              </div>
              <div className="modal-body">
                <div className="modal-section">
                  <h4>Purchase</h4>
                  <p>
                    <strong>Purchase Date:</strong> {formatDate(modalTrade.purchaseDate || modalTrade.date)}
                  </p>
                  <p>
                    <strong>Purchase Party:</strong> {modalTrade.purchaseParty}
                  </p>
                  <p>
                    <strong>Purchase Bill No:</strong> {modalTrade.purchaseBillNo}
                  </p>
                  <p>
                    <strong>Weight:</strong> {modalTrade.purchaseWeight}
                  </p>
                  <p>
                    <strong>Rate:</strong> {modalTrade.purchaseRate}
                  </p>
                  <p>
                    <strong>Amount:</strong> {modalTrade.purchaseAmount}
                  </p>
                </div>

                <div className="modal-section">
                  <h4>
                    Sale{displaySales.length > 1 ? "s" : ""}
                    {viewContext?.viewType === "sale" && viewContext?.saleIndex !== undefined && (
                      <span style={{ fontSize: "0.8rem", fontWeight: "normal", color: "#64748b", marginLeft: "0.5rem" }}>
                        (Filtered)
                      </span>
                    )}
                  </h4>
                  {displaySales.map((sale, idx) => (
                    <div key={idx} style={{ marginBottom: idx < displaySales.length - 1 ? "1rem" : "0", paddingBottom: idx < displaySales.length - 1 ? "1rem" : "0", borderBottom: idx < displaySales.length - 1 ? "1px solid rgba(148, 163, 184, 0.2)" : "none" }}>
                      {displaySales.length > 1 && (
                        <p style={{ fontWeight: "700", color: "#f97316", marginBottom: "0.5rem" }}>
                          Sale {idx + 1}
                        </p>
                      )}
                      <p>
                        <strong>Sale Date:</strong> {formatDate(sale.date)}
                      </p>
                      <p>
                        <strong>Sale Party:</strong> {sale.party}
                      </p>
                      <p>
                        <strong>Sale Bill No:</strong> {sale.billNo}
                      </p>
                      <p>
                        <strong>Weight:</strong> {sale.weight}
                      </p>
                      <p>
                        <strong>Rate:</strong> {sale.rate}
                      </p>
                      <p>
                        <strong>Amount:</strong> {sale.amount}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="modal-section">
                  <h4>Other</h4>
                  <p>
                    <strong>Transport:</strong> {modalTrade.transport}
                  </p>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={closeModal}>
                  Done
                </button>
                <button type="button" onClick={() => handleEdit(modalTrade, viewContext)}>
                  Update
                </button>
                <button type="button" onClick={() => handleDelete(modalTrade, viewContext)}>
                  Delete
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      <FilterSidebar
        isOpen={isFilterSidebarOpen}
        onClose={() => setIsFilterSidebarOpen(false)}
        filters={filters}
        onChange={setFilters}
        onApply={fetchTrades}
        onClear={clearFilters}
      />
    </div>
  );
}

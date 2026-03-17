import { useState, useMemo } from "react";

const formatDate = (value) => {
  if (!value) return "";
  const str = String(value);
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    const [y, m, d] = str.slice(0, 10).split("-");
    return `${d}-${m}-${y}`;
  }
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(str)) {
    const [d, m, y] = str.split("/");
    return `${d}-${m}-${y}`;
  }
  return str;
};

/**
 * Splits a trade into multiple rows based on sale entries
 * Each sale entry gets its own row with the same purchase details
 */
function splitTradeBySales(trade) {
  // Parse sale entries (split by " | " separator)
  const saleParties = (trade.saleParty || "").split(" | ").filter(Boolean);
  const saleBillNos = (trade.saleBillNo || "").split(" | ").filter(Boolean);
  
  // Try to parse sale weights, rates, and amounts if they're stored as strings
  // Otherwise, we'll distribute totals proportionally
  const saleWeightStr = (trade.saleWeight || "").toString();
  const saleRateStr = (trade.saleRate || "").toString();
  const saleAmountStr = (trade.saleAmount || "").toString();
  
  const saleWeights = saleWeightStr.includes(" | ")
    ? saleWeightStr.split(" | ").map(w => parseFloat(w) || 0)
    : [];
  const saleRates = saleRateStr.includes(" | ")
    ? saleRateStr.split(" | ").map(r => parseFloat(r) || 0)
    : [];
  const saleAmounts = saleAmountStr.includes(" | ")
    ? saleAmountStr.split(" | ").map(a => parseFloat(a) || 0)
    : [];

  // Determine number of sale entries
  const saleCount = Math.max(saleParties.length, saleBillNos.length, 1);

  // If only one sale entry, return original trade as single row
  // Purchase data appears once, sale data appears once
  if (saleCount <= 1) {
    return [{
      ...trade,
      _rowId: `${trade._id}-0`,
      _isFirstRow: true,
      _isLastRow: true,
      _isSingleRow: true,
      _originalTrade: trade,
    }];
  }

  // Get totals for proportional calculation
  const totalSaleWeight = saleWeights.length > 0
    ? saleWeights.reduce((sum, w) => sum + w, 0)
    : (trade.saleWeight || 0);
  const totalSaleAmount = saleAmounts.length > 0
    ? saleAmounts.reduce((sum, a) => sum + a, 0)
    : (trade.saleAmount || 0);
  const totalPurchaseAmount = trade.purchaseAmount || 0;
  const totalPurchaseWeight = trade.purchaseWeight || 0;

  // Create a row for each sale entry
  return saleParties.map((saleParty, index) => {
    // Get individual sale values or calculate proportionally
    let saleWeight, saleRate, saleAmount;
    
    if (saleWeights.length > index && saleWeights[index] > 0) {
      // Use stored individual weight
      saleWeight = saleWeights[index];
    } else {
      // Distribute total weight equally
      saleWeight = totalSaleWeight / saleCount;
    }
    
    if (saleRates.length > index && saleRates[index] > 0) {
      saleRate = saleRates[index];
    } else {
      // Use the trade's sale rate (might be average)
      saleRate = trade.saleRate || 0;
    }
    
    if (saleAmounts.length > index && saleAmounts[index] > 0) {
      // Use stored individual amount
      saleAmount = saleAmounts[index];
    } else if (saleWeight > 0 && saleRate > 0) {
      // Calculate from weight and rate
      saleAmount = saleWeight * saleRate;
    } else {
      // Distribute total amount proportionally by weight
      const weightRatio = totalSaleWeight > 0 ? saleWeight / totalSaleWeight : 1 / saleCount;
      saleAmount = totalSaleAmount * weightRatio;
    }
    
    const saleBillNo = saleBillNos[index] || "";

    // Calculate proportional purchase amount based on sale weight
    const weightRatio = totalSaleWeight > 0 && totalPurchaseWeight > 0
      ? saleWeight / totalSaleWeight
      : 1 / saleCount;
    const proportionalPurchaseAmount = totalPurchaseAmount * weightRatio;

    // Calculate profit for this sale row
    const profit = saleAmount - proportionalPurchaseAmount;

    return {
      ...trade,
      _rowId: `${trade._id}-${index}`,
      _isFirstRow: index === 0,
      _isLastRow: index === saleCount - 1,
      _isSingleRow: false,
      _originalTrade: trade,
      // Override sale fields with individual sale entry
      saleParty: saleParty.trim(),
      saleBillNo: saleBillNo.trim(),
      saleWeight: saleWeight,
      saleRate: saleRate,
      saleAmount: saleAmount,
      // Store proportional purchase amount for display
      _proportionalPurchaseAmount: proportionalPurchaseAmount,
      _profit: profit,
      // Store sale index for grouping
      _saleIndex: index,
      _totalSales: saleCount,
    };
  });
}

export default function TradeTable({ trades, onView, onEdit, onDelete }) {
  const [openMenuId, setOpenMenuId] = useState(null);

  // Split all trades by sale entries
  const splitTrades = useMemo(() => {
    return trades.flatMap(trade => splitTradeBySales(trade));
  }, [trades]);

  const toggleMenu = (rowId) => {
    setOpenMenuId((current) => (current === rowId ? null : rowId));
  };

  const closeMenu = () => setOpenMenuId(null);

  return (
    <table>
      <thead>
        <tr>
          <th>Purchase Date</th>
          <th>Purchase Party</th>
          <th>Pur. Bill</th>
          <th>Pur. Wt</th>
          <th>Pur. Rate</th>
          <th className="purchase-end">Pur. Amt</th>
          <th>Sale Date</th>
          <th>Sale Party</th>
          <th>Sale Bill</th>
          <th>Sale Wt</th>
          <th>Sale Rate</th>
          <th className="sale-end">Sale Amt</th>
          <th>Transport</th>
          <th className="profit-col">Profit</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {splitTrades.map((row) => {
          const profit = row._profit !== undefined ? row._profit : (
            typeof row.saleAmount === "number" &&
            typeof row.purchaseAmount === "number"
              ? row.saleAmount - row.purchaseAmount
              : null
          );

          const isMenuOpen = openMenuId === row._rowId;
          const purchaseDate = row.purchaseDate || row.date || "";
          const saleDate = row.saleDate || row.date || "";
          const originalTrade = row._originalTrade || row;

          const handleRowClick = (e) => {
            // Don't trigger row click if clicking on action buttons/menu
            if (
              e.target.closest(".action-cell") ||
              e.target.closest(".dots-button") ||
              e.target.closest(".action-menu")
            ) {
              return;
            }
            
            // Check if click was on purchase columns or sale columns
            const clickedCell = e.target.closest("td");
            const isPurchaseClick = clickedCell?.classList.contains("purchase-col");
            
            // Pass context: if purchase clicked, show all sales; if sale clicked, show only that sale
            onView?.(originalTrade, {
              viewType: isPurchaseClick ? "purchase" : "sale",
              saleIndex: isPurchaseClick ? null : row._saleIndex,
            });
          };

          const handlePurchaseClick = (e) => {
            e.stopPropagation();
            // Clicking purchase columns shows all sales
            onView?.(originalTrade, {
              viewType: "purchase",
              saleIndex: null,
            });
          };

          const handleSaleClick = (e) => {
            e.stopPropagation();
            // Clicking sale columns shows only this sale
            onView?.(originalTrade, {
              viewType: "sale",
              saleIndex: row._saleIndex,
            });
          };

          // Purchase data appears only on first row of split rows
          // Use rowSpan to visually extend across all related rows
          const showPurchaseData = row._isFirstRow || row._isSingleRow;
          const rowSpan = row._isFirstRow && row._totalSales ? row._totalSales : 1;

          return (
            <tr
              key={row._rowId}
              className={`trade-table-row ${row._isFirstRow ? "trade-row-first" : ""} ${row._isLastRow ? "trade-row-last" : ""} ${row._isSingleRow ? "trade-row-single" : ""}`}
            >
              {showPurchaseData ? (
                <>
                  <td
                    className="purchase-col"
                    rowSpan={rowSpan}
                    onClick={handlePurchaseClick}
                    style={{ cursor: "pointer" }}
                  >
                    {formatDate(purchaseDate)}
                  </td>
                  <td
                    className="purchase-col"
                    rowSpan={rowSpan}
                    onClick={handlePurchaseClick}
                    style={{ cursor: "pointer" }}
                  >
                    {row.purchaseParty}
                  </td>
                  <td
                    className="purchase-col"
                    rowSpan={rowSpan}
                    onClick={handlePurchaseClick}
                    style={{ cursor: "pointer" }}
                  >
                    {row.purchaseBillNo}
                  </td>
                  <td
                    className="purchase-col"
                    rowSpan={rowSpan}
                    onClick={handlePurchaseClick}
                    style={{ cursor: "pointer" }}
                  >
                    {row.purchaseWeight}
                  </td>
                  <td
                    className="purchase-col"
                    rowSpan={rowSpan}
                    onClick={handlePurchaseClick}
                    style={{ cursor: "pointer" }}
                  >
                    {row.purchaseRate}
                  </td>
                  <td
                    className="purchase-col purchase-end"
                    rowSpan={rowSpan}
                    onClick={handlePurchaseClick}
                    style={{ cursor: "pointer" }}
                  >
                    {row._proportionalPurchaseAmount !== undefined
                      ? row._proportionalPurchaseAmount.toFixed(2)
                      : row.purchaseAmount}
                  </td>
                </>
              ) : null}
              <td onClick={handleSaleClick} style={{ cursor: "pointer" }}>
                {formatDate(saleDate)}
              </td>
              <td onClick={handleSaleClick} style={{ cursor: "pointer" }}>
                {row.saleParty}
              </td>
              <td onClick={handleSaleClick} style={{ cursor: "pointer" }}>
                {row.saleBillNo}
              </td>
              <td onClick={handleSaleClick} style={{ cursor: "pointer" }}>
                {row.saleWeight}
              </td>
              <td onClick={handleSaleClick} style={{ cursor: "pointer" }}>
                {row.saleRate}
              </td>
              <td className="sale-end" onClick={handleSaleClick} style={{ cursor: "pointer" }}>
                {row.saleAmount}
              </td>
              <td>{row.transport}</td>
              <td className="profit-col">
                {profit != null ? (
                  <span className={profit >= 0 ? "pill-positive" : "pill-negative"}>
                    ₹{profit.toFixed(2)}
                  </span>
                ) : (
                  <span className="pill-neutral">N/A</span>
                )}
              </td>
              <td>
                <div className="action-cell">
                  <button
                    type="button"
                    className="dots-button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMenu(row._rowId);
                    }}
                  >
                    ⋯
                  </button>
                  {isMenuOpen && (
                    <div className="action-menu">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onView?.(originalTrade, {
                            viewType: "sale",
                            saleIndex: row._saleIndex,
                          });
                          closeMenu();
                        }}
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEdit?.(originalTrade, {
                            viewType: "sale",
                            saleIndex: row._saleIndex,
                          });
                          closeMenu();
                        }}
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete?.(originalTrade, {
                            viewType: "sale",
                            saleIndex: row._saleIndex,
                          });
                          closeMenu();
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

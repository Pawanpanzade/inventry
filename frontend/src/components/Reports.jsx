import React, { useState, useEffect } from "react";
import axios from "axios";
import { jsPDF } from "jspdf";

import * as XLSX from "xlsx";
import { Document, Packer, Table, TableCell, TableRow, Paragraph, TextRun, HeadingLevel } from "docx";
import { saveAs } from "file-saver";

const Reports = () => {
  const [reportType, setReportType] = useState("daily-orders");
  const [orders, setOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("pos-token");
  const headers = { Authorization: `Bearer ${token}` };

  // Fetch all orders
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:3000/api/orders", { headers });
      if (response.data.success) {
        setOrders(response.data.orders || []);
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch all suppliers
  const fetchSuppliers = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:3000/api/supplier", { headers });
      if (response.data.success) {
        setSuppliers(response.data.suppliers || []);
      }
    } catch (error) {
      console.error("Error fetching suppliers:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch all products
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:3000/api/products", { headers });
      if (response.data.success) {
        setProducts(response.data.products || []);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (reportType === "daily-orders") {
      fetchOrders();
    } else if (reportType === "daily-suppliers") {
      fetchSuppliers();
    } else if (reportType === "product-report") {
      fetchProducts();
    }
  }, [reportType]);

  // Filter orders by date
  const filterOrdersByDate = (orders, date) => {
    return orders.filter((order) => {
      const orderDate = new Date(order.orderDate).toISOString().split('T')[0];
      return orderDate === date;
    });
  };

  // Filter suppliers by date
  const filterSuppliersByDate = (suppliers, date) => {
    return suppliers.filter((supplier) => {
      const supplierDate = supplier.invoiceDate
        ? new Date(supplier.invoiceDate).toISOString().split('T')[0]
        : null;
      return supplierDate === date;
    });
  };

  // Get filtered data based on report type
  const getFilteredData = () => {
    if (reportType === "daily-orders") {
      return filterOrdersByDate(orders, selectedDate);
    } else if (reportType === "daily-suppliers") {
      return filterSuppliersByDate(suppliers, selectedDate);
    } else if (reportType === "product-report") {
      return selectedProduct
        ? products.filter((p) => p._id === selectedProduct)
        : products;
    }
    return [];
  };

  const filteredData = getFilteredData();

  // Export to PDF
  const exportToPDF = () => {
    try {
      const pdf = new jsPDF("p", "mm", "a4"); // Portrait A4
      const pageHeight = pdf.internal.pageSize.getHeight();
      const pageWidth = pdf.internal.pageSize.getWidth();
      let yPosition = 12;
      const margin = 8;
      const contentWidth = pageWidth - 2 * margin;

      // Add title
      pdf.setFontSize(16);
      pdf.setFont(undefined, "bold");
      pdf.text(`Report: ${reportType.replace(/-/g, " ").toUpperCase()}`, margin, yPosition);
      yPosition += 8;

      // Add date info
      pdf.setFontSize(9);
      pdf.setFont(undefined, "normal");
      pdf.text(`Generated: ${new Date().toLocaleString()}`, margin, yPosition);
      yPosition += 6;

      // Define table columns and data based on report type
      let columns = [];
      let columnWidths = [];
      let rows = [];

      if (reportType === "daily-orders") {
        columns = ["S NO", "Product", "Category", "Qty", "Price", "Total", "Date"];
        columnWidths = [10, 28, 24, 12, 16, 18, 30];
        rows = filteredData.map((item, index) => [
          String(index + 1),
          item.product?.name || "-",
          item.product?.categoryId?.categoryName || "-",
          String(item.quantity),
          `$${item.product?.price || "0"}`,
          `$${item.totalPrice.toFixed(2)}`,
          new Date(item.orderDate).toLocaleDateString(),
        ]);
      } else if (reportType === "daily-suppliers") {
        columns = ["S NO", "Supplier", "Email", "Phone", "Invoice No", "Date", "Time"];
        columnWidths = [10, 24, 28, 20, 18, 20, 18];
        rows = filteredData.map((item, index) => [
          String(index + 1),
          item.name,
          item.email,
          item.number,
          item.invoiceNumber || "-",
          item.invoiceDate ? new Date(item.invoiceDate).toLocaleDateString() : "-",
          item.invoiceTime || "-",
        ]);
      } else if (reportType === "product-report") {
        columns = ["S NO", "Product Name", "Category", "Price", "Stock", "Date"];
        columnWidths = [10, 35, 28, 16, 14, 35];
        rows = filteredData.map((item, index) => [
          String(index + 1),
          item.name,
          item.categoryId?.categoryName || "-",
          `$${item.price}`,
          String(item.stock),
          item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "-",
        ]);
      }

      const rowHeight = 6.5;
      const startX = margin;

      // Header row
      pdf.setFillColor(51, 135, 170);
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(9);
      pdf.setFont(undefined, "bold");

      let currentX = startX;
      columns.forEach((col, index) => {
        pdf.rect(currentX, yPosition, columnWidths[index], rowHeight, "F");
        pdf.text(col, currentX + 1, yPosition + 4.5, { 
          maxWidth: columnWidths[index] - 2, 
          align: "left",
          overflow: "hidden"
        });
        currentX += columnWidths[index];
      });
      yPosition += rowHeight;

      // Data rows
      pdf.setTextColor(0, 0, 0);
      pdf.setFont(undefined, "normal");
      pdf.setFontSize(8);

      rows.forEach((row, rowIndex) => {
        // Check if we need a new page
        if (yPosition + rowHeight > pageHeight - 12) {
          pdf.addPage();
          yPosition = 12;

          // Repeat header on new page
          pdf.setFillColor(51, 135, 170);
          pdf.setTextColor(255, 255, 255);
          pdf.setFontSize(9);
          pdf.setFont(undefined, "bold");

          currentX = startX;
          columns.forEach((col, index) => {
            pdf.rect(currentX, yPosition, columnWidths[index], rowHeight, "F");
            pdf.text(col, currentX + 1, yPosition + 4.5, { 
              maxWidth: columnWidths[index] - 2, 
              align: "left",
              overflow: "hidden"
            });
            currentX += columnWidths[index];
          });
          yPosition += rowHeight;

          pdf.setTextColor(0, 0, 0);
          pdf.setFont(undefined, "normal");
          pdf.setFontSize(8);
        }

        // Alternate row colors for readability
        if (rowIndex % 2 === 0) {
          pdf.setFillColor(240, 248, 255);
          currentX = startX;
          columns.forEach((_, index) => {
            pdf.rect(currentX, yPosition, columnWidths[index], rowHeight, "F");
            currentX += columnWidths[index];
          });
        }

        // Draw cell borders and text
        currentX = startX;
        row.forEach((cell, index) => {
          pdf.rect(currentX, yPosition, columnWidths[index], rowHeight);
          pdf.text(String(cell), currentX + 1, yPosition + 4.5, { 
            maxWidth: columnWidths[index] - 2,
            align: "left",
            overflow: "hidden"
          });
          currentX += columnWidths[index];
        });
        yPosition += rowHeight;
      });

      // Add summary section
      if (filteredData.length > 0) {
        yPosition += 5;
        pdf.setFont(undefined, "bold");
        pdf.setFontSize(10);
        pdf.text("Summary:", startX, yPosition);
        yPosition += 6;
        pdf.setFont(undefined, "normal");
        pdf.setFontSize(9);

        if (reportType === "daily-orders") {
          const totalRevenue = filteredData.reduce((sum, order) => sum + order.totalPrice, 0);
          const totalQty = filteredData.reduce((sum, order) => sum + order.quantity, 0);
          pdf.text(`Total Orders: ${filteredData.length}`, startX, yPosition);
          yPosition += 4;
          pdf.text(`Total Quantity Ordered: ${totalQty}`, startX, yPosition);
          yPosition += 4;
          pdf.text(`Total Revenue: $${totalRevenue.toFixed(2)}`, startX, yPosition);
        } else if (reportType === "daily-suppliers") {
          const withInvoice = filteredData.filter((s) => s.invoiceNumber).length;
          pdf.text(`Total Suppliers: ${filteredData.length}`, startX, yPosition);
          yPosition += 4;
          pdf.text(`Suppliers with Invoice: ${withInvoice}`, startX, yPosition);
        } else if (reportType === "product-report") {
          const totalStock = filteredData.reduce((sum, p) => sum + p.stock, 0);
          pdf.text(`Total Products: ${filteredData.length}`, startX, yPosition);
          yPosition += 4;
          pdf.text(`Total Stock Available: ${totalStock}`, startX, yPosition);
        }
      }

      pdf.save(`report-${reportType}-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Error generating PDF. Please try again.");
    }
  };

  // Export to Excel
  const exportToExcel = () => {
    try {
      const tableData = filteredData.map((item, index) => {
        if (reportType === "daily-orders") {
          return {
            "S NO": index + 1,
            "Product Name": item.product?.name || "-",
            "Category": item.product?.categoryId?.categoryName || "-",
            "Quantity": item.quantity,
            "Unit Price": `$${item.product?.price || "-"}`,
            "Total Price": `$${item.totalPrice.toFixed(2)}`,
            "Order Date": new Date(item.orderDate).toLocaleString(),
          };
        } else if (reportType === "daily-suppliers") {
          return {
            "S NO": index + 1,
            "Supplier Name": item.name,
            "Email": item.email,
            "Phone": item.number,
            "Address": item.address,
            "Invoice Number": item.invoiceNumber || "-",
            "Invoice Date": item.invoiceDate ? new Date(item.invoiceDate).toLocaleDateString() : "-",
            "Invoice Time": item.invoiceTime || "-",
          };
        } else if (reportType === "product-report") {
          return {
            "S NO": index + 1,
            "Product Name": item.name,
            "Category": item.categoryId?.categoryName || "-",
            "Price": `$${item.price}`,
            "Stock": item.stock,
            "Created At": item.createdAt ? new Date(item.createdAt).toLocaleString() : "-",
          };
        }
      });

      const worksheet = XLSX.utils.json_to_sheet(tableData);
      
      // Set column widths
      let colWidths = [];
      if (reportType === "daily-orders") {
        colWidths = [{ wch: 8 }, { wch: 20 }, { wch: 18 }, { wch: 10 }, { wch: 12 }, { wch: 12 }, { wch: 18 }];
      } else if (reportType === "daily-suppliers") {
        colWidths = [{ wch: 8 }, { wch: 18 }, { wch: 20 }, { wch: 12 }, { wch: 20 }, { wch: 15 }, { wch: 12 }, { wch: 10 }];
      } else if (reportType === "product-report") {
        colWidths = [{ wch: 8 }, { wch: 20 }, { wch: 18 }, { wch: 10 }, { wch: 10 }, { wch: 18 }];
      }
      
      worksheet["!cols"] = colWidths;

      // Style header row
      const headerStyle = {
        font: { bold: true, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: "3387AA" } },
        alignment: { horizontal: "center", vertical: "center", wrapText: true },
        border: { top: { style: "thin" }, bottom: { style: "thin" }, left: { style: "thin" }, right: { style: "thin" } },
      };

      // Apply header style
      const range = XLSX.utils.decode_range(worksheet["!ref"]);
      for (let C = range.s.c; C <= range.e.c; ++C) {
        const address = XLSX.utils.encode_col(C) + "1";
        if (!worksheet[address]) continue;
        worksheet[address].s = headerStyle;
      }

      // Add borders and center align data rows
      for (let R = range.s.r + 1; R <= range.e.r; ++R) {
        for (let C = range.s.c; C <= range.e.c; ++C) {
          const address = XLSX.utils.encode_cell({ r: R, c: C });
          if (!worksheet[address]) continue;
          worksheet[address].s = {
            alignment: { horizontal: "left", vertical: "center", wrapText: true },
            border: { top: { style: "thin" }, bottom: { style: "thin" }, left: { style: "thin" }, right: { style: "thin" } },
          };
        }
      }

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Report");
      XLSX.writeFile(workbook, `report-${reportType}-${new Date().toISOString().split('T')[0]}.xlsx`);
    } catch (error) {
      console.error("Error generating Excel:", error);
      alert("Error generating Excel file. Please try again.");
    }
  };

  // Export to Word
  const exportToWord = async () => {
    try {
      const tableData = filteredData.map((item, index) => {
        let cells = [];
        if (reportType === "daily-orders") {
          cells = [
            new TableCell({ children: [new Paragraph(String(index + 1))], shading: { type: "clear", fill: "F5F5F5" } }),
            new TableCell({ children: [new Paragraph(item.product?.name || "-")] }),
            new TableCell({ children: [new Paragraph(item.product?.categoryId?.categoryName || "-")] }),
            new TableCell({ children: [new Paragraph(String(item.quantity))], shading: { type: "clear", fill: "F5F5F5" } }),
            new TableCell({ children: [new Paragraph(`$${item.product?.price || "-"}`)] }),
            new TableCell({ children: [new Paragraph(`$${item.totalPrice.toFixed(2)}`)] }),
            new TableCell({ children: [new Paragraph(new Date(item.orderDate).toLocaleString())], shading: { type: "clear", fill: "F5F5F5" } }),
          ];
        } else if (reportType === "daily-suppliers") {
          cells = [
            new TableCell({ children: [new Paragraph(String(index + 1))], shading: { type: "clear", fill: "F5F5F5" } }),
            new TableCell({ children: [new Paragraph(item.name)] }),
            new TableCell({ children: [new Paragraph(item.email)] }),
            new TableCell({ children: [new Paragraph(item.number)], shading: { type: "clear", fill: "F5F5F5" } }),
            new TableCell({ children: [new Paragraph(item.invoiceNumber || "-")] }),
            new TableCell({ children: [new Paragraph(item.invoiceDate ? new Date(item.invoiceDate).toLocaleDateString() : "-")] }),
            new TableCell({ children: [new Paragraph(item.invoiceTime || "-")], shading: { type: "clear", fill: "F5F5F5" } }),
          ];
        } else if (reportType === "product-report") {
          cells = [
            new TableCell({ children: [new Paragraph(String(index + 1))], shading: { type: "clear", fill: "F5F5F5" } }),
            new TableCell({ children: [new Paragraph(item.name)] }),
            new TableCell({ children: [new Paragraph(item.categoryId?.categoryName || "-")] }),
            new TableCell({ children: [new Paragraph(`$${item.price}`)], shading: { type: "clear", fill: "F5F5F5" } }),
            new TableCell({ children: [new Paragraph(String(item.stock))] }),
            new TableCell({ children: [new Paragraph(item.createdAt ? new Date(item.createdAt).toLocaleString() : "-")] }),
          ];
        }
        return new TableRow({ children: cells });
      });

      const headerCells = reportType === "daily-orders"
        ? ["S NO", "Product Name", "Category", "Qty", "Unit Price", "Total Price", "Order Date"]
        : reportType === "daily-suppliers"
        ? ["S NO", "Supplier Name", "Email", "Phone", "Invoice No", "Invoice Date", "Invoice Time"]
        : ["S NO", "Product Name", "Category", "Price", "Stock", "Created At"];

      const headerRow = new TableRow({
        children: headerCells.map(
          (header) =>
            new TableCell({
              children: [new Paragraph(new TextRun({ text: header, bold: true, color: "FFFFFF", size: 20 }))],
              shading: { type: "clear", fill: "3387AA" },
              margins: { top: 80, bottom: 80, left: 80, right: 80 },
            })
        ),
      });

      // Calculate summary
      let summaryText = "";
      if (reportType === "daily-orders") {
        const totalRevenue = filteredData.reduce((sum, order) => sum + order.totalPrice, 0);
        const totalQty = filteredData.reduce((sum, order) => sum + order.quantity, 0);
        summaryText = `Total Orders: ${filteredData.length} | Total Quantity: ${totalQty} | Total Revenue: $${totalRevenue.toFixed(2)}`;
      } else if (reportType === "daily-suppliers") {
        const withInvoice = filteredData.filter((s) => s.invoiceNumber).length;
        summaryText = `Total Suppliers: ${filteredData.length} | With Invoice: ${withInvoice}`;
      } else if (reportType === "product-report") {
        const totalStock = filteredData.reduce((sum, p) => sum + p.stock, 0);
        summaryText = `Total Products: ${filteredData.length} | Total Stock: ${totalStock}`;
      }

      const doc = new Document({
        sections: [
          {
            properties: {
              page: {
                pageHeight: 15840, // A4 height in twips
                pageWidth: 12240, // A4 width in twips
                margins: {
                  top: 720,
                  right: 720,
                  bottom: 720,
                  left: 720,
                },
              },
            },
            children: [
              new Paragraph({
                text: `Report: ${reportType.replace(/-/g, " ").toUpperCase()}`,
                bold: true,
                size: 32,
                spacing: { after: 100 },
              }),
              new Paragraph({
                text: `Generated: ${new Date().toLocaleString()}`,
                size: 20,
                spacing: { after: 200 },
              }),
              new Table({
                rows: [headerRow, ...tableData],
                width: { size: 100, type: "pct" },
                borders: {
                  top: { style: "single", size: 1, color: "000000" },
                  bottom: { style: "single", size: 1, color: "000000" },
                  left: { style: "single", size: 1, color: "000000" },
                  right: { style: "single", size: 1, color: "000000" },
                  insideHorizontal: { style: "single", size: 1, color: "000000" },
                  insideVertical: { style: "single", size: 1, color: "000000" },
                },
              }),
              new Paragraph(""),
              new Paragraph({
                text: "Summary",
                bold: true,
                size: 24,
                spacing: { after: 100 },
              }),
              new Paragraph({
                text: summaryText,
                size: 20,
              }),
            ],
          },
        ],
      });

      Packer.toBlob(doc).then((blob) => {
        saveAs(blob, `report-${reportType}-${new Date().toISOString().split('T')[0]}.docx`);
      });
    } catch (error) {
      console.error("Error generating Word document:", error);
      alert("Error generating Word document. Please try again.");
    }
  };

  return (
    <div className="w-full h-full flex flex-col gap-6 bg-[#e8f5ff] p-6 rounded-lg shadow-inner">
      <h1 className="text-3xl font-bold text-[#0b5394]">Reports</h1>

      {/* Report Type Selector */}
      <div className="bg-white p-4 rounded-lg shadow flex gap-4">
        <button
          onClick={() => setReportType("daily-orders")}
          className={`px-4 py-2 rounded font-semibold transition ${
            reportType === "daily-orders"
              ? "bg-sky-500 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          Daily Orders
        </button>
        <button
          onClick={() => setReportType("daily-suppliers")}
          className={`px-4 py-2 rounded font-semibold transition ${
            reportType === "daily-suppliers"
              ? "bg-sky-500 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          Daily Suppliers
        </button>
        <button
          onClick={() => setReportType("product-report")}
          className={`px-4 py-2 rounded font-semibold transition ${
            reportType === "product-report"
              ? "bg-sky-500 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          Product Report
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow flex gap-4 items-center justify-between">
        <div className="flex gap-4">
          {reportType === "daily-orders" && (
            <div>
              <label className="block text-sm font-semibold mb-2">Select Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="border border-sky-300 p-2 rounded"
              />
            </div>
          )}

          {reportType === "daily-suppliers" && (
            <div>
              <label className="block text-sm font-semibold mb-2">Select Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="border border-sky-300 p-2 rounded"
              />
            </div>
          )}

          {reportType === "product-report" && (
            <div>
              <label className="block text-sm font-semibold mb-2">Select Product</label>
              <select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                className="border border-sky-300 p-2 rounded bg-white"
              >
                <option value="">All Products</option>
                {products.map((product) => (
                  <option key={product._id} value={product._id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Export Buttons */}
        {filteredData.length > 0 && (
          <div className="flex gap-2">
            <button
              onClick={exportToPDF}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded font-semibold transition"
            >
              📄 PDF
            </button>
            <button
              onClick={exportToExcel}
              className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded font-semibold transition"
            >
              📊 Excel
            </button>
            <button
              onClick={exportToWord}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded font-semibold transition"
            >
              📝 Word
            </button>
          </div>
        )}
      </div>

      {/* Report Data */}
      {loading ? (
        <div className="text-center text-gray-600">Loading...</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden" id="report-table">
          {reportType === "daily-orders" && (
            <table className="w-full border-collapse">
              <thead className="bg-sky-200">
                <tr>
                  <th className="p-3 border">S NO</th>
                  <th className="p-3 border">Product Name</th>
                  <th className="p-3 border">Category</th>
                  <th className="p-3 border">Quantity</th>
                  <th className="p-3 border">Unit Price</th>
                  <th className="p-3 border">Total Price</th>
                  <th className="p-3 border">Order Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.length > 0 ? (
                  filteredData.map((order, index) => (
                    <tr key={order._id} className="hover:bg-sky-50">
                      <td className="p-3 border">{index + 1}</td>
                      <td className="p-3 border">{order.product?.name || '-'}</td>
                      <td className="p-3 border">{order.product?.categoryId?.categoryName || '-'}</td>
                      <td className="p-3 border">{order.quantity}</td>
                      <td className="p-3 border">${order.product?.price || '-'}</td>
                      <td className="p-3 border">${order.totalPrice}</td>
                      <td className="p-3 border">{new Date(order.orderDate).toLocaleString()}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="p-3 border text-center text-gray-500">
                      No orders found for this date
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

          {reportType === "daily-suppliers" && (
            <table className="w-full border-collapse">
              <thead className="bg-sky-200">
                <tr>
                  <th className="p-3 border">S NO</th>
                  <th className="p-3 border">Supplier Name</th>
                  <th className="p-3 border">Email</th>
                  <th className="p-3 border">Phone</th>
                  <th className="p-3 border">Address</th>
                  <th className="p-3 border">Invoice Number</th>
                  <th className="p-3 border">Invoice Date</th>
                  <th className="p-3 border">Invoice Time</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.length > 0 ? (
                  filteredData.map((supplier, index) => (
                    <tr key={supplier._id} className="hover:bg-sky-50">
                      <td className="p-3 border">{index + 1}</td>
                      <td className="p-3 border">{supplier.name}</td>
                      <td className="p-3 border">{supplier.email}</td>
                      <td className="p-3 border">{supplier.number}</td>
                      <td className="p-3 border">{supplier.address}</td>
                      <td className="p-3 border">{supplier.invoiceNumber || '-'}</td>
                      <td className="p-3 border">
                        {supplier.invoiceDate ? new Date(supplier.invoiceDate).toLocaleDateString() : '-'}
                      </td>
                      <td className="p-3 border">{supplier.invoiceTime || '-'}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="p-3 border text-center text-gray-500">
                      No suppliers found for this date
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

          {reportType === "product-report" && (
            <table className="w-full border-collapse">
              <thead className="bg-sky-200">
                <tr>
                  <th className="p-3 border">S NO</th>
                  <th className="p-3 border">Product Name</th>
                  <th className="p-3 border">Category</th>
                  <th className="p-3 border">Price</th>
                  <th className="p-3 border">Stock</th>
                  <th className="p-3 border">Created At</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.length > 0 ? (
                  filteredData.map((product, index) => (
                    <tr key={product._id} className="hover:bg-sky-50">
                      <td className="p-3 border">{index + 1}</td>
                      <td className="p-3 border">{product.name}</td>
                      <td className="p-3 border">{product.categoryId?.categoryName || '-'}</td>
                      <td className="p-3 border">${product.price}</td>
                      <td className="p-3 border">{product.stock}</td>
                      <td className="p-3 border">
                        {product.createdAt ? new Date(product.createdAt).toLocaleString() : '-'}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="p-3 border text-center text-gray-500">
                      No products found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Summary Stats */}
      {filteredData.length > 0 && (
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-lg font-bold text-[#0b5394] mb-3">Summary</h2>
          {reportType === "daily-orders" && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-sky-50 p-3 rounded border border-sky-200">
                <p className="text-sm text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold text-sky-600">{filteredData.length}</p>
              </div>
              <div className="bg-sky-50 p-3 rounded border border-sky-200">
                <p className="text-sm text-gray-600">Total Quantity</p>
                <p className="text-2xl font-bold text-sky-600">
                  {filteredData.reduce((sum, order) => sum + order.quantity, 0)}
                </p>
              </div>
              <div className="bg-green-50 p-3 rounded border border-green-200">
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-green-600">
                  ${filteredData.reduce((sum, order) => sum + order.totalPrice, 0).toFixed(2)}
                </p>
              </div>
              <div className="bg-purple-50 p-3 rounded border border-purple-200">
                <p className="text-sm text-gray-600">Avg Order Value</p>
                <p className="text-2xl font-bold text-purple-600">
                  ${(filteredData.reduce((sum, order) => sum + order.totalPrice, 0) / filteredData.length).toFixed(2)}
                </p>
              </div>
            </div>
          )}
          {reportType === "daily-suppliers" && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="bg-sky-50 p-3 rounded border border-sky-200">
                <p className="text-sm text-gray-600">Total Suppliers</p>
                <p className="text-2xl font-bold text-sky-600">{filteredData.length}</p>
              </div>
              <div className="bg-sky-50 p-3 rounded border border-sky-200">
                <p className="text-sm text-gray-600">With Invoice</p>
                <p className="text-2xl font-bold text-sky-600">
                  {filteredData.filter((s) => s.invoiceNumber).length}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Reports;

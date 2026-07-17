export const exportToExcel = (data, filename) => {
  if (!data || !data.length) {
    alert("No data available to export.");
    return;
  }

  // Get headers
  const headers = Object.keys(data[0]);
  
  // Build CSV rows
  const csvRows = [];
  
  // Add header row
  csvRows.push(headers.join(","));
  
  // Add data rows
  for (const row of data) {
    const values = headers.map(header => {
      const val = row[header];
      // Escape double quotes and wrap in quotes if contains comma
      const escaped = ('' + (val ?? '')).replace(/"/g, '""');
      return escaped.includes(',') || escaped.includes('\n') || escaped.includes('"') 
        ? `"${escaped}"` 
        : escaped;
    });
    csvRows.push(values.join(","));
  }
  
  const csvContent = csvRows.join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  
  // Trigger download
  const link = document.createElement("a");
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${filename}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } else {
    alert("Your browser does not support exporting downloads.");
  }
};

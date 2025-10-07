document.getElementById("scrape-btn").addEventListener("click", (e) => {
    e.preventDefault(); // Prevent any default behavior
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs.length > 0) {
            chrome.scripting.executeScript({
                target: { tabId: tabs[0].id },
                files: ["content_script.js"]
            });
            // Removed location.reload() to allow real-time updates
        }
    });
})

chrome.storage.local.get("mtwData", (responseFromStorage) => {
    let mtwData = responseFromStorage.mtwData || [];
    populateTable(mtwData)
})

// Listen for storage changes to update the table in real-time
chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'local' && changes.mtwData) {
        populateTable(changes.mtwData.newValue);
    }
});


function populateTable(data) {
    const tableBody = document.querySelector("#dataTable tbody");
    tableBody.innerHTML = ""; // Clear existing rows

    data.forEach(entry => {
        const row = document.createElement("tr");

        // Remove the leading "|" and handle multiple phone numbers
        const comanyname = entry.comanyname || "Not found";
        const manager = entry.managingDirectors || "Not found";
        const inhaber = entry.owners || "Not found";
        const geschaeftsfuehrung = entry.geschaeftsfuehrung || "Not found";
        const vertrieb = entry.vertrieb || "Not found";
        const marketing = entry.marketing || "Not found";
        const einkauf = entry.einkauf || "Not found";
        const technischeLeitung = entry.technischeLeitung || "Not found";
        const email = entry.emails ? entry.emails.replace("|", "") : "";
        const phones = entry.telephones ? entry.telephones.replace("|", "").split("|").join(", ") : "";
        const website = entry.websites ? entry.websites.replace("|", "") : "";

        row.innerHTML = `
            <td>${comanyname}</td>
            <td>${manager}</td>
            <td>${inhaber}</td>
            <td>${geschaeftsfuehrung}</td>
            <td>${vertrieb}</td>
            <td>${marketing}</td>
            <td>${einkauf}</td>
            <td>${technischeLeitung}</td>
            <td>${email}</td>
            <td>${phones}</td>
            <td>${website ? `<a href="http://${website}" target="_blank">${website}</a>` : ""}</td>
        `;

        tableBody.appendChild(row);
    });
}



// Function to export table data to CSV
function exportTableToCSV(filename) {
    const table = document.getElementById("dataTable");
    let csv = [];

    // Get table headers
    const headers = [];
    table.querySelectorAll("thead th").forEach(th => headers.push(th.innerText));
    csv.push(headers.join(",")); // Convert headers to CSV row

    // Get table rows
    table.querySelectorAll("tbody tr").forEach(row => {
        const rowData = [];
        row.querySelectorAll("td").forEach(td => rowData.push(td.innerText));
        csv.push(rowData.join(",")); // Convert row data to CSV format
    });

    // Create CSV file and trigger download
    const csvFile = new Blob([csv.join("\n")], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(csvFile);
    link.download = filename;
    link.click();
}

// Function to export table data to XLSX
function exportTableToXLSX(filename) {
    const table = document.getElementById("dataTable");
    const ws = XLSX.utils.table_to_sheet(table); // Convert table to worksheet
    const wb = XLSX.utils.book_new(); // Create new workbook
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1"); // Append worksheet

    // Save the file
    XLSX.writeFile(wb, filename);
}

document.getElementById("export-csv-btn")?.addEventListener("click", () => exportTableToCSV("table_data.csv"));

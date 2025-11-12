// =======================
// Global Variables
// =======================
let discrepancyChart = null;
let matchChart = null;
let isDarkMode = false;
let allTableData = []; // Store all data for virtual scrolling
let visibleRows = 50; // Number of rows to display at once
let currentOffset = 0; // Current scroll offset
let isProcessing = false; // To prevent multiple simultaneous processing

// =======================
// DOM Ready Initialization
// =======================
document.addEventListener('DOMContentLoaded', function() {
  // Initialize Particles.js
  initParticles();
  
  // Add file name display listeners
  document.getElementById('erpFile').addEventListener('change', function(e) {
    const fileName = e.target.files[0] ? e.target.files[0].name : 'No file selected';
    document.getElementById('erpFileName').textContent = fileName;
  });
  
  document.getElementById('localFile').addEventListener('change', function(e) {
    const fileName = e.target.files[0] ? e.target.files[0].name : 'No file selected';
    document.getElementById('localFileName').textContent = fileName;
  });
  
  // Add modal functionality
  document.getElementById('helpBtn').addEventListener('click', function() {
    document.getElementById('helpModal').style.display = 'flex';
  });
  
  document.querySelector('#helpModal .close').addEventListener('click', function() {
    document.getElementById('helpModal').style.display = 'none';
  });
  
  // Close modal when clicking outside
  window.addEventListener('click', function(event) {
    const modal = document.getElementById('helpModal');
    if (event.target === modal) {
      modal.style.display = 'none';
    }
  });
});

// =======================
// Particle Background
// =======================
function initParticles() {
  if (typeof particlesJS !== 'undefined') {
    particlesJS('particles-js', {
      particles: {
        number: { value: 80, density: { enable: true, value_area: 800 } },
        color: { value: isDarkMode ? "#00ff9d" : "#00b36b" },
        shape: { type: "circle" },
        opacity: { value: 0.5, random: true },
        size: { value: 3, random: true },
        line_linked: {
          enable: true,
          distance: 150,
          color: isDarkMode ? "#00ff9d" : "#00b36b",
          opacity: 0.3,
          width: 1
        },
        move: {
          enable: true,
          speed: 2,
          direction: "none",
          random: true,
          straight: false,
          out_mode: "out",
          bounce: false
        }
      },
      interactivity: {
        detect_on: "canvas",
        events: {
          onhover: { enable: true, mode: "repulse" },
          onclick: { enable: true, mode: "push" },
          resize: true
        }
      }
    });
  }
}

// =======================
// Theme Toggle Function
// =======================
function toggleDarkMode() {
  isDarkMode = !isDarkMode;
  document.body.classList.toggle('dark-mode', isDarkMode);
  
  // Update toggle button icon
  const toggleButton = document.getElementById('darkModeToggle');
  toggleButton.textContent = isDarkMode ? '☀️' : '🌓';
  
  // Update particles
  initParticles();
  
  // Update charts to match theme
  if (discrepancyChart) {
    discrepancyChart.options.plugins.title.color = isDarkMode ? '#ffffff' : '#0a0e17';
    discrepancyChart.options.scales.y.title.color = isDarkMode ? '#a0a0c0' : '#4a5568';
    discrepancyChart.update();
  }
  
  if (matchChart) {
    matchChart.options.plugins.title.color = isDarkMode ? '#ffffff' : '#0a0e17';
    matchChart.update();
  }
}

// =======================
// Utility Functions
// =======================
function showLoading(show) {
  document.getElementById('loading').style.display = show ? 'flex' : 'none';
  if (!show) {
    // Hide progress when loading is hidden
    document.getElementById('progressContainer').style.display = 'none';
    document.getElementById('progressText').textContent = '';
  }
}

function showProgress(percent, message) {
  const progressContainer = document.getElementById('progressContainer');
  const progressBar = document.getElementById('progressBar');
  const progressText = document.getElementById('progressText');
  
  progressContainer.style.display = 'block';
  progressBar.style.width = percent + '%';
  progressText.textContent = message;
}

function showError(message) {
  alert('Error: ' + message);
  showLoading(false);
}

// Validate file format
function validateFileFormat(rows, fileName) {
  if (!rows || rows.length === 0) {
    return 'File is empty or could not be parsed.';
  }
  
  const header = rows[0];
  if (header.length < 3) {
    return `File "${fileName}" does not have enough columns. Expected at least 3 columns (Date, Account, Amount).`;
  }
  
  // Check if header matches expected format (case insensitive)
  const dateCol = header[0].toLowerCase().trim();
  const accountCol = header[1].toLowerCase().trim();
  const amountCol = header[2].toLowerCase().trim();
  
  if (!dateCol.includes('date') || !accountCol.includes('account') || !amountCol.includes('amount')) {
    return `File "${fileName}" does not appear to have the correct column format. Expected: Date, Account, Amount.`;
  }
  
  return null; // No error
}

// =======================
// Visualization Functions
// =======================
function initializeCharts() {
  const discrepancyCtx = document.getElementById('discrepancyChart').getContext('2d');
  const matchCtx = document.getElementById('matchChart').getContext('2d');
  
  // Destroy existing charts if they exist
  if (discrepancyChart) {
    discrepancyChart.destroy();
  }
  if (matchChart) {
    matchChart.destroy();
  }
  
  // Create new charts
  discrepancyChart = new Chart(discrepancyCtx, {
    type: 'bar',
    data: {
      labels: [],
      datasets: [{
        label: 'Discrepancy Count',
        data: [],
        backgroundColor: isDarkMode ? 
          'rgba(255, 0, 100, 0.7)' : 
          'rgba(255, 0, 100, 0.6)',
        borderColor: isDarkMode ? 
          'rgba(255, 102, 179, 1)' : 
          'rgba(255, 0, 100, 1)',
        borderWidth: 1,
        borderRadius: 8,
        hoverBackgroundColor: isDarkMode ? 
          'rgba(255, 102, 179, 0.9)' : 
          'rgba(255, 0, 100, 0.8)'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: {
          display: true,
          text: 'Discrepancies by Account',
          color: isDarkMode ? '#ffffff' : '#0a0e17',
          font: {
            family: 'Orbitron',
            size: 16
          }
        },
        legend: {
          labels: {
            color: isDarkMode ? '#a0a0c0' : '#4a5568',
            font: {
              family: 'Exo 2'
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: 'Number of Records',
            color: isDarkMode ? '#a0a0c0' : '#4a5568',
            font: {
              family: 'Exo 2'
            }
          },
          ticks: {
            color: isDarkMode ? '#a0a0c0' : '#4a5568'
          },
          grid: {
            color: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
          }
        },
        x: {
          ticks: {
            color: isDarkMode ? '#a0a0c0' : '#4a5568'
          },
          grid: {
            color: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
          }
        }
      },
      animation: {
        duration: 2000,
        easing: 'easeOutQuart'
      }
    }
  });
  
  matchChart = new Chart(matchCtx, {
    type: 'doughnut',
    data: {
      labels: ['Matched', 'Discrepancies'],
      datasets: [{
        data: [],
        backgroundColor: [
          isDarkMode ? 'rgba(0, 255, 157, 0.7)' : 'rgba(0, 179, 107, 0.6)',
          isDarkMode ? 'rgba(255, 0, 100, 0.7)' : 'rgba(255, 0, 100, 0.6)'
        ],
        borderColor: [
          isDarkMode ? 'rgba(0, 255, 157, 1)' : 'rgba(0, 179, 107, 1)',
          isDarkMode ? 'rgba(255, 0, 100, 1)' : 'rgba(255, 0, 100, 1)'
        ],
        borderWidth: 2,
        hoverOffset: 15
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: {
          display: true,
          text: 'Match vs Discrepancy Ratio',
          color: isDarkMode ? '#ffffff' : '#0a0e17',
          font: {
            family: 'Orbitron',
            size: 16
          }
        },
        legend: {
          labels: {
            color: isDarkMode ? '#a0a0c0' : '#4a5568',
            font: {
              family: 'Exo 2',
              size: 12
            },
            padding: 20
          }
        }
      },
      animation: {
        animateRotate: true,
        animateScale: true,
        duration: 2000,
        easing: 'easeOutQuart'
      }
    }
  });
}

function updateCharts(data) {
  // Show visualization section
  document.querySelector('.visualization-panel').style.display = 'block';
  
  // Initialize charts if not already done
  if (!discrepancyChart || !matchChart) {
    initializeCharts();
  }
  
  // Process data for charts
  const accountDiscrepancies = {};
  let matchedCount = 0;
  let discrepancyCount = 0;
  
  data.forEach(row => {
    const isDiscrepancy = row.isDiscrepancy;
    const account = row.account;
    
    if (isDiscrepancy) {
      discrepancyCount++;
      accountDiscrepancies[account] = (accountDiscrepancies[account] || 0) + 1;
    } else {
      matchedCount++;
    }
  });
  
  // Update discrepancy chart
  const accounts = Object.keys(accountDiscrepancies);
  const counts = accounts.map(account => accountDiscrepancies[account]);
  
  discrepancyChart.data.labels = accounts;
  discrepancyChart.data.datasets[0].data = counts;
  discrepancyChart.update();
  
  // Update match chart
  matchChart.data.datasets[0].data = [matchedCount, discrepancyCount];
  matchChart.update();
}

// =======================
// File Parsing
// =======================
function parseCSV(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: false,
      skipEmptyLines: true,
      complete: function(results) {
        if (results.errors.length > 0) {
          reject('CSV parsing error: ' + results.errors[0].message);
        } else {
          resolve(results.data);
        }
      },
      error: function(error) {
        reject('Failed to parse CSV: ' + error.message);
      }
    });
  });
}

function parseExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      try {
        showProgress(50, 'Parsing Excel file...');
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
        resolve(rows);
      } catch (err) {
        reject('Failed to parse Excel file: ' + err.message);
      }
    };
    reader.onerror = err => reject('File read error: ' + err.message);
    reader.readAsArrayBuffer(file);
  });
}

function readFile(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (ext === 'csv') return parseCSV(file);
  if (ext === 'xls' || ext === 'xlsx') return parseExcel(file);
  return Promise.reject('Unsupported file type: ' + ext);
}

// =======================
// Main Compare Function
// =======================
async function compareSheets() {
  // Prevent multiple simultaneous processing
  if (isProcessing) {
    showError('Processing already in progress. Please wait.');
    return;
  }
  
  const erpFile = document.getElementById('erpFile').files[0];
  const localFile = document.getElementById('localFile').files[0];

  if (!erpFile || !localFile) {
    showError('Please upload both ERP and Local files!');
    return;
  }

  isProcessing = true;
  showLoading(true);
  document.getElementById('exportBtn').style.display = 'none';

  try {
    showProgress(10, 'Reading ERP file...');
    const erpData = await readFile(erpFile);
    
    showProgress(30, 'Reading Local file...');
    const localData = await readFile(localFile);
    
    // Validate file formats
    const erpError = validateFileFormat(erpData, erpFile.name);
    if (erpError) {
      showError(erpError);
      return;
    }
    
    const localError = validateFileFormat(localData, localFile.name);
    if (localError) {
      showError(localError);
      return;
    }
    
    showProgress(50, 'Comparing data...');
    const comparisonData = populateTable(erpData, localData);
    
    showProgress(70, 'Generating analytics...');
    updateCharts(comparisonData);
    
    showProgress(90, 'Finalizing...');
    document.getElementById('exportBtn').style.display = 'block';
    
    // Add animation to stats
    animateStats();
  } catch (err) {
    showError('Error reading files: ' + err);
  } finally {
    showLoading(false);
    isProcessing = false;
  }
}

// =======================
// Stats Animation
// =======================
function animateStats() {
  const stats = document.querySelectorAll('.stat-value');
  stats.forEach(stat => {
    const finalValue = parseFloat(stat.textContent.replace(/[^0-9.-]+/g,""));
    if (!isNaN(finalValue)) {
      animateValue(stat, 0, finalValue, 2000);
    }
  });
}

function animateValue(element, start, end, duration) {
  const range = end - start;
  const increment = range / (duration / 16);
  let current = start;
  
  const timer = setInterval(function() {
    current += increment;
    if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
      clearInterval(timer);
      current = end;
    }
    if (element.textContent.includes('%')) {
      element.textContent = current.toFixed(1) + '%';
    } else if (Number.isInteger(end)) {
      element.textContent = Math.floor(current).toLocaleString();
    } else {
      element.textContent = current.toFixed(2).toLocaleString();
    }
  }, 16);
}

// =======================
// Virtual Scrolling Functions
// =======================
function renderTableRows(startIndex = 0, count = visibleRows) {
  const tableBody = document.querySelector('#resultTable tbody');
  
  // Clear table if starting from beginning
  if (startIndex === 0) {
    tableBody.innerHTML = '';
  }
  
  const endIndex = Math.min(startIndex + count, allTableData.length);
  
  for (let i = startIndex; i < endIndex; i++) {
    const rowData = allTableData[i];
    const tr = document.createElement('tr');
    tr.className = rowData.rowClass;
    tr.innerHTML = `
      <td><input type="checkbox" class="rowCheckbox" checked data-index="${i}"></td>
      <td>${rowData.date}</td>
      <td>${rowData.account}</td>
      <td>${rowData.erpAmount.toFixed(2)}</td>
      <td>${rowData.localAmount.toFixed(2)}</td>
      <td>${rowData.status}</td>
    `;
    tableBody.appendChild(tr);
  }
  
  // Update select all checkbox state
  updateSelectAllState();
}

function updateSelectAllState() {
  const checkboxes = document.querySelectorAll('.rowCheckbox');
  const checkedBoxes = document.querySelectorAll('.rowCheckbox:checked');
  const selectAll = document.getElementById('headerSelectAll');
  
  if (checkboxes.length > 0 && checkedBoxes.length === checkboxes.length) {
    selectAll.checked = true;
    selectAll.indeterminate = false;
  } else if (checkedBoxes.length > 0) {
    selectAll.checked = false;
    selectAll.indeterminate = true;
  } else {
    selectAll.checked = false;
    selectAll.indeterminate = false;
  }
}

// =======================
// Sorting Functionality (updated for virtual scrolling)
// =======================
let sortOrder = {}; // Object to track sort order for each column

function sortTable(columnIndex) {
  // Add visual feedback
  const header = event.target;
  header.classList.add('sorting');
  
  // Toggle sort order
  sortOrder[columnIndex] = sortOrder[columnIndex] === 'asc' ? 'desc' : 'asc';
  
  // Sort all data
  allTableData.sort((a, b) => {
    let aText, bText;
    
    // Map column index to data property
    switch(columnIndex) {
      case 1: // Date
        aText = a.date;
        bText = b.date;
        break;
      case 2: // Account
        aText = a.account;
        bText = b.account;
        break;
      case 3: // ERP Amount
        aText = a.erpAmount;
        bText = b.erpAmount;
        break;
      case 4: // Local Amount
        aText = a.localAmount;
        bText = b.localAmount;
        break;
      case 5: // Status
        aText = a.isDiscrepancy ? 'Discrepancy' : 'Matched';
        bText = b.isDiscrepancy ? 'Discrepancy' : 'Matched';
        break;
      default:
        return 0;
    }
    
    // For numeric columns
    if (columnIndex === 3 || columnIndex === 4) {
      return sortOrder[columnIndex] === 'asc' ? aText - bText : bText - aText;
    }
    
    // For date column
    if (columnIndex === 1) {
      const aDate = new Date(aText);
      const bDate = new Date(bText);
      return sortOrder[columnIndex] === 'asc' ? aDate - bDate : bDate - aDate;
    }
    
    // For text columns
    return sortOrder[columnIndex] === 'asc' ? 
      String(aText).localeCompare(String(bText)) : 
      String(bText).localeCompare(String(aText));
  });
  
  // Reset offset and re-render
  currentOffset = 0;
  renderTableRows(0, visibleRows);
  
  // Update header arrows
  updateSortArrows(columnIndex);
  
  // Remove visual feedback after delay
  setTimeout(() => {
    header.classList.remove('sorting');
  }, 500);
}

function updateSortArrows(sortedColumnIndex) {
  const headers = document.querySelectorAll('#resultTable th:not(:first-child)'); // Skip checkbox column
  
  headers.forEach((header, index) => {
    // Adjust index since we skipped the first column
    const actualIndex = index + 1;
    
    // Clear previous arrows
    header.textContent = header.textContent.replace(/ ▲| ▼/, '');
    
    // Add arrow for sorted column
    if (actualIndex === sortedColumnIndex) {
      const arrow = sortOrder[sortedColumnIndex] === 'asc' ? ' ▲' : ' ▼';
      header.textContent += arrow;
    }
  });
}

// =======================
// Populate Table with Virtual Scrolling
// =======================
function populateTable(erpData, localData) {
  const tableBody = document.querySelector('#resultTable tbody');
  tableBody.innerHTML = '';

  // Add event listeners to headers for sorting (skip first header which is checkbox)
  const headers = document.querySelectorAll('#resultTable th:not(:first-child)');
  headers.forEach((header, index) => {
    // Adjust index since we skipped the first column
    const columnIndex = index + 1;
    header.style.cursor = 'pointer';
    header.addEventListener('click', () => sortTable(columnIndex));
  });

  const erpMap = {};
  // Skip header row when processing data
  erpData.slice(1).forEach(row => {
    const date = row[0]?.trim();
    const account = row[1]?.trim();
    const amount = parseFloat(row[2]);
    if (date && account && !isNaN(amount)) {
      erpMap[date + '|' + account] = amount;
    }
  });

  let totalERP = 0, totalLocal = 0, discrepancies = 0;
  allTableData = []; // Reset stored data

  // Skip header row when processing data
  localData.slice(1).forEach(row => {
    const date = row[0]?.trim();
    const account = row[1]?.trim();
    const localAmount = parseFloat(row[2]);
    if (!date || !account || isNaN(localAmount)) return;

    const erpAmount = erpMap[date + '|' + account] ?? 0;
    let status = '', rowClass = '';
    const diff = Math.abs(localAmount - erpAmount);
    const isDiscrepancy = localAmount !== erpAmount;

    if (isDiscrepancy) {
      status = `<span class="discrepancy-badge">Discrepancy</span>`;
      rowClass = 'discrepancy-row';
      if (diff > 100) rowClass += ' large-discrepancy';
      discrepancies++;
    } else {
      status = '<span class="matched-status">✔ Matched</span>'; // Tick with text
    }

    totalERP += erpAmount;
    totalLocal += localAmount;
    
    // Store data for virtual scrolling
    allTableData.push({
      date: date,
      account: account,
      erpAmount: erpAmount,
      localAmount: localAmount,
      status: status,
      rowClass: rowClass,
      isDiscrepancy: isDiscrepancy
    });
  });

  // Render initial set of rows
  renderTableRows(0, visibleRows);
  
  // Add scroll event listener for virtual scrolling
  const tableContainer = document.getElementById('tableContainer');
  tableContainer.addEventListener('scroll', handleTableScroll);
  
  // Update stats with animation
  const matchRate = totalERP > 0 ? ((totalERP - discrepancies) / totalERP * 100) : 0;
  document.getElementById('totalERP').textContent = totalERP.toFixed(2);
  document.getElementById('totalLocal').textContent = totalLocal.toFixed(2);
  document.getElementById('discrepancies').textContent = discrepancies;
  document.getElementById('matchRate').textContent = matchRate.toFixed(1) + '%';
  
  return allTableData; // Return data for charts
}

function handleTableScroll(event) {
  const container = event.target;
  const scrollTop = container.scrollTop;
  const scrollHeight = container.scrollHeight;
  const clientHeight = container.clientHeight;
  
  // Check if we're near the bottom (within 100px)
  if (scrollHeight - scrollTop - clientHeight < 100) {
    const nextStartIndex = Math.min(currentOffset + visibleRows, allTableData.length);
    if (nextStartIndex < allTableData.length) {
      renderTableRows(nextStartIndex, visibleRows);
      currentOffset = nextStartIndex;
    }
  }
}

// =======================
// Advanced Filtering
// =======================
function applyAdvancedFilters() {
  const minDiscrepancy = parseFloat(document.getElementById('minDiscrepancy').value) || 0;
  const maxDiscrepancy = parseFloat(document.getElementById('maxDiscrepancy').value) || Infinity;
  const statusFilter = document.getElementById('statusFilter').value;
  const accountQuery = document.getElementById('searchAccount').value.toLowerCase();
  
  document.querySelectorAll('#resultTable tbody tr').forEach(tr => {
    const accountCell = tr.cells[2].textContent.toLowerCase();
    const erpAmount = parseFloat(tr.cells[3].textContent);
    const localAmount = parseFloat(tr.cells[4].textContent);
    const statusCell = tr.cells[5].textContent;
    
    // Account filter
    const matchesAccount = accountQuery === '' || accountCell.includes(accountQuery);
    
    // Discrepancy amount filter
    const discrepancy = Math.abs(erpAmount - localAmount);
    const matchesDiscrepancy = discrepancy >= minDiscrepancy && discrepancy <= maxDiscrepancy;
    
    // Status filter
    let matchesStatus = true;
    if (statusFilter === 'matched') {
      matchesStatus = statusCell.includes('✔ Matched');
    } else if (statusFilter === 'discrepancy') {
      matchesStatus = statusCell.includes('Discrepancy');
    }
    
    // Apply all filters
    tr.style.display = (matchesAccount && matchesDiscrepancy && matchesStatus) ? '' : 'none';
  });
}

function resetFilters() {
  // Reset all filter inputs
  document.getElementById('searchAccount').value = '';
  document.getElementById('startDate').value = '';
  document.getElementById('endDate').value = '';
  document.getElementById('minDiscrepancy').value = '';
  document.getElementById('maxDiscrepancy').value = '';
  document.getElementById('statusFilter').value = 'all';
  
  // Show all rows
  document.querySelectorAll('#resultTable tbody tr').forEach(tr => {
    tr.style.display = '';
  });
}

// =======================
// Get Selected Rows (updated for virtual scrolling)
// =======================
function getSelectedRows() {
  const rows = [];
  document.querySelectorAll('#resultTable tbody tr').forEach(tr => {
    const cb = tr.querySelector('.rowCheckbox');
    if (cb.checked && tr.style.display !== 'none') {
      const cells = Array.from(tr.querySelectorAll('td')).slice(1);
      rows.push(cells.map(td => td.textContent.trim()));
    }
  });
  return rows;
}

// =======================
// Export Functions
// =======================
document.getElementById('exportBtn').addEventListener('click', () => {
  const type = document.getElementById('exportType').value;
  if (type === 'csv') exportCSV();
  else if (type === 'xlsx') exportExcel();
  else if (type === 'pdf') exportPDF();
});

function exportCSV() {
  const rows = getSelectedRows();
  if (!rows.length) { alert('No rows selected!'); return; }
  const csv = [['Date','Account','ERP Amount','Local Amount','Status'], ...rows]
    .map(r => r.map(c => `"${c}"`).join(',')).join('\n');
  const blob = new Blob([csv], {type: 'text/csv'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'erp_reconciliation_result.csv';
  link.click();
}

function exportExcel() {
  const rows = getSelectedRows();
  if (!rows.length) { alert('No rows selected!'); return; }
  const wb = XLSX.utils.book_new();
  const ws_data = [['Date','Account','ERP Amount','Local Amount','Status'], ...rows];
  const ws = XLSX.utils.aoa_to_sheet(ws_data);

  // Header styling
  const headerRange = XLSX.utils.decode_range(ws['!ref']);
  for(let C = headerRange.s.c; C <= headerRange.e.c; ++C) {
    const cell = ws[XLSX.utils.encode_cell({r:0, c:C})];
    if(!cell.s) cell.s = {};
    cell.s = {
      font: { bold: true, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: "4F86F7" } },
      alignment: { horizontal: "center" }
    };
  }

  // Discrepancy row styling
  for(let R=1; R<=rows.length; R++) {
    if (ws_data[R][4].includes('Discrepancy')) {
      for(let C = 0; C <=4; C++) {
        const cell = ws[XLSX.utils.encode_cell({r:R, c:C})];
        if(!cell.s) cell.s = {};
        cell.s.fill = { fgColor: { rgb: "FFCCCC" } };
      }
    }
  }

  XLSX.utils.book_append_sheet(wb, ws, 'Result');
  XLSX.writeFile(wb, 'erp_reconciliation_result.xlsx');
}

function exportPDF() {
  const rows = getSelectedRows();
  if (!rows.length) { alert('No rows selected!'); return; }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text('ERP Reconciliation Result', 14, 20);

  doc.autoTable({
    startY: 30,
    head: [['Date','Account','ERP Amount','Local Amount','Status']],
    body: rows,
    styles: { fontSize: 10, cellPadding: 3 },
    headStyles: { fillColor: [79,134,247], textColor: 255, halign: 'center', fontStyle: 'bold' },
    bodyStyles: { halign: 'center' },
    alternateRowStyles: { fillColor: [240,240,240] },
    didParseCell: function(data) {
      if (data.row.index >= 0 && rows[data.row.index][4].includes('Discrepancy')) {
        data.cell.styles.fillColor = [255,230,230];
        data.cell.styles.textColor = [168,0,0];
        data.cell.styles.fontStyle = 'bold';
      }
      if (data.row.index >= 0 && rows[data.row.index][4].includes('✔ Matched')) {
        data.cell.styles.textColor = [0,100,0];
      }
    }
  });

  doc.save('erp_reconciliation_result.pdf');
}

// =======================
// Date Range Filter (updated)
// =======================
document.getElementById('applyDateRangeBtn').addEventListener('click', () => {
  const startStr = document.getElementById('startDate').value;
  const endStr = document.getElementById('endDate').value;

  if (!startStr || !endStr) { alert('Select both start and end dates!'); return; }

  const start = new Date(startStr);
  const end = new Date(endStr);

  document.querySelectorAll('#resultTable tbody tr').forEach(tr => {
    const rowDate = new Date(tr.cells[1].textContent);
    // Only apply date filter if row is currently visible
    if (tr.style.display !== 'none') {
      tr.style.display = (rowDate >= start && rowDate <= end) ? '' : 'none';
    }
  });
});

// =======================
// Event Listeners
// =======================
document.getElementById('darkModeToggle').addEventListener('click', toggleDarkMode);
document.getElementById('applyAdvancedFilterBtn').addEventListener('click', applyAdvancedFilters);
document.getElementById('resetFiltersBtn').addEventListener('click', resetFilters);

// =======================
// Checkbox Select All (updated for virtual scrolling)
// =======================
document.getElementById('headerSelectAll').addEventListener('change', function() {
  const checked = this.checked;
  document.querySelectorAll('.rowCheckbox').forEach(cb => {
    cb.checked = checked;
  });
});

// Attach Compare Button
document.getElementById('compareBtn').addEventListener('click', compareSheets);
import React, { useState } from 'react'
import apiUrl from './api'

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character])
}

function downloadFile(content, type, filename) {
  const blob = new Blob([content], { type })
  const url = window.URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => window.URL.revokeObjectURL(url), 1000)
}

export default function ExportReports({ token }) {
  const [exporting, setExporting] = useState(false)

  async function fetchSummary() {
    if (!token) throw new Error('You must be signed in to generate a report.')
    const response = await fetch(apiUrl('/api/finance/summary'), {
      headers: { Authorization: 'Bearer ' + token },
      cache: 'no-store',
    })
    if (!response.ok) {
      const message = await response.text()
      throw new Error(message || 'Unable to load financial data.')
    }
    const data = await response.json()
    return {
      ...data,
      incomes: Array.isArray(data.incomes) ? data.incomes : [],
      expenses: Array.isArray(data.expenses) ? data.expenses : [],
    }
  }

  async function handleExportCSV() {
    setExporting(true)
    try {
      if (!token) throw new Error('You must be signed in to export data.')
      const response = await fetch(apiUrl('/api/finance/export/csv'), {
        headers: { Authorization: 'Bearer ' + token },
      })
      if (!response.ok) {
        const message = await response.text()
        throw new Error(message || 'Unable to export CSV.')
      }
      downloadFile(
        await response.text(),
        'text/csv;charset=utf-8',
        `spendwise_export_${new Date().toISOString().slice(0, 10)}.csv`
      )
    } catch (error) {
      console.error('Export failed:', error)
      alert('Export failed: ' + error.message)
    } finally {
      setExporting(false)
    }
  }

  async function handleGenerateReport() {
    setExporting(true)
    try {
      const data = await fetchSummary()
      const money = value => (Number(value) || 0).toFixed(2)
      const expenseRows = data.expenses.slice(0, 20).map(expense => `
        <tr>
          <td>${escapeHtml(expense.date)}</td>
          <td>${escapeHtml(expense.description)}</td>
          <td>${escapeHtml(expense.category || 'Other')}</td>
          <td>₹${money(expense.amount)}</td>
        </tr>
      `).join('')
      const incomeRows = data.incomes.slice(0, 20).map(income => `
        <tr>
          <td>${escapeHtml(income.date)}</td>
          <td>${escapeHtml(income.description)}</td>
          <td>₹${money(income.amount)}</td>
        </tr>
      `).join('')

      const reportHTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>SpendWise Financial Report</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; color: #1f2937; }
    h1 { color: #2563eb; border-bottom: 3px solid #2563eb; padding-bottom: 10px; }
    .summary { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin: 30px 0; }
    .summary-card { background: #f3f4f6; padding: 20px; border-radius: 8px; }
    .summary-card h3 { margin: 0 0 10px; color: #4b5563; }
    .amount { font-size: 24px; font-weight: bold; }
    .positive { color: #10b981; } .negative { color: #ef4444; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th { background: #2563eb; color: white; padding: 12px; text-align: left; }
    td { padding: 10px; border-bottom: 1px solid #e5e7eb; overflow-wrap: anywhere; }
    .footer { margin-top: 40px; text-align: center; color: #6b7280; font-size: 14px; }
    @media (max-width: 600px) { .summary { grid-template-columns: 1fr; } body { margin: 0 auto; } }
  </style>
</head>
<body>
  <h1>SpendWise Financial Report</h1>
  <p>Generated on: ${escapeHtml(new Date().toLocaleDateString())}</p>
  <div class="summary">
    <div class="summary-card"><h3>Total Income</h3><div class="amount positive">₹${money(data.totalIncome)}</div></div>
    <div class="summary-card"><h3>Total Expenses</h3><div class="amount negative">₹${money(data.totalExpense)}</div></div>
    <div class="summary-card"><h3>Total Investments</h3><div class="amount">₹${money(data.totalInvestment)}</div></div>
    <div class="summary-card"><h3>Net Balance</h3><div class="amount ${(Number(data.net) || 0) >= 0 ? 'positive' : 'negative'}">₹${money(data.net)}</div></div>
  </div>
  <h2>Recent Expenses</h2>
  <table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th></tr></thead>
    <tbody>${expenseRows || '<tr><td colspan="4">No expenses recorded.</td></tr>'}</tbody>
  </table>
  <h2>Recent Incomes</h2>
  <table><thead><tr><th>Date</th><th>Description</th><th>Amount</th></tr></thead>
    <tbody>${incomeRows || '<tr><td colspan="3">No incomes recorded.</td></tr>'}</tbody>
  </table>
  <div class="footer"><p>SpendWise - Personal Finance Management</p></div>
</body>
</html>`

      downloadFile(
        reportHTML,
        'text/html;charset=utf-8',
        `spendwise_report_${new Date().toISOString().slice(0, 10)}.html`
      )
    } catch (error) {
      console.error('Report generation failed:', error)
      alert('Report generation failed: ' + error.message)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="export-reports-card">
      <h3>📊 Export & Reports</h3>
      <div className="export-options">
        <button onClick={handleExportCSV} disabled={exporting} className="export-btn">
          {exporting ? 'Exporting...' : '📥 Export CSV'}
        </button>
        <button onClick={handleGenerateReport} disabled={exporting} className="export-btn">
          {exporting ? 'Generating...' : '📄 Generate Report'}
        </button>
      </div>
      <p className="export-note">
        Export your financial data for tax filing or generate a detailed HTML report.
      </p>
    </div>
  )
}

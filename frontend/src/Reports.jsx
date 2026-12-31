import React, { useEffect, useState } from 'react'
import apiUrl from './api'
import BudgetAlerts from './BudgetAlerts'
import EnhancedFinanceChart from './EnhancedFinanceChart'
import ExportReports from './ExportReports'

export default function Reports({ token }) {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) {
      setError('Please sign in to view your financial reports.')
      setLoading(false)
      return
    }

    const controller = new AbortController()

    async function loadSummary() {
      setLoading(true)
      setError('')
      try {
        const response = await fetch(apiUrl('/api/finance/summary'), {
          headers: { Authorization: 'Bearer ' + token },
          signal: controller.signal,
          cache: 'no-store',
        })

        if (!response.ok) {
          const message = await response.text()
          throw new Error(message || `Unable to load report data (${response.status}).`)
        }

        const data = await response.json()
        setSummary({
          ...data,
          incomes: Array.isArray(data.incomes) ? data.incomes : [],
          expenses: Array.isArray(data.expenses) ? data.expenses : [],
        })
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load financial report data.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadSummary()
    return () => controller.abort()
  }, [token])

  return (
    <div className="dashboard-root">
      <div className="dashboard-header">
        <h1>Reports</h1>
      </div>

      <section className="card wide" style={{ marginBottom: 20 }}>
        <ExportReports token={token} />
      </section>

      <section className="card wide" style={{ marginBottom: 20 }}>
        <h3>Income vs Expenses</h3>
        {loading ? (
          <p role="status">Loading your financial report...</p>
        ) : error ? (
          <p role="alert" className="text-danger">{error}</p>
        ) : (
          <EnhancedFinanceChart summary={summary} />
        )}
      </section>

      <section className="card wide">
        <h3>Budget Tracker</h3>
        <div className="placeholder">
          <div style={{ width: '100%', maxWidth: 960 }}>
            <BudgetAlerts token={token} />
          </div>
        </div>
      </section>
    </div>
  )
}

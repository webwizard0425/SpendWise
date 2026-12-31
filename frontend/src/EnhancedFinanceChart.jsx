import React from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

function getMonthKey(value) {
  if (typeof value === 'string') {
    const match = value.match(/^(\\d{4})-(\\d{2})/)
    if (match) return `${match[1]}-${match[2]}`
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

export default function EnhancedFinanceChart({ summary }) {
  const incomes = Array.isArray(summary?.incomes) ? summary.incomes : []
  const expenses = Array.isArray(summary?.expenses) ? summary.expenses : []

  const now = new Date()
  const last6Months = []
  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1)
    last6Months.push(
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    )
  }

  const incomeByMonth = Object.fromEntries(last6Months.map(month => [month, 0]))
  const expenseByMonth = Object.fromEntries(last6Months.map(month => [month, 0]))

  incomes.forEach(income => {
    const month = getMonthKey(income.date)
    if (month && Object.hasOwn(incomeByMonth, month)) {
      incomeByMonth[month] += Number(income.amount) || 0
    }
  })

  expenses.forEach(expense => {
    const month = getMonthKey(expense.date)
    if (month && Object.hasOwn(expenseByMonth, month)) {
      expenseByMonth[month] += Number(expense.amount) || 0
    }
  })

  const data = {
    labels: last6Months.map(month => {
      const [year, monthNumber] = month.split('-').map(Number)
      return new Date(year, monthNumber - 1, 1).toLocaleDateString(undefined, {
        month: 'short',
        year: 'numeric',
      })
    }),
    datasets: [
      {
        label: 'Income',
        data: last6Months.map(month => incomeByMonth[month]),
        backgroundColor: 'rgba(34, 197, 94, 0.7)',
        borderColor: 'rgba(34, 197, 94, 1)',
        borderWidth: 2,
      },
      {
        label: 'Expenses',
        data: last6Months.map(month => expenseByMonth[month]),
        backgroundColor: 'rgba(239, 68, 68, 0.7)',
        borderColor: 'rgba(239, 68, 68, 1)',
        borderWidth: 2,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' },
      title: {
        display: true,
        text: 'Income vs Expenses (Last 6 Months)',
        font: { size: 16, weight: 'bold' },
      },
      tooltip: {
        callbacks: {
          label(context) {
            const amount = Number(context.parsed.y) || 0
            return `${context.dataset.label}: ₹${amount.toFixed(2)}`
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback(value) {
            return '₹' + Number(value).toLocaleString('en-IN', {
              maximumFractionDigits: 0,
            })
          },
        },
      },
    },
  }

  return (
    <div className="enhanced-chart-card">
      <div style={{ height: '350px', minHeight: 280, position: 'relative' }}>
        <Bar data={data} options={options} />
      </div>
    </div>
  )
}

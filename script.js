/*
 * SpendWise - personal budget and expense tracker.
 * Data is saved in the browser with localStorage. No server, no account.
 *
 * The first part has small "pure" functions (no page access) so they are easy to test.
 * The second part connects them to the page.
 */

const STORAGE_KEY = 'spendwise-data-v1'

const CATEGORIES = {
  expense: ['Food', 'Transport', 'Rent', 'Utilities', 'Airtime & Data', 'Health', 'Education', 'Shopping', 'Entertainment', 'Savings', 'Other'],
  income: ['Salary', 'Business', 'Freelance', 'Gift', 'Other income'],
}

/* ---------------- pure helpers ---------------- */

function formatKsh(amount) {
  const value = Number(amount) || 0
  const hasCents = Math.round(Math.abs(value) * 100) % 100 !== 0
  const text = Math.abs(value).toLocaleString('en-KE', { minimumFractionDigits: hasCents ? 2 : 0, maximumFractionDigits: 2 })
  return `${value < 0 ? '-' : ''}KSh ${text}`
}

function toMonth(dateText) {
  return String(dateText || '').slice(0, 7) // "2026-11-26" -> "2026-11"
}

function todayText(now = new Date()) {
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${m}-${d}`
}

/** Returns a list of error messages. An empty list means the transaction is valid. */
function validateTransaction(tx) {
  const errors = []
  if (!tx.description || tx.description.trim().length < 2) errors.push('Enter a description (at least 2 characters).')
  const amount = Number(tx.amount)
  if (!Number.isFinite(amount) || amount <= 0) errors.push('Enter an amount greater than 0.')
  else if (amount > 100000000) errors.push('That amount is too large.')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tx.date || '')) errors.push('Choose a date.')
  if (!['income', 'expense'].includes(tx.type)) errors.push('Choose income or expense.')
  else if (!CATEGORIES[tx.type].includes(tx.category)) errors.push('Choose a category.')
  return errors
}

function transactionsForMonth(transactions, month) {
  return transactions
    .filter((t) => toMonth(t.date) === month)
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt)
}

function totals(transactions) {
  let income = 0
  let expense = 0
  for (const t of transactions) {
    if (t.type === 'income') income += t.amount
    else expense += t.amount
  }
  const round = (n) => Math.round(n * 100) / 100
  return { income: round(income), expense: round(expense), balance: round(income - expense) }
}

/** Expenses grouped by category, biggest first, with each category's share of the total. */
function categoryBreakdown(transactions) {
  const sums = {}
  let total = 0
  for (const t of transactions) {
    if (t.type !== 'expense') continue
    sums[t.category] = (sums[t.category] || 0) + t.amount
    total += t.amount
  }
  return Object.entries(sums)
    .map(([category, amount]) => ({ category, amount, percent: total ? Math.round((amount / total) * 100) : 0 }))
    .sort((a, b) => b.amount - a.amount)
}

/** Budget status: how much is used, and whether to warn (80%+) or alert (over budget). */
function budgetStatus(budget, spent) {
  if (!budget || budget <= 0) return { set: false }
  const percent = Math.round((spent / budget) * 100)
  return { set: true, percent, left: Math.round((budget - spent) * 100) / 100, level: percent > 100 ? 'over' : percent >= 80 ? 'warn' : 'ok' }
}

function toCsv(transactions) {
  const escape = (v) => `"${String(v).replace(/"/g, '""')}"`
  const rows = [['Date', 'Type', 'Category', 'Description', 'Amount (KSh)']]
  for (const t of transactions) rows.push([t.date, t.type, t.category, t.description, t.amount])
  return rows.map((r) => r.map(escape).join(',')).join('\n')
}

/* ---------------- storage ---------------- */

function loadData() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (data && Array.isArray(data.transactions) && data.budgets && typeof data.budgets === 'object') return data
  } catch (e) {
    // damaged or blocked storage: start fresh
  }
  return { transactions: [], budgets: {} }
}

function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch (e) {
    return false
  }
}

/* ---------------- page ---------------- */

function startApp() {
  const $ = (id) => document.getElementById(id)
  let data = loadData()
  let editingId = null

  const monthInput = $('month')
  const form = $('tx-form')
  const categorySelect = $('category')
  const filterSelect = $('filter')
  const errorBox = $('form-error')

  monthInput.value = toMonth(todayText())
  $('date').value = todayText()

  function selectedType() {
    return form.querySelector('input[name="type"]:checked').value
  }

  function fillCategories(type, selected) {
    categorySelect.innerHTML = ''
    for (const c of CATEGORIES[type]) {
      const option = document.createElement('option')
      option.value = c
      option.textContent = c
      if (c === selected) option.selected = true
      categorySelect.appendChild(option)
    }
  }

  function fillFilter() {
    const all = [...CATEGORIES.expense, ...CATEGORIES.income]
    for (const c of all) {
      const option = document.createElement('option')
      option.value = c
      option.textContent = c
      filterSelect.appendChild(option)
    }
  }

  function persist() {
    if (!saveData(data)) errorBox.textContent = 'Your browser blocked saving. Changes will be lost when you close this page.'
  }

  function render() {
    const month = monthInput.value
    const monthTx = transactionsForMonth(data.transactions, month)
    const sum = totals(monthTx)

    $('total-income').textContent = formatKsh(sum.income)
    $('total-expense').textContent = formatKsh(sum.expense)
    $('balance').textContent = formatKsh(sum.balance)
    $('balance').classList.toggle('negative', sum.balance < 0)

    // budget
    const budget = data.budgets[month] || 0
    const status = budgetStatus(budget, sum.expense)
    const bar = $('budget-bar')
    $('budget-amount').value = budget || ''
    bar.className = ''
    if (!status.set) {
      bar.style.width = '0%'
      $('budget-text').textContent = 'No budget set for this month.'
    } else {
      bar.style.width = `${Math.min(status.percent, 100)}%`
      if (status.level !== 'ok') bar.classList.add(status.level)
      $('budget-text').textContent = status.level === 'over'
        ? `Over budget by ${formatKsh(-status.left)} (${status.percent}% of ${formatKsh(budget)} used).`
        : `${status.percent}% of ${formatKsh(budget)} used - ${formatKsh(status.left)} left.${status.level === 'warn' ? ' Careful, you are close to your limit.' : ''}`
    }
    bar.parentElement.setAttribute('aria-valuenow', status.set ? Math.min(status.percent, 100) : 0)

    // breakdown
    const list = $('breakdown')
    list.innerHTML = ''
    const parts = categoryBreakdown(monthTx)
    $('breakdown-empty').classList.toggle('hidden', parts.length > 0)
    for (const p of parts) {
      const li = document.createElement('li')
      li.innerHTML = `<div class="row"><span></span><span>${formatKsh(p.amount)} (${p.percent}%)</span></div><div class="bar"><span style="width:${p.percent}%"></span></div>`
      li.querySelector('span').textContent = p.category
      list.appendChild(li)
    }

    // transactions
    const filter = filterSelect.value
    const shown = monthTx.filter((t) => filter === 'all' || t.category === filter)
    const txList = $('tx-list')
    txList.innerHTML = ''
    $('list-empty').classList.toggle('hidden', shown.length > 0)
    for (const t of shown) {
      const li = document.createElement('li')
      li.className = 'tx'
      li.innerHTML = `
        <div class="tx-main"><p class="tx-desc"></p><p class="tx-meta"></p></div>
        <span class="tx-amount ${t.type}">${t.type === 'income' ? '+' : '-'}${formatKsh(t.amount)}</span>
        <div class="tx-actions">
          <button type="button" class="icon-btn" data-action="edit">Edit</button>
          <button type="button" class="icon-btn" data-action="delete">Delete</button>
        </div>`
      li.querySelector('.tx-desc').textContent = t.description // textContent keeps user text safe
      li.querySelector('.tx-meta').textContent = `${t.date} - ${t.category}`
      li.querySelector('[data-action="edit"]').setAttribute('aria-label', `Edit ${t.description}`)
      li.querySelector('[data-action="delete"]').setAttribute('aria-label', `Delete ${t.description}`)
      li.querySelector('[data-action="edit"]').addEventListener('click', () => startEdit(t.id))
      li.querySelector('[data-action="delete"]').addEventListener('click', () => removeTx(t.id))
      txList.appendChild(li)
    }
  }

  function resetForm() {
    editingId = null
    form.reset()
    $('date').value = todayText()
    fillCategories('expense')
    $('submit-btn').textContent = 'Add transaction'
    $('cancel-edit').classList.add('hidden')
    errorBox.textContent = ''
  }

  function startEdit(id) {
    const t = data.transactions.find((x) => x.id === id)
    if (!t) return
    editingId = id
    form.querySelector(`input[name="type"][value="${t.type}"]`).checked = true
    fillCategories(t.type, t.category)
    $('description').value = t.description
    $('amount').value = t.amount
    $('date').value = t.date
    $('submit-btn').textContent = 'Save changes'
    $('cancel-edit').classList.remove('hidden')
    $('description').focus()
  }

  function removeTx(id) {
    const t = data.transactions.find((x) => x.id === id)
    if (!t || !window.confirm(`Delete "${t.description}"?`)) return
    data.transactions = data.transactions.filter((x) => x.id !== id)
    if (editingId === id) resetForm()
    persist()
    render()
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault()
    const tx = {
      type: selectedType(),
      description: $('description').value.trim(),
      amount: Number($('amount').value),
      date: $('date').value,
      category: categorySelect.value,
    }
    const errors = validateTransaction(tx)
    if (errors.length) {
      errorBox.textContent = errors.join(' ')
      return
    }
    tx.amount = Math.round(tx.amount * 100) / 100
    if (editingId) {
      data.transactions = data.transactions.map((x) => (x.id === editingId ? { ...x, ...tx } : x))
    } else {
      data.transactions.push({ ...tx, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, createdAt: Date.now() })
    }
    monthInput.value = toMonth(tx.date) // show the month of the saved transaction
    persist()
    resetForm()
    render()
  })

  form.querySelectorAll('input[name="type"]').forEach((radio) => radio.addEventListener('change', () => fillCategories(selectedType())))
  $('cancel-edit').addEventListener('click', resetForm)
  monthInput.addEventListener('change', render)
  filterSelect.addEventListener('change', render)

  $('budget-form').addEventListener('submit', (event) => {
    event.preventDefault()
    const value = Number($('budget-amount').value)
    if (!monthInput.value) return
    if (!Number.isFinite(value) || value < 0) return
    if (value === 0) delete data.budgets[monthInput.value]
    else data.budgets[monthInput.value] = Math.round(value)
    persist()
    render()
  })

  $('export-btn').addEventListener('click', () => {
    const rows = transactionsForMonth(data.transactions, monthInput.value)
    const blob = new Blob([toCsv(rows)], { type: 'text/csv' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `spendwise-${monthInput.value}.csv`
    link.click()
    URL.revokeObjectURL(link.href)
  })

  $('clear-btn').addEventListener('click', () => {
    if (!window.confirm('Delete ALL transactions and budgets from this browser? This cannot be undone.')) return
    data = { transactions: [], budgets: {} }
    persist()
    resetForm()
    render()
  })

  fillCategories('expense')
  fillFilter()
  render()
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', startApp)
}

// Lets the test file use the helpers in Node.js. Ignored by the browser.
if (typeof module !== 'undefined') {
  module.exports = { CATEGORIES, formatKsh, toMonth, todayText, validateTransaction, transactionsForMonth, totals, categoryBreakdown, budgetStatus, toCsv }
}

import React from 'react'

const inputClass = 'w-full rounded-lg border border-devtrack-border bg-devtrack-bg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-devtrack-teal'

export default function JobFilters({ filters, setFilters, onReset }) {
  function updateFilter(name, value) {
    setFilters(previous => ({ ...previous, [name]: value }))
  }

  const options = [
  { name: 'employment', label: 'Employment type', values: ['full-time', 'part-time', 'internship'] },
  { name: 'experience', label: 'Experience level', values: ['intern', 'junior', 'mid-level', 'senior'] },
  { name: 'workplace', label: 'Workplace type', values: ['Remote', 'Hybrid', 'On-site'] },
  { name: 'location', label: 'Location', values: ['Cairo, Egypt', 'Egypt', 'Remote'] }
]

  return (
    <section className="rounded-xl border border-devtrack-border bg-devtrack-card p-5 shadow-sm">
      <form onSubmit={event => event.preventDefault()} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label htmlFor="search" className="mb-2 block text-sm font-semibold">Search jobs</label>
          <input id="search" type="search" placeholder="Job title or company" value={filters.search}
            onChange={event => updateFilter('search', event.target.value)} className={inputClass} />
        </div>
        {options.map(option => <div key={option.name}>
          <label htmlFor={option.name} className="mb-2 block text-sm font-semibold">{option.label}</label>
          <select id={option.name} value={filters[option.name]} className={inputClass}
            onChange={event => updateFilter(option.name, event.target.value)}>
            <option value="">Any</option>
            {option.values.map(value => <option key={value} value={value}>{value}</option>)}
          </select>
        </div>)}
        <div>
          <label htmlFor="salary" className="mb-2 block text-sm font-semibold">Minimum salary (USD)</label>
          <select id="salary" value={filters.salary} className={inputClass}
            onChange={event => updateFilter('salary', event.target.value)}>
            <option value="">Any salary</option>
            <option value="10">$10k+</option>
            <option value="30">$30k+</option>
            <option value="50">$50k+</option>
            <option value="60">$60k+</option>
          </select>
        </div>
        <div className="flex items-end">
          <button type="button" onClick={onReset} className="w-full rounded-lg border border-devtrack-teal px-5 py-3 font-semibold text-teal-800 dark:text-devtrack-mint">Reset filters</button>
        </div>
      </form>
    </section>
  )
}

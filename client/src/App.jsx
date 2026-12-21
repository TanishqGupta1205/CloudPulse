
import { useEffect, useState } from 'react'
import { incidentsApi, servicesApi } from './lib/api'
import './App.css'

function getGreeting() {
  const hour = new Date().getHours()

  if (hour >= 5 && hour < 12) return 'Good morning'
  if (hour >= 12 && hour < 17) return 'Good afternoon'
  if (hour >= 17 && hour < 21) return 'Good evening'

  return 'Welcome back'
}

function App() {
  const [section, setSection] = useState('overview')
  const [overview, setOverview] = useState({ incidents: [], services: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function refreshOverview() {
    setError('')
    try {
      const [incidents, services] = await Promise.all([incidentsApi.list(), servicesApi.list()])
      setOverview({ incidents, services })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    Promise.all([incidentsApi.list(), servicesApi.list()])
      .then(([incidents, services]) => {
        if (active) setOverview({ incidents, services })
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const openIncidents = overview.incidents.filter((incident) => incident.status !== 'Resolved').length
  const activeIncidents = overview.incidents.filter((incident) => incident.status !== 'Resolved')
  const criticalIncidents = activeIncidents.filter((incident) => incident.severity === 'Critical').length
  const operationalServices = overview.services.filter((service) => service.status === 'Operational').length
  const incidentTrend = buildIncidentTrend(overview.incidents)
  const severityDistribution = buildSeverityDistribution(activeIncidents)
  const resolvedToday = overview.incidents.filter((incident) => incident.status === 'Resolved' && isToday(incident.updatedAt)).length

  const navigation = [
    { id: 'overview', label: 'Overview', icon: '◫' },
    { id: 'incidents', label: 'Incidents', icon: '◉' },
    { id: 'services', label: 'Services', icon: '▦' },
  ]

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#overview" onClick={() => setSection('overview')}>
          <span className="brand-mark">C</span><span>cloud<span className="brand-light">pulse</span></span>
        </a>
        <p className="nav-caption">WORKSPACE</p>
        <nav aria-label="Main navigation">
          {navigation.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${section === item.id ? 'active' : ''}`}
              type="button"
              onClick={() => setSection(item.id)}
              aria-current={section === item.id ? 'page' : undefined}
            >
              <span className="nav-icon" aria-hidden="true">{item.icon}</span>{item.label}
              {item.id === 'incidents' && openIncidents > 0 && <span className="nav-count">{openIncidents}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer"><span className="status-dot" />All systems monitored</div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> {navigation.find((item) => item.id === section)?.label}</div>
          <div className="profile"><span className="profile-avatar">CP</span><span>CloudPulse Team</span></div>
        </header>
        <div className="page-content">
          {section === 'overview' ? (
            <>
              <div className="page-heading">
                <div>
                  <p className="eyebrow">MONITORING CENTER</p>
                  <h1>{getGreeting()}</h1>
                  <p className="page-subtitle">Here’s what’s happening across your services today.</p>
                </div>
                <span className="live-badge"><span className="status-dot" />Live overview</span>
              </div>
              {loading ? <div className="loading-state" role="status"><span className="spinner" />Loading your workspace…</div> : error ? <div className="dashboard-error" role="alert"><span className="error-mark" aria-hidden="true">!</span><strong>We couldn’t load your workspace</strong><p>{error}</p><button className="secondary-button" type="button" onClick={() => window.location.reload()}>Try again</button></div> : (
                <>
                  <section className="metric-grid" aria-label="Workspace summary">
                    <Metric label="Open incidents" value={openIncidents} note={`${criticalIncidents} critical`} icon="◉" tone="rose" />
                    <Metric label="Services monitored" value={overview.services.length} note={`${operationalServices} operational`} icon="▦" tone="blue" />
                    <Metric label="Critical incidents" value={criticalIncidents} note={criticalIncidents ? 'Needs attention' : 'Everything looks calm'} icon="△" tone="amber" />
                    <Metric label="Resolved today" value={resolvedToday} note="Based on latest update" icon="✓" tone="green" />
                  </section>
                  <section className="visualization-grid" aria-label="Incident and service visualizations">
                    <IncidentTrendChart days={incidentTrend.days} total={incidentTrend.total} />
                    <SeverityChart distribution={severityDistribution} total={activeIncidents.length} />
                  </section>
                  <section className="dashboard-grid">
                    <div className="panel incident-panel">
                      <div className="panel-heading"><div><h2>Recent incidents</h2><p>Latest activity across your workspace</p></div><button className="text-button" onClick={() => setSection('incidents')} type="button">View all <span aria-hidden="true">→</span></button></div>
                      {overview.incidents.length ? <div className="recent-list">{overview.incidents.slice(0, 5).map((incident) => <div className="recent-row" key={incident._id}><span className={`severity-dot ${String(incident.severity || '').toLowerCase()}`} /><div className="recent-info"><strong>{incident.title}</strong><span>{incident.service?.name || 'Unassigned service'}</span></div><span className={`pill ${String(incident.status || '').toLowerCase().replaceAll(' ', '-')}`}>{incident.status}</span></div>)}</div> : <EmptyState title="No incidents yet" body="When incidents are reported, they’ll appear here." />}
                    </div>
                    <div className="panel services-panel">
                      <div className="panel-heading"><div><h2>Service health</h2><p>Your monitored services</p></div><button className="text-button" onClick={() => setSection('services')} type="button">View all <span aria-hidden="true">→</span></button></div>
                      <ServiceHealthSummary services={overview.services} />
                    </div>
                  </section>
                </>
              )}
            </>
          ) : section === 'incidents' ? <IncidentManagement onDataChange={refreshOverview} /> : <ServiceManagement onDataChange={refreshOverview} />}
        </div>
      </main>
    </div>
  )
}

function Metric({ label, value, note, icon, tone }) {
  return <article className="metric-card"><span className={`metric-icon ${tone}`} aria-hidden="true">{icon}</span><p>{label}</p><div className="metric-value">{value}</div><span className="metric-note">{note}</span></article>
}

function EmptyState({ title, body }) {
  return <div className="empty-state"><span className="empty-icon" aria-hidden="true">◌</span><strong>{title}</strong><p>{body}</p></div>
}

function localDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function isToday(value, now = new Date()) {
  if (!value) return false
  const date = new Date(value)
  return !Number.isNaN(date.getTime()) && localDateKey(date) === localDateKey(now)
}

function buildIncidentTrend(incidents, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today)
    date.setDate(today.getDate() - (6 - index))
    return { key: localDateKey(date), label: date.toLocaleDateString(undefined, { weekday: 'short' }), count: 0 }
  })
  const counts = new Map(days.map((day) => [day.key, day]))
  incidents.forEach((incident) => {
    if (!incident.createdAt) return
    const createdAt = new Date(incident.createdAt)
    if (Number.isNaN(createdAt.getTime())) return
    const day = counts.get(localDateKey(createdAt))
    if (day) day.count += 1
  })
  return { days, total: days.reduce((sum, day) => sum + day.count, 0) }
}

function buildSeverityDistribution(incidents) {
  const order = ['Critical', 'High', 'Medium', 'Low']
  const counts = new Map(order.map((severity) => [severity, 0]))
  incidents.forEach((incident) => {
    const severity = order.includes(incident.severity) ? incident.severity : 'Other'
    counts.set(severity, (counts.get(severity) || 0) + 1)
  })
  return [...order, 'Other'].map((severity) => ({ severity, count: counts.get(severity) || 0 }))
}

function IncidentTrendChart({ days, total }) {
  const plot = { left: 43, right: 526, top: 25, bottom: 154 }
  const max = Math.max(1, ...days.map((day) => day.count))
  const points = days.map((day, index) => ({
    ...day,
    x: plot.left + (index * (plot.right - plot.left)) / (days.length - 1),
    y: plot.bottom - (day.count / max) * (plot.bottom - plot.top),
  }))
  const line = points.map((point) => `${point.x},${point.y}`).join(' ')
  const area = `${plot.left},${plot.bottom} ${line} ${plot.right},${plot.bottom}`
  const ticks = [0, Math.ceil(max / 2), max].filter((tick, index, values) => values.indexOf(tick) === index)

  return <section className="panel chart-panel" aria-labelledby="incident-trend-title">
    <div className="panel-heading"><div><h2 id="incident-trend-title">Incident trend</h2><p>Incidents reported over the last 7 days</p></div><span className="chart-total"><strong>{total}</strong><span>this week</span></span></div>
    {total === 0 ? <EmptyState title="No incidents this week" body="No incident creation dates fall within the last seven days." /> : <div className="chart-wrap"><svg className="trend-chart" viewBox="0 0 560 195" role="img" aria-labelledby="trend-chart-title trend-chart-desc"><title id="trend-chart-title">Incidents reported in the last seven days</title><desc id="trend-chart-desc">Daily incident counts: {points.map((point) => `${point.label} ${point.count}`).join(', ')}.</desc>{ticks.map((tick) => { const y = plot.bottom - (tick / max) * (plot.bottom - plot.top); return <g key={tick}><line x1={plot.left} x2={plot.right} y1={y} y2={y} className="chart-gridline" /><text x="31" y={y + 3} textAnchor="end" className="chart-axis-label">{tick}</text></g> })}<polygon points={area} className="trend-area" /><polyline points={line} className="trend-line" />{points.map((point) => <g key={point.key}><circle cx={point.x} cy={point.y} r="3.5" className="trend-point" /><text x={point.x} y="178" textAnchor="middle" className="chart-axis-label">{point.label}</text></g>)}</svg></div>}
  </section>
}

function SeverityChart({ distribution, total }) {
  return <section className="panel chart-panel" aria-labelledby="severity-chart-title">
    <div className="panel-heading"><div><h2 id="severity-chart-title">Severity distribution</h2><p>Current incidents by severity</p></div><span className="chart-total"><strong>{total}</strong><span>incidents</span></span></div>
    {total === 0 ? <EmptyState title="No severity data yet" body="Severity breakdown appears when incidents are reported." /> : <div className="severity-chart-list">{distribution.filter((item) => item.count > 0).map((item) => <div className="severity-chart-row" key={item.severity}><div className="severity-chart-meta"><span className={`severity-key ${item.severity.toLowerCase()}`}><span className={`severity-dot ${item.severity.toLowerCase()}`} />{item.severity}</span><span className="severity-count">{item.count} <span>({Math.round((item.count / total) * 100)}%)</span></span></div><div className="severity-track" role="img" aria-label={`${item.severity}: ${item.count} of ${total} incidents`}><span className={`severity-fill ${item.severity.toLowerCase()}`} style={{ width: `${(item.count / total) * 100}%` }} /></div></div>)}</div>}
  </section>
}

function ServiceHealthSummary({ services }) {
  if (!services.length) return <EmptyState title="No services added" body="Add a service to start monitoring its health." />
  const knownStatuses = ['Operational', 'Degraded', 'Outage']
  const counts = knownStatuses.map((status) => ({
    status,
    count: services.filter((service) => service.status === status).length,
  }))
  const otherCount = services.length - counts.reduce((sum, item) => sum + item.count, 0)
  if (otherCount > 0) counts.push({ status: 'Other', count: otherCount })

  return <div className="service-health-summary">
    <div className="health-overview"><div className="health-total"><strong>{services.length}</strong><span>services monitored</span></div><div className="health-stack" role="img" aria-label={counts.filter((item) => item.count > 0).map((item) => `${item.count} ${item.status}`).join(', ')}>{counts.filter((item) => item.count > 0).map((item) => <span key={item.status} className={`health-segment ${item.status.toLowerCase()}`} style={{ width: `${(item.count / services.length) * 100}%` }} />)}</div></div>
    <div className="health-legend">{counts.map((item) => <div className="health-legend-row" key={item.status}><span className={`health-key ${item.status.toLowerCase()}`}><span className="health-swatch" />{item.status}</span><strong>{item.count}</strong><span className="health-percentage">{Math.round((item.count / services.length) * 100)}%</span></div>)}</div>
    <div className="service-list">{services.slice(0, 5).map((service) => <div className="service-row" key={service._id}><span className="service-symbol">{(service.name || 'S').slice(0, 1).toUpperCase()}</span><div className="recent-info"><strong>{service.name}</strong><span>{service.description || 'Service monitoring enabled'}</span></div><span className={`health-label ${String(service.status || '').toLowerCase()}`}><span className="status-dot" />{service.status || 'Unknown'}</span></div>)}</div>
  </div>
}

function IncidentManagement({ onDataChange }) {
  const [incidents, setIncidents] = useState([])
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ title: '', description: '', severity: 'Medium', status: 'Investigating', service: '' })

  async function refresh() {
    setLoading(true)
    setError('')
    try {
      const [nextIncidents, nextServices] = await Promise.all([incidentsApi.list(), servicesApi.list()])
      setIncidents(nextIncidents)
      setServices(nextServices)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    Promise.all([incidentsApi.list(), servicesApi.list()])
      .then(([nextIncidents, nextServices]) => {
        if (active) {
          setIncidents(nextIncidents)
          setServices(nextServices)
        }
      })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  function startCreate() {
    setEditing('new')
    setForm({ title: '', description: '', severity: 'Medium', status: 'Investigating', service: services[0]?._id || '' })
  }

  function startEdit(incident) {
    setEditing(incident._id)
    setForm({ title: incident.title || '', description: incident.description || '', severity: incident.severity || 'Medium', status: incident.status || 'Investigating', service: incident.service?._id || incident.service || '' })
  }

  async function submit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      if (editing === 'new') await incidentsApi.create(form)
      else await incidentsApi.update(editing, form)
      setEditing(null)
      await refresh()
      await onDataChange()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  async function remove(incident) {
    if (!window.confirm(`Delete “${incident.title}”? This cannot be undone.`)) return
    setError('')
    try {
      await incidentsApi.remove(incident._id)
      await refresh()
      await onDataChange()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return <>
    <div className="page-heading"><div><p className="eyebrow">WORKSPACE</p><h1>Incidents</h1><p className="page-subtitle">Track and resolve issues affecting your services.</p></div><button className="primary-button" type="button" onClick={startCreate}>＋ New incident</button></div>
    {error && <div className="alert error-alert" role="alert"><span>{error}</span><button type="button" onClick={refresh}>Retry</button></div>}
    {editing && <form className="panel form-panel" onSubmit={submit}><div className="panel-heading"><div><h2>{editing === 'new' ? 'Report an incident' : 'Edit incident'}</h2><p>Update incident details and ownership.</p></div><button className="icon-button" type="button" aria-label="Close form" onClick={() => setEditing(null)}>×</button></div><div className="form-grid"><label>Title<input required maxLength="120" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Describe the issue" /></label><label>Service<select required value={form.service} onChange={(event) => setForm({ ...form, service: event.target.value })}><option value="">Select a service</option>{services.map((service) => <option key={service._id} value={service._id}>{service.name}</option>)}</select></label><label>Severity<select value={form.severity} onChange={(event) => setForm({ ...form, severity: event.target.value })}>{['Low', 'Medium', 'High', 'Critical'].map((value) => <option key={value}>{value}</option>)}</select></label><label>Status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>{['Investigating', 'Identified', 'Resolved'].map((value) => <option key={value}>{value}</option>)}</select></label><label className="wide-field">Description<textarea required rows="3" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="What happened?" /></label></div><div className="form-actions"><button className="secondary-button" type="button" onClick={() => setEditing(null)}>Cancel</button><button className="primary-button" disabled={saving || !services.length} type="submit">{saving ? 'Saving…' : editing === 'new' ? 'Create incident' : 'Save changes'}</button></div>{!services.length && <p className="form-hint">Add a service before reporting an incident.</p>}</form>}
    <section className="panel management-panel"><div className="panel-heading"><div><h2>All incidents <span className="subtle-count">{incidents.length}</span></h2><p>Most recently updated incidents appear first.</p></div><button className="secondary-button compact-button" type="button" onClick={refresh}>Refresh</button></div>{loading ? <div className="loading-state" role="status"><span className="spinner" />Loading incidents…</div> : incidents.length ? <div className="table-scroll"><table><thead><tr><th>INCIDENT</th><th>SERVICE</th><th>SEVERITY</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{incidents.map((incident) => <tr key={incident._id}><td><strong>{incident.title}</strong><span className="table-description">{incident.description}</span></td><td>{incident.service?.name || 'Service unavailable'}</td><td><span className={`severity-text ${String(incident.severity || '').toLowerCase()}`}><span className={`severity-dot ${String(incident.severity || '').toLowerCase()}`} />{incident.severity}</span></td><td><span className={`pill ${String(incident.status || '').toLowerCase().replaceAll(' ', '-')}`}>{incident.status}</span></td><td><div className="row-actions"><button className="action-button" type="button" onClick={() => startEdit(incident)}>Edit</button><button className="action-button danger-action" type="button" onClick={() => remove(incident)}>Delete</button></div></td></tr>)}</tbody></table></div> : <EmptyState title="No incidents found" body="Create an incident to start tracking an issue." />}</section>
  </>
}

function ServiceManagement({ onDataChange }) {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', status: 'Operational' })

  async function refresh() {
    setLoading(true)
    setError('')
    try {
      setServices(await servicesApi.list())
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    servicesApi.list()
      .then((nextServices) => { if (active) setServices(nextServices) })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  function startCreate() {
    setEditing('new')
    setForm({ name: '', description: '', status: 'Operational' })
  }

  function startEdit(service) {
    setEditing(service._id)
    setForm({ name: service.name || '', description: service.description || '', status: service.status || 'Operational' })
  }

  async function submit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      if (editing === 'new') await servicesApi.create(form)
      else await servicesApi.update(editing, form)
      setEditing(null)
      await refresh()
      await onDataChange()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  async function remove(service) {
    const confirmed = window.confirm(`Delete “${service.name}”? Incidents linked to this service may lose their service reference. This cannot be undone.`)
    if (!confirmed) return
    setError('')
    try {
      await servicesApi.remove(service._id)
      await refresh()
      await onDataChange()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return <>
    <div className="page-heading"><div><p className="eyebrow">WORKSPACE</p><h1>Services</h1><p className="page-subtitle">Manage the systems and components you monitor.</p></div><button className="primary-button" type="button" onClick={startCreate}>＋ Add service</button></div>
    {error && <div className="alert error-alert" role="alert"><span>{error}</span><button type="button" onClick={refresh}>Retry</button></div>}
    {editing && <form className="panel form-panel" onSubmit={submit}><div className="panel-heading"><div><h2>{editing === 'new' ? 'Add a service' : 'Edit service'}</h2><p>Set a name and current health status.</p></div><button className="icon-button" type="button" aria-label="Close form" onClick={() => setEditing(null)}>×</button></div><div className="form-grid"><label>Service name<input required maxLength="100" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Customer API" /></label><label>Status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>{['Operational', 'Degraded', 'Outage'].map((value) => <option key={value}>{value}</option>)}</select></label><label className="wide-field">Description<textarea rows="3" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="What does this service do?" /></label></div><div className="form-actions"><button className="secondary-button" type="button" onClick={() => setEditing(null)}>Cancel</button><button className="primary-button" disabled={saving} type="submit">{saving ? 'Saving…' : editing === 'new' ? 'Create service' : 'Save changes'}</button></div></form>}
    <section className="panel management-panel"><div className="panel-heading"><div><h2>All services <span className="subtle-count">{services.length}</span></h2><p>Health and ownership for monitored components.</p></div><button className="secondary-button compact-button" type="button" onClick={refresh}>Refresh</button></div>{loading ? <div className="loading-state" role="status"><span className="spinner" />Loading services…</div> : services.length ? <div className="table-scroll"><table><thead><tr><th>SERVICE</th><th>STATUS</th><th>DESCRIPTION</th><th>ACTIONS</th></tr></thead><tbody>{services.map((service) => <tr key={service._id}><td><div className="table-service"><span className="service-symbol">{(service.name || 'S').slice(0, 1).toUpperCase()}</span><strong>{service.name}</strong></div></td><td><span className={`health-label ${String(service.status || '').toLowerCase()}`}><span className="status-dot" />{service.status}</span></td><td><span className="table-description">{service.description || '—'}</span></td><td><div className="row-actions"><button className="action-button" type="button" onClick={() => startEdit(service)}>Edit</button><button className="action-button danger-action" type="button" onClick={() => remove(service)}>Delete</button></div></td></tr>)}</tbody></table></div> : <EmptyState title="No services yet" body="Add a service to start tracking its health." />}</section>
  </>
}

export default App

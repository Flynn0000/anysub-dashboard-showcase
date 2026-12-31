import { useMemo, useState } from 'react'
import Icon from '../components/Icon.jsx'
import Select from '../components/Select.jsx'
import InsightsMenu from '../components/InsightsMenu.jsx'
import MetricCards from '../components/dashboard/MetricCards.jsx'
import ProjectsTable from '../components/dashboard/ProjectsTable.jsx'
import AttentionList from '../components/dashboard/AttentionList.jsx'
import ActivityChart from '../components/dashboard/ActivityChart.jsx'
import HeatMap from '../components/dashboard/HeatMap.jsx'
import { ConversationDrawer, ProjectModal } from '../components/dashboard/InsightDrawers.jsx'
import ScanStatus from '../components/dashboard/ScanStatus.jsx'
import { PERIODS } from '../data/workspaces.js'

const TABS = [['projects', 'Projects'], ['attention', 'Attention'], ['activity', 'Activity'], ['heat', 'Best times']]

export default function Dashboard({ workspace, navigate }) {
  const [period, setPeriod] = useState(7)
  const [section, setSection] = useState('projects')
  const [alert, setAlert] = useState(null)
  const [openProject, setOpenProject] = useState(null)
  const [paused, setPaused] = useState(() => new Set())
  const [chartProject, setChartProject] = useState(workspace.projects[0].n)
  const [heatProject, setHeatProject] = useState(workspace.projects[0].n)
  const days = PERIODS.find((p) => p.key === period).days
  const periodLabel = PERIODS.find((p) => p.key === period).label
  const projectOptions = useMemo(() => workspace.projects.map((p) => ({ value: p.n, label: p.n })), [workspace])

  const focusProject = (name, target) => {
    if (target === 'heat') { setHeatProject(name); setSection('heat') }
    if (target === 'activity') { setChartProject(name); setSection('activity') }
    document.querySelector(`[data-card="${target}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <div className="page rise">
      <div className="dl-head">
        <h1 className="dl-title">Welcome back, Muhammad</h1>
        <div className="dl-actions">
          <ScanStatus />
          <InsightsMenu navigate={navigate} />
          <Select
            variant="page"
            value={period}
            label="Time period"
            options={PERIODS.map((p) => ({ value: p.key, label: p.label }))}
            onChange={setPeriod}
            align="right"
          />
          <button type="button" className="btn btn--primary btn--lg" onClick={() => navigate('projects')}>
            <Icon name="plus" size={16} stroke={2} /> New project
          </button>
        </div>
      </div>

      <MetricCards workspace={workspace} days={days} />

      <div className="dl-view-tabs" role="tablist" aria-label="Dashboard sections">
        {TABS.map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-pressed={section === k} onClick={() => setSection(k)}>{label}</button>
        ))}
      </div>

      <div className="dl-grid" data-section={section}>
        <section className="dl-card" data-card="projects">
          <ProjectsTable
            projects={workspace.projects}
            paused={paused}
            setPaused={setPaused}
            navigate={navigate}
            focusProject={focusProject}
            onOpenProject={setOpenProject}
          />
        </section>
        <section className="dl-card" data-card="attention">
          <AttentionList queue={workspace.queue} onOpen={setAlert} />
        </section>
        <section className="dl-card" data-card="activity">
          <ActivityChart
            projects={workspace.projects}
            projectOptions={projectOptions}
            project={chartProject}
            setProject={setChartProject}
            days={days}
            periodLabel={periodLabel}
          />
        </section>
        <section className="dl-card" data-card="heat">
          <HeatMap projects={workspace.projects} projectOptions={projectOptions} project={heatProject} setProject={setHeatProject} />
        </section>
      </div>
      {alert && <ConversationDrawer item={alert} onClose={() => setAlert(null)} navigate={navigate} />}
      {openProject && <ProjectModal project={openProject} paused={paused.has(openProject.n)} onClose={() => setOpenProject(null)} onActivity={() => focusProject(openProject.n, "activity")} />}
    </div>
  )
}

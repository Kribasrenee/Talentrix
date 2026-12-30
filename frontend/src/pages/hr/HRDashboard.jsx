
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BriefcaseBusiness,
  CheckCircle2,
  Archive,
  FileText,
  ArrowUpRight,
  Sparkles,
  Clock3
} from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import {
  PageHeader,
  InteractiveSection
} from '../../components/SharedEffects.jsx';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

function getAuthHeaders() {
  const token = localStorage.getItem('access_token');

  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
}

function getJobStatus(job) {
  if (job.publication_status === 'draft') {
    return 'Draft';
  }

  if (job.application_status === 'closed') {
    return 'Closed';
  }

  return 'Active';
}

function CountUp({ value }) {
  const [number, setNumber] = useState(0);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (reduceMotion) {
      setNumber(value);
      return;
    }

    let frame;
    let start;

    const tick = (now) => {
      if (start === undefined) start = now;

      const progress = Math.min((now - start) / 900, 1);
      setNumber(Math.round(value * (1 - (1 - progress) ** 3)));

      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [value]);

  return number;
}

function DashboardCard({
  title,
  icon: Icon,
  accent,
  background,
  footer,
  onClick,
  children
}) {
  return (
    <article
      className={`dashboard-card dashboard-card--${accent} ${
        background ? `dashboard-card--${background}` : ''
      }`}
      tabIndex={onClick ? 0 : undefined}
      role={onClick ? 'link' : undefined}
      onClick={onClick}
      onKeyDown={event => {
        if (
          onClick &&
          (event.key === 'Enter' || event.key === ' ')
        ) {
          event.preventDefault();
          onClick();
        }
      }}
    >
      <header className="dashboard-card-header">
        <div className="dashboard-card-heading">
          <span className="dashboard-card-icon">
            <Icon size={18} />
          </span>
          <h2>{title}</h2>
        </div>

        {onClick && (
          <ArrowUpRight
            size={17}
            className="dashboard-card-arrow"
          />
        )}
      </header>

      <div className="dashboard-card-body">
        {children}
      </div>

      <footer className="dashboard-card-footer">
        {footer}
      </footer>
    </article>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="dashboard-chart-tooltip">
      {label && <strong>{label}</strong>}

      {payload.map((item, index) => (
        <span key={index}>
          {item.name}: {item.value}
        </span>
      ))}
    </div>
  );
}

export default function HRDashboard() {
  const navigate = useNavigate();

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }).toUpperCase();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchJobs() {
      try {
        const response = await fetch(
          `${API_BASE_URL}/hr/jobs`,
          {
            method: 'GET',
            headers: getAuthHeaders()
          }
        );

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));

          throw new Error(
            errorData.detail || 'Unable to load job openings.'
          );
        }

        const data = await response.json();

        if (active) {
          setJobs(Array.isArray(data) ? data : []);
          setLoadError('');
        }
      } catch (error) {
        if (active) {
          setLoadError(
            error.message || 'Dashboard data could not be loaded.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchJobs();

    return () => {
      active = false;
    };
  }, []);

  const processedJobs = useMemo(
    () =>
      jobs.map(job => ({
        ...job,
        dashboardStatus: getJobStatus(job)
      })),
    [jobs]
  );

  const activeJobs = processedJobs.filter(
    job => job.dashboardStatus === 'Active'
  );

  const closedJobs = processedJobs.filter(
    job => job.dashboardStatus === 'Closed'
  );

  const draftJobs = processedJobs.filter(
    job => job.dashboardStatus === 'Draft'
  );

  const totalJobs = processedJobs.length;

  const statusData = [
    { name: 'Active', value: activeJobs.length },
    { name: 'Closed', value: closedJobs.length },
    { name: 'Draft', value: draftJobs.length }
  ];

  const departmentData = useMemo(() => {
    const departments = new Map();

    processedJobs.forEach(job => {
      const department = job.department || 'Unspecified';

      departments.set(
        department,
        (departments.get(department) || 0) + 1
      );
    });

    return Array.from(departments.entries()).map(
      ([name, openings]) => ({
        name,
        openings
      })
    );
  }, [processedJobs]);

  const recentJobs = processedJobs.slice(0, 5);

  const openJob = (filter = {}) => {
    const params = new URLSearchParams(filter);

    navigate(
      `/hr/dashboard/jobs${
        params.toString() ? `?${params}` : ''
      }`
    );
  };

  if (loading) {
    return (
      <div className="hr-dashboard" aria-busy="true">
        <PageHeader
          eyebrow={today}
          title="👋 Welcome back, HR"
          description="Loading your recruitment dashboard..."
          className="hr-welcome hr-reveal"
          plainTitle
        />

        <InteractiveSection
          as="section"
          className="dashboard-kpi-grid"
        >
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              className="dashboard-card dashboard-card-skeleton"
              key={index}
            />
          ))}
        </InteractiveSection>
      </div>
    );
  }

  return (
    <div className="hr-dashboard">
      <PageHeader
        eyebrow={today}
        title="👋 Welcome back, HR"
        description="Here's what's happening across your recruitment activities today."
        action={
          <button
            className="hr-primary-button"
            onClick={() => openJob({ create: 'true' })}
          >
            <BriefcaseBusiness size={17} />
            Create Job Opening
          </button>
        }
        className="hr-welcome hr-reveal"
        plainTitle
      />

      {loadError && (
        <p className="dashboard-data-error" role="alert">
          {loadError}
        </p>
      )}

      {!loadError && (
        <>
          <InteractiveSection
            as="section"
            className="dashboard-kpi-grid"
          >
            <DashboardCard
              title="Total Openings"
              icon={BriefcaseBusiness}
              accent="gold"
              background="gradient"
              footer={`${totalJobs} total job records`}
              onClick={() => openJob()}
            >
              <div className="kpi-value">
                <strong>
                  <CountUp value={totalJobs} />
                </strong>
              </div>
            </DashboardCard>

            <DashboardCard
              title="Active Openings"
              icon={CheckCircle2}
              accent="teal"
              background="glass"
              footer={`${activeJobs.length} currently accepting applications`}
              onClick={() => openJob({ status: 'Active' })}
            >
              <div className="kpi-value">
                <strong>
                  <CountUp value={activeJobs.length} />
                </strong>
              </div>
            </DashboardCard>

            <DashboardCard
              title="Closed Openings"
              icon={Archive}
              accent="violet"
              background="tint"
              footer={`${closedJobs.length} closed job openings`}
              onClick={() => openJob({ status: 'Closed' })}
            >
              <div className="kpi-value">
                <strong>
                  <CountUp value={closedJobs.length} />
                </strong>
              </div>
            </DashboardCard>

            <DashboardCard
              title="Draft Openings"
              icon={FileText}
              accent="coral"
              background="outlined"
              footer={`${draftJobs.length} unpublished job openings`}
              onClick={() => openJob({ status: 'Draft' })}
            >
              <div className="kpi-value">
                <strong>
                  <CountUp value={draftJobs.length} />
                </strong>
              </div>
            </DashboardCard>
          </InteractiveSection>

          <section className="dashboard-chart-grid">
            <DashboardCard
              title="Job Opening Status"
              icon={BriefcaseBusiness}
              accent="rose"
              background="tint"
              footer={`${totalJobs} total job openings`}
              onClick={() => openJob()}
            >
              {totalJobs > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height="85%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius="48%"
                        outerRadius="78%"
                        paddingAngle={4}
                      >
                        {statusData.map((item, index) => (
                          <Cell
                            key={item.name}
                            fill={[
                              'var(--dashboard-green)',
                              'var(--dashboard-coral)',
                              'var(--dashboard-violet)'
                            ][index]}
                          />
                        ))}
                      </Pie>

                      <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="dashboard-status-labels">
                    {statusData.map(item => (
                      <button
                        type="button"
                        key={item.name}
                        onClick={event => {
                          event.stopPropagation();
                          openJob({ status: item.name });
                        }}
                      >
                        {item.name} {item.value}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="dashboard-empty">
                  No job openings available yet.
                </div>
              )}
            </DashboardCard>

            <DashboardCard
              title="Department-wise Openings"
              icon={BriefcaseBusiness}
              accent="green"
              background="gradient"
              footer="Number of job openings by department"
              onClick={() => openJob()}
            >
              {departmentData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={departmentData}
                    layout="vertical"
                    margin={{
                      left: 10,
                      right: 15,
                      top: 5,
                      bottom: 5
                    }}
                  >
                    <XAxis type="number" allowDecimals={false} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={100}
                      tick={{
                        fill: 'var(--hr-muted)',
                        fontSize: 11
                      }}
                    />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar
                      dataKey="openings"
                      name="Openings"
                      fill="var(--dashboard-green)"
                      radius={[0, 5, 5, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="dashboard-empty">
                  Department data is not available.
                </div>
              )}
            </DashboardCard>

            <DashboardCard
              title="Recent Job Openings"
              icon={Clock3}
              accent="violet"
              background="outlined"
              footer="Latest job records from your database"
              onClick={() => openJob()}
            >
              <div className="dashboard-lollipop">
                {recentJobs.length > 0 ? (
                  recentJobs.map(job => (
                    <button
                      type="button"
                      key={job.id}
                      onClick={event => {
                        event.stopPropagation();
                        openJob({ role: job.title });
                      }}
                    >
                      <span>{job.title}</span>
                      <i>
                        <b
                          style={{
                            width: '100%'
                          }}
                        />
                      </i>
                      <strong>{job.dashboardStatus}</strong>
                    </button>
                  ))
                ) : (
                  <div className="dashboard-empty">
                    No job openings found.
                  </div>
                )}
              </div>
            </DashboardCard>

            <DashboardCard
              title="Recruitment Overview"
              icon={Sparkles}
              accent="gold"
              background="gradient"
              footer="Live job opening statistics"
            >
              <div className="dashboard-insight">
                <Sparkles size={20} />
                <div>
                  <strong>Recruitment summary</strong>
                  <p>
                    You currently have {activeJobs.length} active,
                    {` ${closedJobs.length} closed and `}
                    {draftJobs.length} draft job openings.
                    {totalJobs === 0
                      ? ' Create your first job opening to get started.'
                      : ' Your job opening data is being retrieved directly from Talentrix.'}
                  </p>
                </div>
              </div>
            </DashboardCard>
          </section>

          <section className="dashboard-full-strip">
            <div className="dashboard-timeline">
              <header>
                <div>
                  <BriefcaseBusiness size={18} />
                  <h2>Latest Job Openings</h2>
                </div>

                <button
                  type="button"
                  onClick={() => openJob()}
                >
                  View all <ArrowUpRight size={15} />
                </button>
              </header>

              {recentJobs.length > 0 ? (
                <div className="dashboard-timeline-list">
                  {recentJobs.map(job => (
                    <button
                      type="button"
                      key={job.id}
                      onClick={() => openJob({ role: job.title })}
                    >
                      <span className="dashboard-avatar">
                        {(job.title || 'J').charAt(0)}
                      </span>

                      <span className="dashboard-timeline-copy">
                        <strong>{job.title}</strong>
                        <small>
                          {job.department || 'Department not specified'}
                        </small>
                      </span>

                      <span className="role-chip">
                        {job.dashboardStatus}
                      </span>

                      <time>
                        {job.location || 'Location not specified'}
                      </time>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="dashboard-empty dashboard-empty--strip">
                  No job openings have been created yet.
                </div>
              )}
            </div>
          </section>

          <section className="dashboard-full-strip">
            <aside className="dashboard-insight">
              <Sparkles size={20} />
              <div>
                <strong>More recruitment insights coming soon</strong>
                <p>
                  Applicant statistics, AI screening results,
                  interviewer workload and interview progress
                  will appear here when their respective backend
                  modules are connected.
                </p>
              </div>
            </aside>
          </section>
        </>
      )}
    </div>
  );
}

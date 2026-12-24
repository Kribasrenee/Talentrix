
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BriefcaseBusiness,
  Users,
  UserCheck,
  Trophy,
  TrendingUp,
  CalendarDays,
  Download,
  ArrowUpRight,
  Clock3,
  CircleCheck,
  ClipboardList,
  Target,
  ChartNoAxesCombined,
  Archive,
  FileText
} from 'lucide-react';

import '../../styles/Analytics.css';
import { PageHeader, InteractiveSection } from '../../components/SharedEffects.jsx';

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

function getDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function getMonthLabel(date) {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    year: '2-digit'
  });
}

function Analytics() {
  const [searchParams] = useSearchParams();

  const initialPeriod = searchParams.get('period');

  const [period, setPeriod] = useState(
    initialPeriod && ['3M', '6M', '12M'].includes(initialPeriod)
      ? initialPeriod
      : '6M'
  );

  const [department, setDepartment] = useState(
    searchParams.get('department') || 'All Departments'
  );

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
            errorData.detail || 'Unable to load analytics data.'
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
            error.message || 'Analytics data could not be loaded.'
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

  const totalJobs = processedJobs.length;

  const activeJobs = processedJobs.filter(
    job => job.dashboardStatus === 'Active'
  );

  const closedJobs = processedJobs.filter(
    job => job.dashboardStatus === 'Closed'
  );

  const draftJobs = processedJobs.filter(
    job => job.dashboardStatus === 'Draft'
  );

  const departments = useMemo(() => {
    return [
      'All Departments',
      ...new Set(
        processedJobs
          .map(job => job.department)
          .filter(Boolean)
      )
    ];
  }, [processedJobs]);

  const filteredJobs = useMemo(() => {
    if (department === 'All Departments') {
      return processedJobs;
    }

    return processedJobs.filter(
      job => job.department === department
    );
  }, [processedJobs, department]);

  const trendData = useMemo(() => {
    const monthCount = Number.parseInt(period, 10);
    const today = new Date();

    const months = Array.from(
      { length: monthCount },
      (_, index) => {
        const date = new Date(
          today.getFullYear(),
          today.getMonth() - (monthCount - 1 - index),
          1
        );

        return {
          key: getDateKey(date),
          label: getMonthLabel(date),
          openings: 0
        };
      }
    );

    const monthMap = new Map(
      months.map(month => [month.key, month])
    );

    processedJobs.forEach(job => {
      if (!job.created_at) return;

      const createdDate = new Date(job.created_at);

      if (Number.isNaN(createdDate.getTime())) return;

      const key = getDateKey(createdDate);
      const month = monthMap.get(key);

      if (month) {
        month.openings += 1;
      }
    });

    return months;
  }, [processedJobs, period]);

  const jobsCreatedInPeriod = trendData.reduce(
    (sum, month) => sum + month.openings,
    0
  );

  const statusData = [
    {
      name: 'Active',
      value: activeJobs.length,
      color: 'var(--dashboard-green)'
    },
    {
      name: 'Closed',
      value: closedJobs.length,
      color: 'var(--dashboard-coral)'
    },
    {
      name: 'Draft',
      value: draftJobs.length,
      color: 'var(--dashboard-violet)'
    }
  ];

  const departmentData = useMemo(() => {
    const counts = new Map();

    processedJobs.forEach(job => {
      const name = job.department || 'Unspecified';

      counts.set(name, (counts.get(name) || 0) + 1);
    });

    return Array.from(counts.entries())
      .map(([name, openings]) => ({
        name,
        openings
      }))
      .sort((a, b) => b.openings - a.openings);
  }, [processedJobs]);

  const exportCSV = () => {
    const rows = [
      [
        'Job ID',
        'Job Title',
        'Department',
        'Location',
        'Employment Type',
        'Work Mode',
        'Experience',
        'Vacancies',
        'Publication Status',
        'Application Status',
        'Created At'
      ],
      ...filteredJobs.map(job => [
        job.id,
        job.title,
        job.department,
        job.location,
        job.employment_type,
        job.work_mode,
        job.experience,
        job.vacancies,
        job.publication_status,
        job.application_status,
        job.created_at
      ])
    ];

    const csv = rows
      .map(row =>
        row
          .map(cell =>
            `"${String(cell ?? '').replace(/"/g, '""')}"`
          )
          .join(',')
      )
      .join('\n');

    const blob = new Blob(
      ['\uFEFF' + csv],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'talentrix-recruitment-analytics.csv';
    link.click();

    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="analytics-page">
        <PageHeader
          eyebrow="RECRUITMENT INSIGHTS"
          title="Analytics Overview"
          description="Loading your recruitment analytics..."
          className="analytics-heading"
        />

        <div className="analytics-stat-grid">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              className="analytics-stat-card"
              key={index}
              style={{ minHeight: 130 }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="analytics-page">
        <PageHeader
          eyebrow="RECRUITMENT INSIGHTS"
          title="Analytics Overview"
          description="Track recruitment performance and understand your hiring progress."
          className="analytics-heading"
        />

        <p className="dashboard-data-error" role="alert">
          {loadError}
        </p>
      </div>
    );
  }

  return (
    <div className="analytics-page">

      <PageHeader
        eyebrow="RECRUITMENT INSIGHTS"
        title="Analytics Overview"
        description="Track recruitment performance and understand your hiring progress."
        action={
          <button
            className="analytics-export-btn"
            onClick={exportCSV}
          >
            <Download size={17} />
            Export Report
          </button>
        }
        className="analytics-heading"
      />

      {/* Filters */}
      <div className="analytics-toolbar">
        <div className="analytics-period-filter">
          {['3M', '6M', '12M'].map(item => (
            <button
              key={item}
              className={period === item ? 'active' : ''}
              onClick={() => setPeriod(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="analytics-filter-select">
          <CalendarDays size={16} />
          <span>
            Last {period === '3M' ? '3 months' : period === '6M' ? '6 months' : '12 months'}
          </span>
        </div>
      </div>

      {/* Statistics */}
      <InteractiveSection
        as="section"
        className="analytics-stat-grid"
      >
        <div className="analytics-stat-card">
          <div className="analytics-stat-top">
            <span>Total Jobs</span>
            <div className="analytics-stat-icon wine-icon">
              <BriefcaseBusiness size={20} />
            </div>
          </div>

          <h2>{totalJobs}</h2>

          <div className="analytics-stat-bottom">
            <span>All job records</span>
          </div>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-stat-top">
            <span>Active Openings</span>
            <div className="analytics-stat-icon gold-icon">
              <TrendingUp size={20} />
            </div>
          </div>

          <h2>{activeJobs.length}</h2>

          <div className="analytics-stat-bottom">
            <span>Currently accepting applications</span>
          </div>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-stat-top">
            <span>Closed Openings</span>
            <div className="analytics-stat-icon purple-icon">
              <Archive size={20} />
            </div>
          </div>

          <h2>{closedJobs.length}</h2>

          <div className="analytics-stat-bottom">
            <span>Closed job openings</span>
          </div>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-stat-top">
            <span>Draft Openings</span>
            <div className="analytics-stat-icon green-icon">
              <FileText size={20} />
            </div>
          </div>

          <h2>{draftJobs.length}</h2>

          <div className="analytics-stat-bottom">
            <span>Unpublished job openings</span>
          </div>
        </div>
      </InteractiveSection>

      {/* Recruitment trends and job status */}
      <InteractiveSection
        as="section"
        className="analytics-main-grid"
      >
        <div className="analytics-panel analytics-trend-panel">
          <div className="analytics-panel-heading">
            <div>
              <h3>Job Creation Trends</h3>
              <p>Number of job openings created over time</p>
            </div>

            <span className="analytics-panel-icon">
              <ChartNoAxesCombined size={19} />
            </span>
          </div>

          <div className="analytics-chart-legend">
            <span>
              <i className="legend-applications" />
              Job Openings
            </span>
          </div>

          <div className="analytics-chart">
            <div className="analytics-chart-y-labels">
              <span>{Math.max(4, ...trendData.map(item => item.openings))}</span>
              <span>3</span>
              <span>2</span>
              <span>1</span>
              <span>0</span>
            </div>

            <div className="analytics-chart-plot">
              <div className="analytics-chart-gridlines">
                {[0, 1, 2, 3, 4].map(line => (
                  <span key={line} />
                ))}
              </div>

              <svg
                className="analytics-line-svg"
                viewBox="0 0 600 220"
                preserveAspectRatio="none"
              >
                <polyline
                  points={trendData
                    .map((item, index) => {
                      const x =
                        trendData.length === 1
                          ? 300
                          : (index / (trendData.length - 1)) * 580 + 10;

                      const maxValue = Math.max(
                        4,
                        ...trendData.map(entry => entry.openings)
                      );

                      const y = 205 - (item.openings / maxValue) * 185;

                      return `${x},${y}`;
                    })
                    .join(' ')}
                  className="applications-line"
                />

                {trendData.map((item, index) => {
                  const x =
                    trendData.length === 1
                      ? 300
                      : (index / (trendData.length - 1)) * 580 + 10;

                  const maxValue = Math.max(
                    4,
                    ...trendData.map(entry => entry.openings)
                  );

                  const y = 205 - (item.openings / maxValue) * 185;

                  return (
                    <circle
                      key={item.key}
                      cx={x}
                      cy={y}
                      r="4"
                      className="applications-dot"
                    />
                  );
                })}
              </svg>

              <div className="analytics-chart-x-labels">
                {trendData.map(item => (
                  <span key={item.key}>{item.label}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="analytics-trend-summary">
            <div>
              <span>Jobs created in selected period</span>
              <strong>{jobsCreatedInPeriod}</strong>
            </div>

            <div>
              <span>Total job openings</span>
              <strong>{totalJobs}</strong>
            </div>
          </div>
        </div>

        <div className="analytics-panel analytics-funnel-panel">
          <div className="analytics-panel-heading">
            <div>
              <h3>Job Opening Status</h3>
              <p>Distribution of current job records</p>
            </div>

            <span className="analytics-panel-icon">
              <Target size={19} />
            </span>
          </div>

          <div className="analytics-funnel">
            {statusData.map(stage => (
              <div
                className="analytics-funnel-stage"
                key={stage.name}
              >
                <div className="analytics-funnel-label">
                  <span>{stage.name}</span>
                  <strong>{stage.value}</strong>
                </div>

                <div className="analytics-funnel-track">
                  <div
                    className="analytics-funnel-fill"
                    style={{
                      width: totalJobs
                        ? `${(stage.value / totalJobs) * 100}%`
                        : '0%',
                      background: stage.color
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="analytics-funnel-footer">
            <span>Total job openings</span>
            <strong>{totalJobs}</strong>
          </div>
        </div>
      </InteractiveSection>

      {/* Department performance */}
      <section className="analytics-panel analytics-jobs-panel">
        <div className="analytics-panel-heading analytics-jobs-heading">
          <div>
            <h3>Department-wise Job Performance</h3>
            <p>Compare job openings across departments</p>
          </div>

          <select
            value={department}
            onChange={event => setDepartment(event.target.value)}
            className="analytics-department-select"
          >
            {departments.map(item => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>

        <div className="analytics-table-wrapper">
          <table className="analytics-table">
            <thead>
              <tr>
                <th>Job Opening</th>
                <th>Department</th>
                <th>Employment Type</th>
                <th>Location</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredJobs.map(job => (
                <tr key={job.id}>
                  <td>
                    <div className="analytics-job-name">
                      <div className="analytics-job-icon">
                        <BriefcaseBusiness size={17} />
                      </div>

                      <div>
                        <strong>{job.title}</strong>
                        <span>Job ID: {job.id}</span>
                      </div>
                    </div>
                  </td>

                  <td>{job.department || '—'}</td>
                  <td>{job.employment_type || '—'}</td>
                  <td>{job.location || '—'}</td>

                  <td>
                    <span className="role-chip">
                      {job.dashboardStatus}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredJobs.length === 0 && (
                <tr>
                  <td colSpan="5" className="analytics-empty">
                    No job openings found for this department.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Additional recruitment information */}
      <InteractiveSection
        as="section"
        className="analytics-bottom-grid"
      >
        <div className="analytics-panel analytics-interview-panel">
          <div className="analytics-panel-heading">
            <div>
              <h3>Application & Hiring Statistics</h3>
              <p>Candidate-related analytics</p>
            </div>

            <span className="analytics-panel-icon">
              <ClipboardList size={19} />
            </span>
          </div>

          <div className="analytics-interview-content">
            <div className="analytics-interview-legend">
              <div>
                <i className="interview-completed" />
                <span>Total Applicants</span>
                <strong>—</strong>
              </div>

              <div>
                <i className="interview-scheduled" />
                <span>Shortlisted</span>
                <strong>—</strong>
              </div>

              <div>
                <i className="interview-pending" />
                <span>Successful Hires</span>
                <strong>—</strong>
              </div>
            </div>
          </div>

          <p className="analytics-empty">
            Application and hiring data will appear when the candidate
            application module is connected.
          </p>
        </div>

        <div className="analytics-panel analytics-insights-panel">
          <div className="analytics-panel-heading">
            <div>
              <h3>Recruitment Highlights</h3>
              <p>Current observations from your job data</p>
            </div>

            <span className="analytics-panel-icon">
              <TrendingUp size={19} />
            </span>
          </div>

          <div className="analytics-highlight-list">
            <div className="analytics-highlight-item">
              <span className="highlight-icon">
                <CircleCheck size={18} />
              </span>

              <div>
                <strong>{activeJobs.length} active openings</strong>
                <p>
                  Job openings currently accepting applications.
                </p>
              </div>
            </div>

            <div className="analytics-highlight-item">
              <span className="highlight-icon">
                <Clock3 size={18} />
              </span>

              <div>
                <strong>{closedJobs.length} closed openings</strong>
                <p>
                  Job openings that are no longer accepting applications.
                </p>
              </div>
            </div>

            <div className="analytics-highlight-item">
              <span className="highlight-icon">
                <BriefcaseBusiness size={18} />
              </span>

              <div>
                <strong>{departmentData.length} departments</strong>
                <p>
                  Departments represented in your current job records.
                </p>
              </div>
            </div>
          </div>
        </div>
      </InteractiveSection>

      <div className="analytics-demo-note">
        <span>ⓘ</span>
        Job statistics are retrieved from your database. Applicant,
        shortlist, hiring and interview statistics are not yet connected
        to the HR analytics API.
      </div>

    </div>
  );
}

export default Analytics;

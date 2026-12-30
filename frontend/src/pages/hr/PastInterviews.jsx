
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  CalendarDays,
  Users,
  CircleCheck,
  Clock3,
  Eye,
  X,
  Download,
  Filter,
  BriefcaseBusiness,
  Star
} from 'lucide-react';

import '../../styles/PastInterviews.css';
import {
  PageHeader,
  InteractiveSection
} from '../../components/SharedEffects.jsx';

function PastInterviews() {
  const [searchParams] = useSearchParams();

  // Real interview records will be connected through the backend later.
  const [interviews] = useState([]);

  const [searchTerm, setSearchTerm] = useState(
    searchParams.get('role') || ''
  );

  const initialResult = searchParams.get('result');

  const [resultFilter, setResultFilter] = useState(
    initialResult &&
    ['Selected', 'On Hold', 'Rejected'].includes(initialResult)
      ? initialResult
      : 'All'
  );

  const [departmentFilter, setDepartmentFilter] = useState(
    searchParams.get('department') || 'All'
  );

  const dateFilter = searchParams.get('date') || '';

  const [selectedInterview, setSelectedInterview] = useState(null);

  const departments = useMemo(() => {
    return [
      'All',
      ...new Set(interviews.map((item) => item.department).filter(Boolean))
    ];
  }, [interviews]);

  const filteredInterviews = useMemo(() => {
    return interviews.filter((item) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        (item.candidate || '').toLowerCase().includes(search) ||
        (item.job || '').toLowerCase().includes(search) ||
        (item.interviewer || '').toLowerCase().includes(search) ||
        (item.email || '').toLowerCase().includes(search);

      const matchesResult =
        resultFilter === 'All' || item.result === resultFilter;

      const matchesDepartment =
        departmentFilter === 'All' ||
        item.department === departmentFilter;

      const matchesDate = !dateFilter || item.date === dateFilter;

      return (
        matchesSearch &&
        matchesResult &&
        matchesDepartment &&
        matchesDate
      );
    });
  }, [
    interviews,
    searchTerm,
    resultFilter,
    departmentFilter,
    dateFilter
  ]);

  const selectedCount = interviews.filter(
    (item) => item.result === 'Selected'
  ).length;

  const rejectedCount = interviews.filter(
    (item) => item.result === 'Rejected'
  ).length;

  const holdCount = interviews.filter(
    (item) => item.result === 'On Hold'
  ).length;

  const exportCSV = () => {
    const headers = [
      'Candidate',
      'Email',
      'Job',
      'Department',
      'Interviewer',
      'Interview Date',
      'Round',
      'Rating',
      'Result',
      'Feedback'
    ];

    const rows = filteredInterviews.map((item) => [
      item.candidate,
      item.email,
      item.job,
      item.department,
      item.interviewer,
      item.date,
      item.round,
      item.rating,
      item.result,
      item.feedback
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value ?? '').replace(/"/g, '""')}"`
          )
          .join(',')
      )
      .join('\n');

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'Talentrix_Past_Interviews.csv';
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="past-interviews-page">

      {/* PAGE HEADER */}
      <PageHeader
        eyebrow="HR MANAGEMENT"
        title="Past Interviews"
        description="Review completed interviews, candidate evaluations and final recruitment decisions."
        action={
          <button
            className="pi-export-btn"
            onClick={exportCSV}
          >
            <Download size={17} />
            Export Report
          </button>
        }
        className="past-interviews-header"
      />

      {/* STATISTICS */}
      <InteractiveSection className="pi-stats-grid">

        <div className="pi-stat-card">
          <div className="pi-stat-icon wine">
            <Users size={21} />
          </div>
          <div>
            <span>Total Interviews</span>
            <h2>{interviews.length}</h2>
            <small>Completed interview records</small>
          </div>
        </div>

        <div className="pi-stat-card">
          <div className="pi-stat-icon green">
            <CircleCheck size={21} />
          </div>
          <div>
            <span>Selected</span>
            <h2>{selectedCount}</h2>
            <small>Successful candidates</small>
          </div>
        </div>

        <div className="pi-stat-card">
          <div className="pi-stat-icon red">
            <X size={21} />
          </div>
          <div>
            <span>Rejected</span>
            <h2>{rejectedCount}</h2>
            <small>Unsuccessful candidates</small>
          </div>
        </div>

        <div className="pi-stat-card">
          <div className="pi-stat-icon gold">
            <Clock3 size={21} />
          </div>
          <div>
            <span>On Hold</span>
            <h2>{holdCount}</h2>
            <small>Awaiting final decision</small>
          </div>
        </div>

      </InteractiveSection>

      {/* INTERVIEW RECORDS */}
      <div className="pi-content-card">

        <div className="pi-section-heading">
          <div>
            <h2>Interview Records</h2>
            <p>
              All completed interview records in one place.
            </p>
          </div>

          <span className="pi-record-count">
            {filteredInterviews.length} Records
          </span>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="pi-toolbar">

          <div className="pi-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search candidate, job or interviewer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="pi-filter">
            <Filter size={16} />

            <select
              value={resultFilter}
              onChange={(e) => setResultFilter(e.target.value)}
            >
              <option value="All">All Results</option>
              <option value="Selected">Selected</option>
              <option value="Rejected">Rejected</option>
              <option value="On Hold">On Hold</option>
            </select>
          </div>

          <div className="pi-filter">
            <BriefcaseBusiness size={16} />

            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              {departments.map((department) => (
                <option key={department} value={department}>
                  {department === 'All'
                    ? 'All Departments'
                    : department}
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* INTERVIEW TABLE */}
        <div className="pi-table-wrapper">

          <table className="pi-table">

            <thead>
              <tr>
                <th>Candidate</th>
                <th>Job Position</th>
                <th>Interviewer</th>
                <th>Interview Date</th>
                <th>Rating</th>
                <th>Final Result</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {filteredInterviews.map((item) => (
                <tr key={item.id}>

                  <td>
                    <div className="pi-candidate-cell">
                      <div className="pi-avatar">
                        {item.candidate?.charAt(0)}
                      </div>

                      <div>
                        <strong>{item.candidate}</strong>
                        <small>{item.email}</small>
                      </div>
                    </div>
                  </td>

                  <td>
                    <strong className="pi-job-name">
                      {item.job}
                    </strong>

                    <small className="pi-department">
                      {item.department}
                    </small>
                  </td>

                  <td>{item.interviewer}</td>

                  <td>
                    <div className="pi-date-cell">
                      <CalendarDays size={15} />

                      {new Date(
                        item.date + 'T00:00:00'
                      ).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </div>
                  </td>

                  <td>
                    <span className="pi-rating">
                      <Star size={14} fill="currentColor" />
                      {item.rating}/5
                    </span>
                  </td>

                  <td>
                    <span
                      className={`pi-result ${item.result
                        .toLowerCase()
                        .replace(' ', '-')}`}
                    >
                      {item.result}
                    </span>
                  </td>

                  <td>
                    <button
                      className="pi-view-btn"
                      onClick={() => setSelectedInterview(item)}
                    >
                      <Eye size={16} />
                      View
                    </button>
                  </td>

                </tr>
              ))}

              {filteredInterviews.length === 0 && (
                <tr>
                  <td colSpan="7" className="pi-empty">
                    <div style={{ padding: '30px 15px' }}>
                      <Users
                        size={36}
                        style={{
                          color: '#a89ba2',
                          marginBottom: '12px'
                        }}
                      />

                      <h3 style={{
                        color: '#3a2f37',
                        marginBottom: '8px',
                        fontSize: '16px'
                      }}>
                        No Completed Interviews Yet
                      </h3>

                      <p style={{
                        color: '#817780',
                        fontSize: '13px',
                        lineHeight: '1.6',
                        maxWidth: '440px',
                        margin: '0 auto'
                      }}>
                        Completed interview records will appear here
                        once interview scheduling, evaluations and
                        final decisions are connected to the Talentrix
                        backend.
                      </p>
                    </div>
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* INTERVIEW DETAILS MODAL */}
      {selectedInterview && (
        <div
          className="pi-modal-overlay"
          onClick={() => setSelectedInterview(null)}
        >

          <div
            className="pi-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="pi-modal-header">
              <div>
                <span>INTERVIEW DETAILS</span>
                <h2>{selectedInterview.candidate}</h2>
              </div>

              <button
                className="pi-close-btn"
                onClick={() => setSelectedInterview(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="pi-modal-body">

              <div className="pi-detail-grid">

                <div>
                  <label>Email</label>
                  <p>{selectedInterview.email}</p>
                </div>

                <div>
                  <label>Phone</label>
                  <p>{selectedInterview.phone}</p>
                </div>

                <div>
                  <label>Job Position</label>
                  <p>{selectedInterview.job}</p>
                </div>

                <div>
                  <label>Department</label>
                  <p>{selectedInterview.department}</p>
                </div>

                <div>
                  <label>Interviewer</label>
                  <p>{selectedInterview.interviewer}</p>
                </div>

                <div>
                  <label>Interview Round</label>
                  <p>{selectedInterview.round}</p>
                </div>

                <div>
                  <label>Interview Date</label>
                  <p>{selectedInterview.date}</p>
                </div>

                <div>
                  <label>Interview Time</label>
                  <p>{selectedInterview.time}</p>
                </div>

              </div>

              <div className="pi-feedback-box">
                <h3>Interviewer Feedback</h3>
                <p>{selectedInterview.feedback || 'No feedback available.'}</p>
              </div>

              <div className="pi-feedback-box">
                <h3>Additional Remarks</h3>
                <p>{selectedInterview.remarks || 'No additional remarks.'}</p>
              </div>

              <div className="pi-final-result">

                <div>
                  <label>Evaluation Rating</label>

                  <div className="pi-large-rating">
                    <Star size={18} fill="currentColor" />
                    {selectedInterview.rating}/5
                  </div>
                </div>

                <div>
                  <label>Final Result</label>

                  <span
                    className={`pi-result ${selectedInterview.result
                      .toLowerCase()
                      .replace(' ', '-')}`}
                  >
                    {selectedInterview.result}
                  </span>
                </div>

              </div>

            </div>

            <div className="pi-modal-footer">
              <button
                onClick={() => setSelectedInterview(null)}
              >
                Close
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default PastInterviews;

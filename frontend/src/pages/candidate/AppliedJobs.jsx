
import React, { useState } from "react";
import "../../styles/AppliedJobs.css";

const applications = [
  {
    id: "APP-2026-001",
    title: "Software Developer",
    company: "ABC Technologies",
    location: "Chennai",
    salary: "₹4 - 6 LPA",
    type: "Full-time",
    appliedDate: "12 Dec 2026",
    status: "In Progress",
    stages: [
      { name: "Application Submitted", description: "Your application was submitted successfully.", status: "Completed", date: "12 Dec 2026" },
      { name: "Resume Screening", description: "Your resume has been reviewed.", status: "Completed", date: "14 Dec 2026" },
      { name: "HR Interview", description: "Your application is currently under HR evaluation.", status: "In Progress", date: "Awaiting update" },
      { name: "Technical Interview", description: "Technical interview details will appear here.", status: "Pending", date: "Not scheduled" },
      { name: "Final HR Discussion", description: "Final discussion with the HR team.", status: "Pending", date: "Not scheduled" },
      { name: "Final Decision", description: "Final hiring decision.", status: "Pending", date: "Awaiting decision" }
    ]
  },
  {
    id: "APP-2026-002",
    title: "UI/UX Designer",
    company: "Creative Solutions",
    location: "Bangalore",
    salary: "₹5 - 7 LPA",
    type: "Full-time",
    appliedDate: "10 Dec 2026",
    status: "Shortlisted",
    stages: [
      { name: "Application Submitted", description: "Application submitted successfully.", status: "Completed", date: "10 Dec 2026" },
      { name: "Resume Screening", description: "Resume shortlisted by HR.", status: "Completed", date: "11 Dec 2026" },
      { name: "Design Interview", description: "Your profile has been shortlisted for the next stage.", status: "In Progress", date: "Awaiting schedule" },
      { name: "Final Decision", description: "Final hiring decision.", status: "Pending", date: "Not scheduled" }
    ]
  },
  {
    id: "APP-2026-003",
    title: "Python Developer",
    company: "Tech Solutions",
    location: "Remote",
    salary: "₹3 - 5 LPA",
    type: "Full-time",
    appliedDate: "08 Dec 2026",
    status: "Under Review",
    stages: [
      { name: "Application Submitted", description: "Application submitted successfully.", status: "Completed", date: "08 Dec 2026" },
      { name: "Resume Screening", description: "Your resume is currently being reviewed.", status: "In Progress", date: "Under review" },
      { name: "Technical Interview", description: "Awaiting screening result.", status: "Pending", date: "Not scheduled" },
      { name: "Final Decision", description: "Final hiring decision.", status: "Pending", date: "Not scheduled" }
    ]
  }
];

function AppliedJobs() {
  const [selectedJob, setSelectedJob] = useState(applications[0]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filteredJobs = applications.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      job.company.toLowerCase().includes(search.toLowerCase());

    const matchesFilter = filter === "All" || job.status === filter;

    return matchesSearch && matchesFilter;
  });

  const statusClass = (status) =>
    status.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="applied-jobs-page">

      <div className="applied-page-header">
        <div>
          <span className="applied-eyebrow">CANDIDATE WORKSPACE</span>
          <h1>My Applications</h1>
          <p>Track your applications and follow your recruitment journey.</p>
        </div>

        <div className="application-count">
          <span>Total Applications</span>
          <strong>{applications.length}</strong>
        </div>
      </div>

      <div className="applied-layout">

        {/* LEFT SIDE - APPLIED JOB LIST */}
        <aside className="applied-list-panel">

          <div className="applied-list-heading">
            <h2>Applied Jobs</h2>
            <span>{filteredJobs.length} jobs</span>
          </div>

          <input
            className="applied-search"
            type="text"
            placeholder="Search job or company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="applied-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All Applications</option>
            <option value="In Progress">In Progress</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Under Review">Under Review</option>
            <option value="Selected">Selected</option>
            <option value="Rejected">Rejected</option>
          </select>

          <div className="applied-job-list">

            {filteredJobs.map((job) => (
              <button
                type="button"
                key={job.id}
                className={`applied-job-card ${
                  selectedJob.id === job.id ? "selected" : ""
                }`}
                onClick={() => setSelectedJob(job)}
              >
                <div className="job-card-top">
                  <div className="company-initial">
                    {job.company.charAt(0)}
                  </div>

                  <span className={`status-badge ${statusClass(job.status)}`}>
                    {job.status}
                  </span>
                </div>

                <h3>{job.title}</h3>
                <p className="job-company">{job.company}</p>

                <div className="job-card-info">
                  <span>{job.location}</span>
                  <span>{job.type}</span>
                </div>

                <div className="job-card-bottom">
                  <strong>{job.salary}</strong>
                  <span>Applied {job.appliedDate}</span>
                </div>
              </button>
            ))}

            {filteredJobs.length === 0 && (
              <div className="applied-empty">
                <h3>No applications found</h3>
                <p>Try another search or status filter.</p>
              </div>
            )}

          </div>
        </aside>

        {/* RIGHT SIDE - SELECTED JOB DETAILS */}
        <main className="application-details-panel">

          {selectedJob && filteredJobs.some(
            (job) => job.id === selectedJob.id
          ) ? (
            <>

              <section className="application-overview">

                <div className="overview-top">
                  <div className="company-initial large">
                    {selectedJob.company.charAt(0)}
                  </div>

                  <span className={`status-badge ${statusClass(selectedJob.status)}`}>
                    {selectedJob.status}
                  </span>
                </div>

                <h2>{selectedJob.title}</h2>
                <h3>{selectedJob.company}</h3>

                <div className="overview-meta">
                  <span>{selectedJob.location}</span>
                  <span>{selectedJob.type}</span>
                  <span>{selectedJob.salary}</span>
                </div>

                <div className="application-meta">
                  <div>
                    <span>Application ID</span>
                    <strong>{selectedJob.id}</strong>
                  </div>

                  <div>
                    <span>Applied Date</span>
                    <strong>{selectedJob.appliedDate}</strong>
                  </div>
                </div>

              </section>

              {/* VERTICAL RECRUITMENT PIPELINE */}
              <section className="application-section pipeline-section">

                <div className="section-heading">
                  <div>
                    <h3>Recruitment Pipeline</h3>
                    <p>Follow your application progress stage by stage.</p>
                  </div>

                  <span className="pipeline-total">
                    {selectedJob.stages.filter(
                      (s) => s.status === "Completed"
                    ).length}
                    /{selectedJob.stages.length} completed
                  </span>
                </div>

                <div className="vertical-pipeline">

                  {selectedJob.stages.map((stage, index) => (
                    <div
                      className={`pipeline-stage ${statusClass(stage.status)}`}
                      key={`${selectedJob.id}-${index}`}
                    >
                      <div className="pipeline-marker">
                        {stage.status === "Completed"
                          ? "✓"
                          : String(index + 1).padStart(2, "0")}
                      </div>

                      <div className="pipeline-content">

                        <div className="pipeline-title-row">
                          <h4>{stage.name}</h4>

                          <span className={`status-badge ${statusClass(stage.status)}`}>
                            {stage.status}
                          </span>
                        </div>

                        <p>{stage.description}</p>

                        <span className="pipeline-date">
                          {stage.date}
                        </span>

                      </div>
                    </div>
                  ))}

                </div>
              </section>

            </>
          ) : (
            <div className="applied-empty details-empty">
              <h3>Select an application</h3>
              <p>Choose a job from the left to view its details.</p>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

export default AppliedJobs;

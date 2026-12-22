
import React, { useState } from "react";
import {
  X, MapPin, Building2, BriefcaseBusiness, IndianRupee,
  CalendarDays, GraduationCap, FileText, Upload,
  Clock, Users, CheckCircle2, Sparkles
} from "lucide-react";
import "../styles/JobDetailsModal.css";

const demoJob = {
  id: 1,
  title: "Frontend Developer",
  company: "Kanavu Technologies",
  location: "Coimbatore, Tamil Nadu",
  workMode: "On-site",
  employmentType: "Full-time",
  salary: "₹3,00,000 – ₹4,50,000 per year",
  bond: "2 years",
  bondDetails:
    "The selected candidate must agree to a 2-year employment bond. Detailed terms will be shared during the offer process.",
  experience: "Fresher",
  vacancies: 3,
  deadline: "31 January 2027",

  aboutCompany:
    "Kanavu Technologies is a growing technology company focused on building modern digital solutions and providing opportunities for talented professionals.",

  description:
    "We are looking for a motivated Frontend Developer who is interested in building responsive and user-friendly web applications.",

  responsibilities: [
    "Develop responsive web pages using React.",
    "Work with backend developers to integrate APIs.",
    "Write clean and reusable code.",
    "Test and improve application performance."
  ],

  skills: ["HTML", "CSS", "JavaScript", "React", "Git"],

  eligibility: [
    "B.Sc. Computer Science / Information Systems or related degree.",
    "Basic knowledge of JavaScript and React.",
    "Good communication and problem-solving skills.",
    "Freshers can apply."
  ],

  interviewRounds: [
    {
      name: "Resume Screening",
      description: "HR reviews the candidate's resume and eligibility."
    },
    {
      name: "Technical Assessment",
      description: "Basic programming and technical knowledge test."
    },
    {
      name: "Technical Interview",
      description: "Discussion about technical skills and projects."
    },
    {
      name: "HR Interview",
      description: "Communication, company expectations and salary discussion."
    },
    {
      name: "Final Selection",
      description: "Final decision and offer letter."
    }
  ]
};

function JobDetailsModal({ job = demoJob, onClose }) {
  const [resume, setResume] = useState(null);
  const [showMatch, setShowMatch] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleResumeChange = (event) => {
    const file = event.target.files?.[0];

    if (file) {
      const allowedTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ];

      if (!allowedTypes.includes(file.type)) {
        alert("Please upload a PDF or Word document.");
        event.target.value = "";
        return;
      }

      setResume(file);
      setShowMatch(false);
      setSubmitted(false);
    }
  };

  const handleCheckMatch = () => {
    if (!resume) {
      alert("Please upload your resume first.");
      return;
    }

    // Demo score only. Real AI matching will be connected later.
    setShowMatch(true);
  };

  const handleApply = () => {
    if (!resume) {
      alert("Please upload your resume first.");
      return;
    }

    if (!showMatch) {
      alert("Please check your resume match first.");
      return;
    }

    setSubmitted(true);
  };

  return (
    <div className="job-modal-overlay" onClick={onClose}>
      <div
        className="job-modal-container"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          className="job-modal-close"
          onClick={onClose}
          aria-label="Close job details"
        >
          <X size={21} />
        </button>

        <div className="job-modal-header">
          <div className="job-company-icon">
            <Building2 size={30} />
          </div>

          <div>
            <span className="job-modal-label">JOB OPPORTUNITY</span>
            <h2>{job.title}</h2>
            <p>{job.company}</p>
          </div>
        </div>

        <div className="job-modal-content">
          <section className="job-detail-section">
            <h3>Job Overview</h3>

            <div className="job-overview-grid">
              <div className="job-overview-item">
                <MapPin />
                <div>
                  <small>Location</small>
                  <p>{job.location}</p>
                </div>
              </div>

              <div className="job-overview-item">
                <IndianRupee />
                <div>
                  <small>Salary</small>
                  <p>{job.salary}</p>
                </div>
              </div>

              <div className="job-overview-item">
                <BriefcaseBusiness />
                <div>
                  <small>Employment</small>
                  <p>{job.employmentType}</p>
                </div>
              </div>

              <div className="job-overview-item">
                <Clock />
                <div>
                  <small>Experience</small>
                  <p>{job.experience}</p>
                </div>
              </div>

              <div className="job-overview-item">
                <Users />
                <div>
                  <small>Vacancies</small>
                  <p>{job.vacancies}</p>
                </div>
              </div>

              <div className="job-overview-item">
                <CalendarDays />
                <div>
                  <small>Application Deadline</small>
                  <p>{job.deadline}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="job-detail-section">
            <h3>About Company</h3>
            <p>{job.aboutCompany}</p>
          </section>

          <section className="job-detail-section">
            <h3>About the Job</h3>
            <p>{job.description}</p>
          </section>

          <section className="job-detail-section">
            <h3>Responsibilities</h3>
            <ul>
              {job.responsibilities.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="job-detail-section">
            <h3>Required Skills</h3>
            <div className="job-skills-list">
              {job.skills.map((skill, index) => (
                <span key={index}>{skill}</span>
              ))}
            </div>
          </section>

          <section className="job-detail-section">
            <h3>Eligibility Criteria</h3>
            <ul>
              {job.eligibility.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="job-detail-section">
            <h3>Bond / Agreement Details</h3>
            <div className="job-bond-card">
              <strong>Bond Period: {job.bond}</strong>
              <p>{job.bondDetails}</p>
            </div>
          </section>

          <section className="job-detail-section">
            <h3>Interview Process</h3>
            <div className="job-interview-timeline">
              {job.interviewRounds.map((round, index) => (
                <div className="job-interview-step" key={index}>
                  <div className="job-interview-number">
                    {index + 1}
                  </div>
                  <div>
                    <strong>{round.name}</strong>
                    <p>{round.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="job-detail-section job-apply-section">
            <h3>Apply for this Position</h3>
            <p>Upload your latest resume to check your eligibility.</p>

            <label className="job-resume-upload">
              <Upload size={24} />
              <strong>
                {resume ? resume.name : "Upload Your Resume"}
              </strong>
              <small>PDF or Word document</small>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleResumeChange}
                hidden
              />
            </label>

            {resume && (
              <div className="job-resume-selected">
                <FileText size={18} />
                <span>{resume.name}</span>
                <CheckCircle2 size={18} />
              </div>
            )}

            <button
              className="job-match-button"
              onClick={handleCheckMatch}
              disabled={!resume}
            >
              <Sparkles size={18} />
              Check AI Resume Match
            </button>

            {showMatch && (
              <div className="job-match-result">
                <div>
                  <span>Demo AI Match Score</span>
                  <strong>60%</strong>
                </div>
                <div className="job-match-progress">
                  <span style={{ width: "60%" }} />
                </div>
                <p>
                  Your resume has a 60% match with this job's requirements.
                  This is a demonstration score, not a real AI assessment.
                </p>
              </div>
            )}

            {submitted ? (
              <div className="job-application-success">
                <CheckCircle2 size={22} />
                Demo application submitted successfully!
              </div>
            ) : (
              <button
                className="job-submit-button"
                onClick={handleApply}
                disabled={!showMatch}
              >
                Submit Application
              </button>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default JobDetailsModal;

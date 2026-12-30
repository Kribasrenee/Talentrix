
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  Users,
  UserCheck,
  CalendarDays,
  Clock3,
  Search,
  MoreHorizontal,
  X,
  Mail,
  Phone,
  BriefcaseBusiness,
  MapPin,
  Filter,
  CircleAlert,
  ChevronDown,
  CalendarClock,
  Award,
  RefreshCw,
} from "lucide-react";

import "../../styles/InterviewerManagement.css";

import {
  PageHeader,
  InteractiveSection,
} from "../../components/SharedEffects.jsx";

import {
  getInterviews,
} from "../../features/interview-progress/interviewService.js";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const JOB_TITLES = {
  1: "Python Developer",
  2: "UI/UX Designer",
  3: "Data Analyst",
  4: "Frontend Developer",
  5: "HR Executive",
  6: "Digital Marketing Intern",
};

const EMPTY_SCHEDULE = {
  records: [],
  loaded: false,
  error: "",
};

function getAuthHeaders() {
  const token = localStorage.getItem("access_token");

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

function mapInterviewer(user) {
  return {
    id: user.id,
    name: user.full_name || "Unnamed Interviewer",
    email: user.email || "Not provided",
    phone: user.phone || "",
    role: "Interviewer",
    expertise: user.expertise || "",
    experience: user.experience || "",
    department: user.department || "",
    location: user.location || "",
    status: "Not set",
    interviews: null,
  };
}

function InterviewerManagement() {
  const [searchParams] = useSearchParams();

  // ==========================================
  // URL FILTERS
  // ==========================================

  const roundStatusFilter = [
    "Scheduled",
    "Pending",
    "Completed",
    "Cancelled",
  ].includes(searchParams.get("roundStatus"))
    ? searchParams.get("roundStatus")
    : "";

  const interviewDateFilter = searchParams.get("date") || "";

  const assignedInterviewerFilter =
    searchParams.get("assignedInterviewer") || "";

  const hasScheduleFilters = Boolean(
    roundStatusFilter ||
    interviewDateFilter ||
    assignedInterviewerFilter
  );

  // ==========================================
  // INTERVIEWER DIRECTORY STATE
  // ==========================================

  const [interviewers, setInterviewers] = useState([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("interviewer") || ""
  );

  const [statusFilter, setStatusFilter] = useState("All");

  // ==========================================
  // MODAL AND MENU STATE
  // ==========================================

  const [menuOpen, setMenuOpen] = useState(null);

  const [selectedInterviewer, setSelectedInterviewer] =
    useState(null);

  const [showDetails, setShowDetails] = useState(false);

  // ==========================================
  // INTERVIEW SCHEDULE STATE
  // ==========================================

  const [scheduleData, setScheduleData] =
    useState(EMPTY_SCHEDULE);

  const scheduleLoading =
    hasScheduleFilters &&
    !scheduleData.loaded &&
    !scheduleData.error;

  const scheduleError = scheduleData.error;

  // ==========================================
  // FETCH INTERVIEWERS FROM BACKEND
  // ==========================================

  const fetchInterviewers = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const token = localStorage.getItem("access_token");

      if (!token) {
        throw new Error(
          "Your session has expired. Please log in again."
        );
      }

      const response = await fetch(
        `${API_BASE_URL}/hr/interviewers`,
        {
          method: "GET",
          headers: getAuthHeaders(),
        }
      );

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error(
            "Unauthorized. Please log in again using your HR account."
          );
        }

        if (response.status === 403) {
          throw new Error(
            "You do not have permission to view the interviewer directory."
          );
        }

        throw new Error(
          data?.detail || "Unable to load interviewers."
        );
      }

      if (!Array.isArray(data)) {
        throw new Error(
          "Unexpected response received from the server."
        );
      }

      const mappedInterviewers = data.map(mapInterviewer);

      setInterviewers(mappedInterviewers);
    } catch (err) {
      console.error("Interviewer fetch error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading interviewers."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchInterviewers();
  }, []);

  // ==========================================
  // FETCH INTERVIEW ALLOCATIONS
  // ==========================================

  useEffect(() => {
    if (!hasScheduleFilters) return undefined;

    let active = true;

    setScheduleData(EMPTY_SCHEDULE);

    Promise.all(
      [1, 2, 3, 4, 5, 6].map((jobId) =>
        getInterviews(jobId)
      )
    )
      .then((results) => {
        if (active) {
          setScheduleData({
            records: results.flat(),
            loaded: true,
            error: "",
          });
        }
      })
      .catch((err) => {
        if (active) {
          setScheduleData({
            records: [],
            loaded: false,
            error:
              err instanceof Error
                ? err.message
                : "Interview allocations could not be loaded.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [
    hasScheduleFilters,
    roundStatusFilter,
    interviewDateFilter,
    assignedInterviewerFilter,
  ]);

  // ==========================================
  // STATISTICS
  // ==========================================

  const totalInterviewers = interviewers.length;

  // Availability and workload are not stored in the
  // current backend model, so do not invent these values.

  // ==========================================
  // SEARCH AND FILTER
  // ==========================================

  const filteredInterviewers = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return interviewers.filter((interviewer) => {
      const matchesSearch =
        interviewer.name.toLowerCase().includes(search) ||
        interviewer.email.toLowerCase().includes(search) ||
        interviewer.phone.toLowerCase().includes(search) ||
        interviewer.expertise.toLowerCase().includes(search) ||
        interviewer.department.toLowerCase().includes(search) ||
        interviewer.location.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" ||
        (
          statusFilter === "Profile Complete" &&
          Boolean(
            interviewer.phone &&
            interviewer.expertise &&
            interviewer.department &&
            interviewer.experience &&
            interviewer.location
          )
        ) ||
        (
          statusFilter === "Profile Incomplete" &&
          !(
            interviewer.phone &&
            interviewer.expertise &&
            interviewer.department &&
            interviewer.experience &&
            interviewer.location
          )
        );

      return matchesSearch && matchesStatus;
    });
  }, [interviewers, searchTerm, statusFilter]);

  // ==========================================
  // FILTERED INTERVIEW SCHEDULE
  // ==========================================

  const filteredScheduleRecords = useMemo(
    () =>
      scheduleData.records
        .flatMap((candidate) =>
          (candidate.rounds || []).map((round) => ({
            ...round,
            candidateName: candidate.candidateName,
            jobId: candidate.jobId,
            interviewerName:
              candidate.assignedInterviewer?.name ||
              "Unassigned",
          }))
        )
        .filter(
          (round) =>
            (!roundStatusFilter ||
              round.status === roundStatusFilter) &&
            (!interviewDateFilter ||
              round.date === interviewDateFilter) &&
            (!assignedInterviewerFilter ||
              round.interviewerName === assignedInterviewerFilter)
        )
        .sort((left, right) =>
          `${left.date}${left.time}`.localeCompare(
            `${right.date}${right.time}`
          )
        ),
    [
      scheduleData.records,
      roundStatusFilter,
      interviewDateFilter,
      assignedInterviewerFilter,
    ]
  );

  // ==========================================
  // PROFILE ACTIONS
  // ==========================================

  const viewDetails = (interviewer) => {
    setSelectedInterviewer(interviewer);
    setShowDetails(true);
    setMenuOpen(null);
  };

  const closeDetails = () => {
    setShowDetails(false);
    setSelectedInterviewer(null);
  };

  // ==========================================
  // STATUS HELPERS
  // ==========================================

  const getStatusClass = (status) => {
    if (status === "Available") return "available";
    if (status === "Busy") return "busy";
    if (status === "Unavailable") return "unavailable";

    return "unavailable";
  };

  const getRoundStatusClass = (status) =>
    (status || "").toLowerCase();

  const getInitials = (name) =>
    (name || "I")
      .split(" ")
      .filter(Boolean)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  const getProfileCompletion = (interviewer) => {
    const fields = [
      interviewer.phone,
      interviewer.expertise,
      interviewer.experience,
      interviewer.department,
      interviewer.location,
    ];

    const completed = fields.filter(Boolean).length;

    return completed === fields.length;
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="im-page">

      {/* PAGE HEADING */}

      <PageHeader
        eyebrow="HR MANAGEMENT"
        title="Interviewer Management"
        description="Manage your interview panel, professional profiles and interview allocations."
        action={
          <button
            className="im-primary-btn"
            onClick={() => fetchInterviewers(true)}
            disabled={loading || refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "im-refreshing" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh Directory"}
          </button>
        }
        className="im-page-header"
      />

      {/* INTERVIEW ALLOCATIONS */}

      {hasScheduleFilters && (
        <section
          className="im-schedule-results"
          aria-live="polite"
        >
          <div className="im-section-heading">
            <div>
              <h2>Interview Allocations</h2>

              <p>
                {roundStatusFilter &&
                  `${roundStatusFilter} rounds`}

                {interviewDateFilter &&
                  ` on ${interviewDateFilter}`}

                {assignedInterviewerFilter &&
                  ` assigned to ${assignedInterviewerFilter}`}
              </p>
            </div>

            {!scheduleLoading && !scheduleError && (
              <span className="im-count-badge">
                {filteredScheduleRecords.length} Rounds
              </span>
            )}
          </div>

          {scheduleLoading ? (
            <p className="im-schedule-empty">
              Loading interview allocations...
            </p>
          ) : scheduleError ? (
            <p className="im-schedule-empty" role="alert">
              Interview allocations unavailable: {scheduleError}
            </p>
          ) : filteredScheduleRecords.length > 0 ? (
            <div className="im-schedule-list">
              {filteredScheduleRecords.map((round) => (
                <div
                  className="im-schedule-row"
                  key={round.id}
                >
                  <div>
                    <strong>{round.candidateName}</strong>

                    <span>
                      {JOB_TITLES[round.jobId] ||
                        `Job ${round.jobId}`}
                      {" · "}
                      {round.round}
                    </span>
                  </div>

                  <span>{round.interviewerName}</span>

                  <span>
                    {round.date || "Date not set"}
                    {round.time ? ` · ${round.time}` : ""}
                  </span>

                  <span
                    className={`im-status ${getRoundStatusClass(
                      round.status
                    )}`}
                  >
                    {round.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="im-schedule-empty">
              No interview allocations match these filters.
            </p>
          )}
        </section>
      )}

      {/* STATISTICS */}

      <InteractiveSection className="im-stats-grid">

        <div className="im-stat-card">
          <div className="im-stat-top">
            <div className="im-stat-icon wine">
              <Users size={21} />
            </div>

            <span className="im-stat-label">
              Total Interviewers
            </span>
          </div>

          <h2>{loading ? "..." : totalInterviewers}</h2>

          <p>Registered interview panel members</p>
        </div>

        <div className="im-stat-card">
          <div className="im-stat-top">
            <div className="im-stat-icon green">
              <UserCheck size={21} />
            </div>

            <span className="im-stat-label">
              Availability
            </span>
          </div>

          <h2>—</h2>

          <p>Availability tracking not configured</p>
        </div>

        <div className="im-stat-card">
          <div className="im-stat-top">
            <div className="im-stat-icon gold">
              <Clock3 size={21} />
            </div>

            <span className="im-stat-label">
              Currently Busy
            </span>
          </div>

          <h2>—</h2>

          <p>Requires interview allocation data</p>
        </div>

        <div className="im-stat-card">
          <div className="im-stat-top">
            <div className="im-stat-icon purple">
              <CalendarDays size={21} />
            </div>

            <span className="im-stat-label">
              Assigned Interviews
            </span>
          </div>

          <h2>—</h2>

          <p>Workload tracking not connected</p>
        </div>

      </InteractiveSection>

      {/* INTERVIEWER DIRECTORY */}

      <div className="im-directory-section">

        <div className="im-section-heading">
          <div>
            <h2>Interviewer Directory</h2>

            <p>
              Registered interviewer accounts from the Talentrix database.
            </p>
          </div>

          <span className="im-count-badge">
            {filteredInterviewers.length} Interviewers
          </span>
        </div>

        {/* SEARCH AND FILTER */}

        <div className="im-toolbar">

          <div className="im-search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search by name, expertise or department..."
              value={searchTerm}
              onChange={(e) =>
                setSearchTerm(e.target.value)
              }
            />
          </div>

          <div className="im-filter-box">
            <Filter size={17} />

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value)
              }
            >
              <option value="All">All Profiles</option>
              <option value="Profile Complete">
                Profile Complete
              </option>
              <option value="Profile Incomplete">
                Profile Incomplete
              </option>
            </select>

            <ChevronDown size={15} />
          </div>

        </div>

        {/* LOADING STATE */}

        {loading ? (
          <div className="im-empty-state">
            <div className="im-empty-icon">
              <RefreshCw size={28} />
            </div>

            <h3>Loading Interviewers</h3>

            <p>
              Fetching registered interviewer accounts...
            </p>
          </div>
        ) : error ? (

          /* ERROR STATE */

          <div className="im-empty-state">
            <div className="im-empty-icon">
              <CircleAlert size={28} />
            </div>

            <h3>Unable to Load Interviewers</h3>

            <p>{error}</p>

            <button
              className="im-secondary-btn"
              onClick={() => fetchInterviewers()}
            >
              Try Again
            </button>
          </div>

        ) : filteredInterviewers.length > 0 ? (

          /* INTERVIEWER CARDS */

          <div className="im-interviewer-grid">

            {filteredInterviewers.map((interviewer) => (
              <div
                className="im-interviewer-card"
                key={interviewer.id}
              >

                <div className="im-card-header">

                  <div className="im-profile">
                    <div className="im-avatar">
                      {getInitials(interviewer.name)}
                    </div>

                    <div className="im-profile-info">
                      <h3>{interviewer.name}</h3>

                      <span>{interviewer.role}</span>
                    </div>
                  </div>

                  

                </div>

                {/* CONTACT DETAILS */}

                <div className="im-card-contact">
                  <p>
                    <Mail size={15} />
                    {interviewer.email}
                  </p>

                  <p>
                    <Phone size={15} />
                    {interviewer.phone || "Phone not added"}
                  </p>
                </div>

                {/* EXPERTISE */}

                <div className="im-expertise">
                  <span>EXPERTISE</span>

                  <p>
                    {interviewer.expertise ||
                      "Not provided yet"}
                  </p>
                </div>

                {/* PROFESSIONAL DETAILS */}

                <div className="im-card-details">
                  <div>
                    <BriefcaseBusiness size={15} />

                    <span>
                      {interviewer.department ||
                        "Department not provided"}
                    </span>
                  </div>

                  <div>
                    <MapPin size={15} />

                    <span>
                      {interviewer.location ||
                        "Location not provided"}
                    </span>
                  </div>
                </div>

                {/* PROFILE FOOTER */}

                <div className="im-card-footer">

                  <div className="im-workload">
                    <Award size={15} />

                    <span>
                      {interviewer.experience ||
                        "Experience not provided"}
                    </span>
                  </div>

                  <span
                    className={`im-status ${
                      getProfileCompletion(interviewer)
                        ? "available"
                        : "unavailable"
                    }`}
                  >
                    {getProfileCompletion(interviewer)
                      ? "Complete"
                      : "Incomplete"}
                  </span>

                </div>

                <button
                  className="im-view-btn"
                  onClick={() =>
                    viewDetails(interviewer)
                  }
                >
                  View Profile
                </button>

              </div>
            ))}

          </div>

        ) : (

          /* EMPTY STATE */

          <div className="im-empty-state">
            <div className="im-empty-icon">
              <Users size={28} />
            </div>

            <h3>
              {interviewers.length === 0
                ? "No Interviewers Registered"
                : "No Interviewers Found"}
            </h3>

            <p>
              {interviewers.length === 0
                ? "Interviewer accounts will appear here after they register using their interviewer login."
                : "Try changing your search or profile filter."}
            </p>

            <button
              className="im-secondary-btn"
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("All");
              }}
            >
              Clear Filters
            </button>
          </div>
        )}

      </div>

      {/* DATABASE INFORMATION NOTE */}

     

      {/* INTERVIEWER DETAILS MODAL */}

      {showDetails && selectedInterviewer && (
        <div
          className="im-modal-overlay"
          onClick={closeDetails}
        >
          <div
            className="im-details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="im-modal-header">
              <div>
                <p className="im-eyebrow">
                  INTERVIEWER PROFILE
                </p>

                <h2>Interviewer Details</h2>
              </div>

              <button
                className="im-close-btn"
                onClick={closeDetails}
              >
                <X size={20} />
              </button>
            </div>

            {/* PROFILE HEADER */}

            <div className="im-details-profile">

              <div className="im-avatar large">
                {getInitials(selectedInterviewer.name)}
              </div>

              <div>
                <h3>{selectedInterviewer.name}</h3>

                <p>{selectedInterviewer.role}</p>

                <span
                  className={`im-status ${
                    getProfileCompletion(selectedInterviewer)
                      ? "available"
                      : "unavailable"
                  }`}
                >
                  {getProfileCompletion(selectedInterviewer)
                    ? "Profile Complete"
                    : "Profile Incomplete"}
                </span>
              </div>

            </div>

            {/* DETAILS GRID */}

            <div className="im-details-grid">

              <div>
                <Mail size={17} />
                <span>Email</span>

                <strong>
                  {selectedInterviewer.email}
                </strong>
              </div>

              <div>
                <Phone size={17} />
                <span>Phone</span>

                <strong>
                  {selectedInterviewer.phone ||
                    "Not provided"}
                </strong>
              </div>

              <div>
                <Award size={17} />
                <span>Expertise</span>

                <strong>
                  {selectedInterviewer.expertise ||
                    "Not provided"}
                </strong>
              </div>

              <div>
                <BriefcaseBusiness size={17} />
                <span>Department</span>

                <strong>
                  {selectedInterviewer.department ||
                    "Not provided"}
                </strong>
              </div>

              <div>
                <Clock3 size={17} />
                <span>Experience</span>

                <strong>
                  {selectedInterviewer.experience ||
                    "Not provided"}
                </strong>
              </div>

              <div>
                <MapPin size={17} />
                <span>Location</span>

                <strong>
                  {selectedInterviewer.location ||
                    "Not provided"}
                </strong>
              </div>

              <div>
                <CalendarClock size={17} />
                <span>Assigned Interviews</span>

                <strong>
                  Not tracked yet
                </strong>
              </div>

            </div>

            <div className="im-modal-actions">
              <button
                className="im-cancel-btn"
                onClick={closeDetails}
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

export default InterviewerManagement;

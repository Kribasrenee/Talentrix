
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BriefcaseBusiness,
  Users,
  CircleCheck,
  Archive,
  Plus,
  Search,
  MapPin,
  Clock3,
  CalendarDays,
  Eye,
  Pencil,
  Trash2,
  X,
  Building2,
  Briefcase,
  ChevronDown,
  Filter,
  ArrowUpRight,
  Sparkles,
  Download,
  Mail,
  UserRound,
  ArrowLeft
} from 'lucide-react';

import "../../styles/JobOpenings.css";
import { PageHeader, InteractiveSection } from "../../components/SharedEffects.jsx";

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

function getAuthHeaders(json = false) {
  const token = localStorage.getItem('access_token');

  return {
    ...(json ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

async function apiRequest(path, options = {}) {
  const isFormData = options.body instanceof FormData;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...getAuthHeaders(Boolean(options.body) && !isFormData),
      ...(options.headers || {})
    }
  });

  const responseText = await response.text();
  let data = null;

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = responseText;
    }
  }

  if (!response.ok) {
    const detail = data?.detail;

    const message = Array.isArray(detail)
      ? detail.map(item => item.msg).join(', ')
      : detail || data?.message || `Request failed (${response.status})`;

    throw new Error(message);
  }

  return data;
}

// Convert optional numeric input into a number or null.
function optionalNumber(value) {
  if (value === '' || value === null || value === undefined) {
    return null;
  }

  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

// Convert backend job response into frontend format.
function backendJobToFrontend(job) {
  let status = 'Draft';

  if (job.publication_status === 'published') {
    status = job.application_status === 'closed' ? 'Closed' : 'Active';
  }

  const postedDate = job.published_at || job.created_at;

  return {
    ...job,

    id: job.id,
    title: job.title,
    department: job.department,
    location: job.location,
    type: job.employment_type,
    workMode: job.work_mode || 'On-site',
    experience: job.experience,
    salary: job.salary || 'Not specified',
    vacancies: job.vacancies || 1,

    applicants: 0,
    shortlisted: 0,

    status,

    posted: postedDate
      ? new Date(postedDate).toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
          year: 'numeric'
        })
      : 'Not published',

    applicationDeadline: job.application_deadline || '',
    recruitmentDeadline: job.recruitment_deadline || '',

    description: job.description || '',
    responsibilities: job.responsibilities || '',
    qualifications: job.qualifications || '',

    skills: Array.isArray(job.skills) ? job.skills : [],

    // Eligibility criteria
    candidateType: job.candidate_type || 'both',

    tenthMinPercentage: job.tenth_min_percentage ?? '',
    twelfthMinPercentage: job.twelfth_min_percentage ?? '',

    ugMinPercentage: job.ug_min_percentage ?? '',
    ugMinCgpa: job.ug_min_cgpa ?? '',

    pgMinPercentage: job.pg_min_percentage ?? '',
    pgMinCgpa: job.pg_min_cgpa ?? '',

    maxActiveBacklogs: job.max_active_backlogs ?? '',
    maxHistoryBacklogs: job.max_history_backlogs ?? '',

    eligibleGraduationYears: Array.isArray(job.eligible_graduation_years)
      ? job.eligible_graduation_years.join(', ')
      : '',

    eligibleDegrees: Array.isArray(job.eligible_degrees)
      ? job.eligible_degrees.join(', ')
      : '',

    minRelevantExperience: job.min_relevant_experience ?? '',
    requiredEducation: job.required_education || '',
    otherEligibility: job.other_eligibility || ''
  };
}

function getJobDepartments(job) {
  return String(job.department || '')
    .split(',')
    .map(department => department.trim())
    .filter(Boolean);
}

// Convert frontend form data into backend request format.
function frontendJobToBackend(form, existingJob = null) {
  const publicationStatus = form.status === 'Draft' ? 'draft' : 'published';
  const applicationStatus = form.status === 'Closed' ? 'closed' : 'open';

  return {
    title: form.title.trim(),
    department: form.department.trim(),
    location: form.location.trim(),

    employment_type: form.type,
    work_mode: existingJob?.workMode || (form.type === 'Remote' ? 'Remote' : 'On-site'),

    experience: form.experience.trim(),
    salary: form.salary.trim() || null,
    vacancies: existingJob?.vacancies || 1,

    description: form.description.trim(),
    responsibilities: existingJob?.responsibilities || null,
    qualifications: existingJob?.qualifications || null,

    skills: form.skills
      .split(',')
      .map(skill => skill.trim())
      .filter(Boolean),

    // ======================================
    // JOB ELIGIBILITY CRITERIA
    // ======================================

    candidate_type: form.candidateType,

    tenth_min_percentage: optionalNumber(form.tenthMinPercentage),
    twelfth_min_percentage: optionalNumber(form.twelfthMinPercentage),

    ug_min_percentage: optionalNumber(form.ugMinPercentage),
    ug_min_cgpa: optionalNumber(form.ugMinCgpa),

    pg_min_percentage: optionalNumber(form.pgMinPercentage),
    pg_min_cgpa: optionalNumber(form.pgMinCgpa),

    max_active_backlogs: optionalNumber(form.maxActiveBacklogs),
    max_history_backlogs: optionalNumber(form.maxHistoryBacklogs),

    eligible_graduation_years: form.eligibleGraduationYears
      .split(',')
      .map(year => Number(year.trim()))
      .filter(year => Number.isInteger(year) && year > 0),

    eligible_degrees: form.eligibleDegrees
      .split(',')
      .map(degree => degree.trim())
      .filter(Boolean),

    min_relevant_experience: optionalNumber(form.minRelevantExperience),

    required_education: form.requiredEducation.trim() || null,
    other_eligibility: form.otherEligibility.trim() || null,

    // Dates
    application_deadline: form.applicationDeadline || null,
    recruitment_deadline: form.recruitmentDeadline || null,

    // Job lifecycle
    publication_status: publicationStatus,
    application_status: applicationStatus,
    recruitment_status: existingJob?.recruitment_status || 'in_progress'
  };
}

// Initial form values.
const emptyForm = {
  title: '',
  department: '',
  location: '',
  type: 'Full-time',
  experience: '',
  salary: '',
  description: '',
  skills: '',
  applicationDeadline: '',
  recruitmentDeadline: '',
  status: 'Active',

  // Eligibility
  candidateType: 'both',

  tenthMinPercentage: '',
  twelfthMinPercentage: '',

  ugMinPercentage: '',
  ugMinCgpa: '',

  pgMinPercentage: '',
  pgMinCgpa: '',

  maxActiveBacklogs: '',
  maxHistoryBacklogs: '',

  eligibleGraduationYears: '',
  eligibleDegrees: '',

  minRelevantExperience: '',
  requiredEducation: '',
  otherEligibility: ''
};

// Temporary candidate records for frontend demonstration.
const demoApplicants = [
  {
    id: 1,
    name: 'Aarav Sharma',
    email: 'aarav.sharma@example.com',
    appliedOn: 'Dec 11, 2026',
    skills: ['Python', 'Django', 'SQL'],
    status: 'Shortlisted',
    experience: '2 Years',
    location: 'Chennai'
  },
  {
    id: 2,
    name: 'Priya Nair',
    email: 'priya.nair@example.com',
    appliedOn: 'Dec 12, 2026',
    skills: ['Python', 'FastAPI', 'PostgreSQL'],
    status: 'Shortlisted',
    experience: '3 Years',
    location: 'Bangalore'
  },
  {
    id: 3,
    name: 'Rahul Verma',
    email: 'rahul.verma@example.com',
    appliedOn: 'Dec 13, 2026',
    skills: ['Java', 'Spring Boot', 'SQL'],
    status: 'Under Review',
    experience: '1 Year',
    location: 'Coimbatore'
  },
  {
    id: 4,
    name: 'Meera Krishnan',
    email: 'meera.krishnan@example.com',
    appliedOn: 'Dec 14, 2026',
    skills: ['Python', 'Flask', 'MongoDB'],
    status: 'Interview',
    experience: '2 Years',
    location: 'Chennai'
  },
  {
    id: 5,
    name: 'Karthik Raj',
    email: 'karthik.raj@example.com',
    appliedOn: 'Dec 15, 2026',
    skills: ['Python', 'React', 'MySQL'],
    status: 'Applied',
    experience: 'Fresher',
    location: 'Madurai'
  },
  {
    id: 6,
    name: 'Ananya Iyer',
    email: 'ananya.iyer@example.com',
    appliedOn: 'Dec 16, 2026',
    skills: ['Python', 'AWS', 'Docker'],
    status: 'Rejected',
    experience: '3 Years',
    location: 'Hyderabad'
  }
];

function JobOpenings() {
  const [searchParams] = useSearchParams();

  const initialRole = searchParams.get('role');
  const initialCreate = searchParams.get('create') === 'true';

  const [jobs, setJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [savingJob, setSavingJob] = useState(false);
  const [apiError, setApiError] = useState('');

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [collapsedFilters, setCollapsedFilters] = useState({});

  const [selectedStat, setSelectedStat] = useState(null);

  const [statPulse, setStatPulse] = useState({
    index: -1,
    key: 0,
    x: 0,
    y: 0
  });

  const [animatedStatValues, setAnimatedStatValues] = useState([
    0, 0, 0, 0
  ]);

  // JD document states
  const [jdFile, setJdFile] = useState(null);
  const [uploadingJD, setUploadingJD] = useState(false);
  const [jdError, setJdError] = useState('');

  const [search, setSearch] = useState(searchParams.get('role') || '');

  const [departmentFilters, setDepartmentFilters] = useState([]);
  const [typeFilters, setTypeFilters] = useState([]);

  const initialStage = searchParams.get('stage');

  const [stageFilters, setStageFilters] = useState(
    initialStage && ['applied', 'shortlisted'].includes(initialStage)
      ? [initialStage]
      : []
  );

  const initialStatus = searchParams.get('status');

  const [statusFilters, setStatusFilters] = useState(
    initialStatus && ['Active', 'Closed', 'Draft'].includes(initialStatus)
      ? [initialStatus]
      : []
  );

  const [modal, setModal] = useState(
    initialCreate ? 'create' : null
  );

  const [selectedJob, setSelectedJob] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [errors, setErrors] = useState({});

  const [candidateView, setCandidateView] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  // Close mobile filter panel using Escape.
  useEffect(() => {
    if (!mobileFiltersOpen) return undefined;

    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        setMobileFiltersOpen(false);
      }
    }

    window.addEventListener('keydown', closeOnEscape);

    return () => {
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [mobileFiltersOpen]);

  // Load jobs from backend.
  useEffect(() => {
    let cancelled = false;

    async function loadJobs() {
      setLoadingJobs(true);
      setApiError('');

      try {
        const data = await apiRequest('/hr/jobs');

        if (cancelled) return;

        const loadedJobs = Array.isArray(data)
          ? data.map(backendJobToFrontend)
          : [];

        setJobs(loadedJobs);

        if (initialRole) {
          const matchingJob = loadedJobs.find(
            job => job.title === initialRole
          );

          if (matchingJob) {
            setSelectedJob(matchingJob);

            if (!initialCreate) {
              setModal('view');
            }
          }
        }
      } catch (error) {
        if (!cancelled) {
          setApiError(error.message || 'Unable to load jobs.');

          window.alert(
            `Unable to load job openings: ${error.message}`
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingJobs(false);
        }
      }
    }

    loadJobs();

    return () => {
      cancelled = true;
    };
  }, [initialRole, initialCreate]);

  // Summary cards.
  const stats = useMemo(() => [
    {
      id: 'total',
      title: 'Total Job Openings',
      value: jobs.length,
      note: 'Across all departments',
      icon: BriefcaseBusiness,
      className: 'wine'
    },
    {
      id: 'active',
      title: 'Active Jobs',
      value: jobs.filter(job => job.status === 'Active').length,
      note: 'Currently accepting applications',
      icon: CircleCheck,
      className: 'gold'
    },
    {
      id: 'closed',
      title: 'Closed Jobs',
      value: jobs.filter(job => job.status === 'Closed').length,
      note: 'No longer accepting applications',
      icon: Archive,
      className: 'plum'
    },
    {
      id: 'applicants',
      title: 'Total Applicants',
      value: jobs.reduce(
        (total, job) => total + job.applicants,
        0
      ),
      note: 'Across all job openings',
      icon: Users,
      className: 'soft'
    }
  ], [jobs]);

  useEffect(() => {
    const values = stats.map(stat => stat.value);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const frameId = requestAnimationFrame(() => {
        setAnimatedStatValues(values);
      });

      return () => cancelAnimationFrame(frameId);
    }

    const startedAt = performance.now();
    let frameId;

    function updateValues(now) {
      const progress = Math.min((now - startedAt) / 600, 1);
      const easedProgress = 1 - ((1 - progress) ** 3);

      setAnimatedStatValues(
        values.map(value => Math.round(value * easedProgress))
      );

      if (progress < 1) {
        frameId = requestAnimationFrame(updateValues);
      }
    }

    frameId = requestAnimationFrame(updateValues);

    return () => cancelAnimationFrame(frameId);
  }, [stats]);

  const departmentOptions = useMemo(
    () => [...new Set(jobs.flatMap(getJobDepartments))]
      .map(value => ({
        value,
        count: jobs.filter(
          job => getJobDepartments(job).includes(value)
        ).length
      })),
    [jobs]
  );

  const typeOptions = useMemo(
    () => [...new Set(jobs.map(job => job.type).filter(Boolean))]
      .map(value => ({
        value,
        count: jobs.filter(job => job.type === value).length
      })),
    [jobs]
  );

  const statusOptions = useMemo(
    () => [...new Set(jobs.map(job => job.status).filter(Boolean))]
      .map(value => ({
        value,
        count: jobs.filter(job => job.status === value).length
      })),
    [jobs]
  );

  const stageOptions = useMemo(() => [
    {
      value: 'applied',
      label: 'Applicants',
      count: jobs.filter(job => job.applicants > 0).length
    },
    {
      value: 'shortlisted',
      label: 'Shortlisted',
      count: jobs.filter(job => job.shortlisted > 0).length
    }
  ], [jobs]);

  // Filter jobs.
  const filteredJobs = useMemo(() => {
    const matchingJobs = jobs.filter(job => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        job.title.toLowerCase().includes(searchText) ||
        job.department.toLowerCase().includes(searchText) ||
        job.location.toLowerCase().includes(searchText);

      const matchesDepartment =
        departmentFilters.length === 0 ||
        departmentFilters.some(department =>
          getJobDepartments(job).includes(department)
        );

      const matchesType =
        typeFilters.length === 0 ||
        typeFilters.includes(job.type);

      const matchesStatus =
        statusFilters.length === 0 ||
        statusFilters.includes(job.status);

      const matchesStage =
        stageFilters.length === 0 ||
        (stageFilters.includes('applied') && job.applicants > 0) ||
        (stageFilters.includes('shortlisted') && job.shortlisted > 0);

      return (
        matchesSearch &&
        matchesDepartment &&
        matchesType &&
        matchesStatus &&
        matchesStage
      );
    });

    return selectedStat === 'applicants'
      ? matchingJobs.sort(
          (first, second) => second.applicants - first.applicants
        )
      : matchingJobs;
  }, [
    jobs,
    search,
    departmentFilters,
    typeFilters,
    statusFilters,
    stageFilters,
    selectedStat
  ]);

  const selectedFilterChips = [
    ...departmentFilters.map(value => ({
      category: 'department',
      value,
      label: `Department: ${value}`
    })),

    ...typeFilters.map(value => ({
      category: 'type',
      value,
      label: `Job Type: ${value}`
    })),

    ...stageFilters.map(value => ({
      category: 'stage',
      value,
      label: `Candidate Stage: ${
        stageOptions.find(option => option.value === value)?.label || value
      }`
    })),

    ...statusFilters.map(value => ({
      category: 'status',
      value,
      label: `Status: ${value}`
    })),

    ...(selectedStat === 'applicants'
      ? [{
          category: 'sort',
          value: 'applicants',
          label: 'Sorted: Total Applicants'
        }]
      : []),

    ...(search
      ? [{
          category: 'search',
          value: search,
          label: `Search: ${search}`
        }]
      : [])
  ];

  function clearAllFilters() {
    setDepartmentFilters([]);
    setTypeFilters([]);
    setStageFilters([]);
    setStatusFilters([]);
    setSelectedStat(null);
  }

  function toggleFilter(category, value) {
    const updateFilters = setter => {
      setter(current => current.includes(value)
        ? current.filter(item => item !== value)
        : [...current, value]
      );
    };

    if (category === 'department') updateFilters(setDepartmentFilters);
    if (category === 'type') updateFilters(setTypeFilters);
    if (category === 'stage') updateFilters(setStageFilters);
    if (category === 'status') updateFilters(setStatusFilters);

    setSelectedStat(null);
  }

  function toggleStat(stat, index, event) {
    const bounds = event.currentTarget.getBoundingClientRect();

    const nextStat = selectedStat === stat.id ? null : stat.id;

    const x = event.clientX
      ? event.clientX - bounds.left
      : bounds.width / 2;

    const y = event.clientY
      ? event.clientY - bounds.top
      : bounds.height / 2;

    setStatPulse(current => ({
      index,
      key: current.key + 1,
      x,
      y
    }));

    setSelectedStat(nextStat);

    if (nextStat === 'active') {
      setStatusFilters(['Active']);
    } else if (nextStat === 'closed') {
      setStatusFilters(['Closed']);
    } else if (
      stat.id === 'active' ||
      stat.id === 'closed' ||
      stat.id === 'total' ||
      stat.id === 'applicants'
    ) {
      setStatusFilters([]);
    }
  }

  function followStatCursor(event) {
    const bounds = event.currentTarget.getBoundingClientRect();

    event.currentTarget.style.setProperty(
      '--pointer-x',
      `${event.clientX - bounds.left}px`
    );

    event.currentTarget.style.setProperty(
      '--pointer-y',
      `${event.clientY - bounds.top}px`
    );
  }

  function removeFilterChip(chip) {
    if (chip.category === 'sort') {
      setSelectedStat(null);
      return;
    }

    if (chip.category === 'search') {
      setSearch('');
      return;
    }

    toggleFilter(chip.category, chip.value);
  }

  function renderFilterSection(title, category, options) {
    const isCollapsed = Boolean(collapsedFilters[category]);

    const selectedValues = {
      department: departmentFilters,
      type: typeFilters,
      stage: stageFilters,
      status: statusFilters
    }[category];

    return (
      <section className="hr-jobs-filter-section" key={category}>
        <button
          type="button"
          className="hr-jobs-filter-section-toggle"
          aria-expanded={!isCollapsed}
          onClick={() => setCollapsedFilters(current => ({
            ...current,
            [category]: !current[category]
          }))}
        >
          <span>{title}</span>
          <ChevronDown size={17} />
        </button>

        {!isCollapsed && (
          <div
            className="hr-jobs-filter-options"
            aria-hidden={isCollapsed}
            inert={isCollapsed}
          >
            <div className="hr-jobs-filter-options-inner">
              {options.length > 0 ? options.map(option => (
                <label
                  className="hr-jobs-filter-option"
                  key={option.value}
                >
                  <input
                    type="checkbox"
                    checked={selectedValues.includes(option.value)}
                    onChange={() => toggleFilter(category, option.value)}
                  />

                  <span>{option.label || option.value}</span>

                  <span className="hr-jobs-filter-option-count">
                    ({option.count})
                  </span>
                </label>
              )) : (
                <p className="hr-jobs-filter-no-options">
                  No options available
                </p>
              )}
            </div>
          </div>
        )}
      </section>
    );
  }

  // Open create modal.
  function openCreateModal() {
    setForm(emptyForm);
    setErrors({});
    setSelectedJob(null);
    setJdFile(null);
    setJdError('');
    setModal('create');
  }

  // Open edit modal and populate existing values.
  function openEditModal(job) {
    setSelectedJob(job);

    setForm({
      title: job.title || '',
      department: job.department || '',
      location: job.location || '',
      type: job.type || 'Full-time',
      experience: job.experience || '',
      salary: job.salary === 'Not specified' ? '' : job.salary || '',
      description: job.description || '',
      skills: (job.skills || []).join(', '),
      applicationDeadline: job.applicationDeadline || '',
      recruitmentDeadline: job.recruitmentDeadline || '',
      status: job.status || 'Active',

      // Eligibility criteria
      candidateType: job.candidateType || 'both',

      tenthMinPercentage: job.tenthMinPercentage ?? '',
      twelfthMinPercentage: job.twelfthMinPercentage ?? '',

      ugMinPercentage: job.ugMinPercentage ?? '',
      ugMinCgpa: job.ugMinCgpa ?? '',

      pgMinPercentage: job.pgMinPercentage ?? '',
      pgMinCgpa: job.pgMinCgpa ?? '',

      maxActiveBacklogs: job.maxActiveBacklogs ?? '',
      maxHistoryBacklogs: job.maxHistoryBacklogs ?? '',

      eligibleGraduationYears: job.eligibleGraduationYears || '',
      eligibleDegrees: job.eligibleDegrees || '',

      minRelevantExperience: job.minRelevantExperience ?? '',
      requiredEducation: job.requiredEducation || '',
      otherEligibility: job.otherEligibility || ''
    });

    setErrors({});
    setJdFile(null);
    setJdError('');
    setModal('edit');
  }

  // Open view modal.
  function openViewModal(job) {
    setSelectedJob(job);
    setJdFile(null);
    setJdError('');
    setModal('view');
  }

  function closeModal() {
    setModal(null);
    setSelectedJob(null);
    setErrors({});
    setCandidateView(null);
    setSelectedCandidate(null);
    setJdFile(null);
    setJdError('');
  }

  // Generic form handler.
  function handleChange(event) {
    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));

    if (errors[name]) {
      setErrors(previous => ({
        ...previous,
        [name]: ''
      }));
    }

    if (name === 'description' && value.trim()) {
      setErrors(previous => ({
        ...previous,
        description: ''
      }));
    }
  }

  // Validate uploaded JD document.
  function validateJdFile(file) {
    if (!file) return '';

    const extension = file.name.toLowerCase().split('.').pop();

    if (!['pdf', 'docx'].includes(extension)) {
      return 'Only PDF and DOCX files are allowed.';
    }

    if (file.size > 10 * 1024 * 1024) {
      return 'File size must not exceed 10 MB.';
    }

    return '';
  }

  // Validate form.
  function validateForm() {
    const newErrors = {};

    if (!form.title.trim()) {
      newErrors.title = 'Job title is required.';
    }

    if (!form.department.trim()) {
      newErrors.department = 'Department is required.';
    }

    if (!form.location.trim()) {
      newErrors.location = 'Location is required.';
    }

    if (!form.experience.trim()) {
      newErrors.experience = 'Experience is required.';
    }

    if (
      !form.description.trim() &&
      !jdFile &&
      !selectedJob?.jd_file_name
    ) {
      newErrors.description =
        'Enter a job description or upload a JD document.';
    }

    if (!form.applicationDeadline) {
      newErrors.applicationDeadline =
        'Application deadline is required.';
    }

    if (!form.recruitmentDeadline) {
      newErrors.recruitmentDeadline =
        'Recruitment deadline is required.';
    }

    if (
      form.applicationDeadline &&
      form.recruitmentDeadline &&
      form.recruitmentDeadline < form.applicationDeadline
    ) {
      newErrors.recruitmentDeadline =
        'Recruitment deadline must be on or after the application deadline.';
    }

    const fileError = validateJdFile(jdFile);

    if (fileError) {
      newErrors.description = fileError;
    }

    // Validate percentage values.
    const percentageFields = [
      ['tenthMinPercentage', '10th percentage'],
      ['twelfthMinPercentage', '12th percentage'],
      ['ugMinPercentage', 'UG percentage'],
      ['pgMinPercentage', 'PG percentage']
    ];

    percentageFields.forEach(([field, label]) => {
      const value = form[field];

      if (value !== '' && (
        !Number.isFinite(Number(value)) ||
        Number(value) < 0 ||
        Number(value) > 100
      )) {
        newErrors[field] = `${label} must be between 0 and 100.`;
      }
    });

    // Validate CGPA values.
    ['ugMinCgpa', 'pgMinCgpa'].forEach(field => {
      const value = form[field];

      if (value !== '' && (
        !Number.isFinite(Number(value)) ||
        Number(value) < 0
      )) {
        newErrors[field] = 'Enter a valid CGPA.';
      }
    });

    // Validate backlog values.
    ['maxActiveBacklogs', 'maxHistoryBacklogs'].forEach(field => {
      const value = form[field];

      if (value !== '' && (
        !Number.isInteger(Number(value)) ||
        Number(value) < 0
      )) {
        newErrors[field] = 'Enter a valid whole number.';
      }
    });

    if (
      form.minRelevantExperience !== '' &&
      (
        !Number.isFinite(Number(form.minRelevantExperience)) ||
        Number(form.minRelevantExperience) < 0
      )
    ) {
      newErrors.minRelevantExperience =
        'Enter valid relevant experience.';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  // Upload a JD document using the saved job ID.
  async function uploadJDDocument(jobId, file) {
    const fileError = validateJdFile(file);

    if (fileError) {
      throw new Error(fileError);
    }

    const body = new FormData();
    body.append('file', file);

    const updated = await apiRequest(`/hr/jobs/${jobId}/jd`, {
      method: 'POST',
      body
    });

    return backendJobToFrontend(updated);
  }

  // Create or update job.
  async function handleSubmit(event) {
    event.preventDefault();

    if (!validateForm()) return;

    const payload = frontendJobToBackend(
      form,
      modal === 'edit' ? selectedJob : null
    );

    setSavingJob(true);
    setApiError('');

    try {
      let savedJob;

      if (modal === 'create') {
        const created = await apiRequest('/hr/jobs', {
          method: 'POST',
          body: JSON.stringify(payload)
        });

        savedJob = backendJobToFrontend(created);
      } else if (modal === 'edit' && selectedJob) {
        const updated = await apiRequest(
          `/hr/jobs/${selectedJob.id}`,
          {
            method: 'PUT',
            body: JSON.stringify(payload)
          }
        );

        savedJob = backendJobToFrontend(updated);
      }

      if (!savedJob) {
        throw new Error('Unable to save job details.');
      }

      // Upload selected JD after saving job.
      if (jdFile) {
        try {
          savedJob = await uploadJDDocument(savedJob.id, jdFile);
        } catch (uploadError) {
          setJobs(previous => {
            const exists = previous.some(
              item => item.id === savedJob.id
            );

            return exists
              ? previous.map(item =>
                  item.id === savedJob.id ? savedJob : item
                )
              : [savedJob, ...previous];
          });

          window.alert(
            `Job saved successfully, but JD upload failed: ${uploadError.message}\n\nYou can upload the document later from View Details.`
          );

          closeModal();
          return;
        }
      }

      setJobs(previous => {
        const exists = previous.some(
          item => item.id === savedJob.id
        );

        return exists
          ? previous.map(item =>
              item.id === savedJob.id ? savedJob : item
            )
          : [savedJob, ...previous];
      });

      closeModal();
    } catch (error) {
      setApiError(error.message || 'Unable to save the job.');

      window.alert(
        `Unable to save job: ${error.message}`
      );
    } finally {
      setSavingJob(false);
    }
  }

  // Delete a job.
  async function handleDelete(job) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${job.title}"?`
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/hr/jobs/${job.id}`, {
        method: 'DELETE'
      });

      setJobs(previous =>
        previous.filter(item => item.id !== job.id)
      );

      if (selectedJob?.id === job.id) {
        closeModal();
      }
    } catch (error) {
      window.alert(
        `Unable to delete job: ${error.message}`
      );
    }
  }

  // Update job status.
  async function handleStatusChange(job, status) {
    const updates = status === 'Active'
      ? {
          publication_status: 'published',
          application_status: 'open'
        }
      : status === 'Closed'
        ? {
            publication_status: 'published',
            application_status: 'closed'
          }
        : {
            publication_status: 'draft'
          };

    try {
      const updated = await apiRequest(
        `/hr/jobs/${job.id}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify(updates)
        }
      );

      const mapped = backendJobToFrontend(updated);

      setJobs(previous =>
        previous.map(item =>
          item.id === mapped.id ? mapped : item
        )
      );

      setSelectedJob(previous =>
        previous?.id === mapped.id ? mapped : previous
      );
    } catch (error) {
      window.alert(
        `Unable to update job status: ${error.message}`
      );
    }
  }

  // Upload or replace JD document from View Details.
  async function handleJDUpload(job) {
    if (!jdFile) {
      setJdError('Please choose a PDF or DOCX file.');
      return;
    }

    const fileError = validateJdFile(jdFile);

    if (fileError) {
      setJdError(fileError);
      return;
    }

    setUploadingJD(true);
    setJdError('');

    try {
      const mapped = await uploadJDDocument(job.id, jdFile);

      setJobs(previous =>
        previous.map(item =>
          item.id === mapped.id ? mapped : item
        )
      );

      setSelectedJob(mapped);
      setJdFile(null);

      window.alert('Job description uploaded successfully.');
    } catch (error) {
      setJdError(
        error.message || 'Unable to upload JD document.'
      );
    } finally {
      setUploadingJD(false);
    }
  }

  // Open signed Supabase document URL.
  async function handleViewJD(job) {
    const newTab = window.open('about:blank', '_blank');

    try {
      const result = await apiRequest(`/hr/jobs/${job.id}/jd`);

      if (!result?.file_url) {
        throw new Error('Document link was not returned.');
      }

      if (newTab) {
        newTab.location.href = result.file_url;
      } else {
        const link = document.createElement('a');

        link.href = result.file_url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';

        document.body.appendChild(link);
        link.click();
        link.remove();
      }
    } catch (error) {
      if (newTab) newTab.close();

      window.alert(
        `Unable to open JD document: ${error.message}`
      );
    }
  }

  function openCandidateList(type) {
    setCandidateView(type);
    setSelectedCandidate(null);
    setModal(type);
  }

  // Export candidates to CSV.
  function exportCandidates() {
    const rows = candidateView === 'shortlisted'
      ? demoApplicants.filter(
          candidate => candidate.status === 'Shortlisted'
        )
      : demoApplicants;

    const columns = [
      'Candidate Name',
      'Email',
      'Applied On',
      'Experience',
      'Location',
      'Skills',
      'Recruitment Status'
    ];

    const escapeCsv = value => {
      const safeValue = String(value ?? '').replace(
        /^[=+@-]/,
        "'$&"
      );

      return `"${safeValue.replace(/"/g, '""')}"`;
    };

    const csv = [
      columns.map(escapeCsv).join(','),

      ...rows.map(candidate => [
        candidate.name,
        candidate.email,
        candidate.appliedOn,
        candidate.experience,
        candidate.location,
        candidate.skills.join(', '),
        candidate.status
      ].map(escapeCsv).join(','))
    ].join('\n');

    const blob = new Blob(
      ['\uFEFF', csv],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;

    link.download =
      `${selectedJob.title.replace(/[^a-z0-9]+/gi, '_')}_${candidateView}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  }

  function getStatusClass(status) {
    return status.toLowerCase().replace(/\s+/g, '-');
  }

  // Reusable eligibility detail row.
  function renderEligibilityRow(label, value) {
    if (value === null || value === undefined || value === '') {
      return null;
    }

    return (
      <div key={label}>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    );
  }

  const fresherEligibilityRows = selectedJob
    ? [
        ['10th Minimum', selectedJob.tenthMinPercentage != null
          ? `${selectedJob.tenthMinPercentage}%`
          : null],

        ['12th Minimum', selectedJob.twelfthMinPercentage != null
          ? `${selectedJob.twelfthMinPercentage}%`
          : null],

        ['UG Minimum Percentage', selectedJob.ugMinPercentage != null
          ? `${selectedJob.ugMinPercentage}%`
          : null],

        ['UG Minimum CGPA', selectedJob.ugMinCgpa],

        ['PG Minimum Percentage', selectedJob.pgMinPercentage != null
          ? `${selectedJob.pgMinPercentage}%`
          : null],

        ['PG Minimum CGPA', selectedJob.pgMinCgpa],

        ['Maximum Active Backlogs', selectedJob.maxActiveBacklogs],

        ['Maximum Historical Backlogs', selectedJob.maxHistoryBacklogs],

        ['Eligible Graduation Years', selectedJob.eligibleGraduationYears],

        ['Eligible Degrees', selectedJob.eligibleDegrees]
      ]
    : [];

  return (
    <div className="hr-jobs-page">

      {/* Page heading */}
      <PageHeader
        eyebrow="RECRUITMENT MANAGEMENT"
        title="Job Openings"
        description="Create, organize and manage job opportunities across your organization."
        plainTitle
        action={
          <button
            type="button"
            className="hr-jobs-create-button"
            onClick={openCreateModal}
          >
            <Plus size={18} />
            Create New Job
          </button>
        }
        className="hr-jobs-heading"
      />

      {/* Summary cards */}
      <InteractiveSection
        as="section"
        className="hr-jobs-stats"
        interactive={false}
      >
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <button
              type="button"
              className={`hr-jobs-stat-card${selectedStat === stat.id ? ' is-selected' : ''}`}
              data-stat={stat.id}
              style={{
                '--i': index + 1,
                '--click-x': `${statPulse.x}px`,
                '--click-y': `${statPulse.y}px`
              }}
              onClick={event => toggleStat(stat, index, event)}
              onMouseMove={followStatCursor}
              aria-pressed={selectedStat === stat.id}
              key={stat.title}
            >
              <Icon
                className="hr-jobs-stat-watermark"
                size={112}
                strokeWidth={1.1}
                aria-hidden="true"
              />

              <div className="hr-jobs-stat-top">
                <div className={`hr-jobs-stat-icon ${stat.className}`}>
                  <Icon size={21} />
                </div>

                <ArrowUpRight
                  size={17}
                  className="hr-jobs-stat-arrow"
                />
              </div>

              <p>{stat.title}</p>

              <h2>
                {(animatedStatValues[index] || 0).toLocaleString('en-IN')}
              </h2>

              <span>{stat.note}</span>

              {statPulse.index === index && (
                <span
                  className="hr-jobs-card-ripple"
                  key={statPulse.key}
                  style={{
                    left: statPulse.x,
                    top: statPulse.y
                  }}
                  aria-hidden="true"
                />
              )}

              <span className="hr-jobs-card-border hr-jobs-card-border-top" aria-hidden="true" />
              <span className="hr-jobs-card-border hr-jobs-card-border-right" aria-hidden="true" />
              <span className="hr-jobs-card-border hr-jobs-card-border-bottom" aria-hidden="true" />
              <span className="hr-jobs-card-border hr-jobs-card-border-left" aria-hidden="true" />
            </button>
          );
        })}
      </InteractiveSection>

      <div className="hr-jobs-results-layout">

        {mobileFiltersOpen && (
          <button
            type="button"
            className="hr-jobs-filter-backdrop"
            aria-label="Close filters"
            onClick={() => setMobileFiltersOpen(false)}
          />
        )}

        <aside
          className={`hr-jobs-filter-panel${mobileFiltersOpen ? ' is-open' : ''}`}
          role={mobileFiltersOpen ? 'dialog' : undefined}
          aria-modal={mobileFiltersOpen || undefined}
          aria-label={mobileFiltersOpen ? 'Job filters' : undefined}
        >
          <div className="hr-jobs-filter-panel-header">
            <h2>All Filters</h2>

            <button type="button" onClick={clearAllFilters}>
              Clear all
            </button>

            <button
              type="button"
              className="hr-jobs-filter-close"
              aria-label="Close filters"
              onClick={() => setMobileFiltersOpen(false)}
            >
              <X size={20} />
            </button>
          </div>

          {renderFilterSection(
            'Department',
            'department',
            departmentOptions
          )}

          {renderFilterSection(
            'Job Type',
            'type',
            typeOptions
          )}

          {renderFilterSection(
            'Candidate Stage',
            'stage',
            stageOptions
          )}

          {renderFilterSection(
            'Status',
            'status',
            statusOptions
          )}
        </aside>

        <section className="hr-panel hr-jobs-listing-panel">

          <div className="hr-panel-header hr-jobs-list-header">
            <div>
              <h2>All Job Positions</h2>
              <p>
                Manage your organization's current and previous job openings.
              </p>
            </div>

            <span className="hr-jobs-count">
              {filteredJobs.length} {filteredJobs.length === 1 ? 'Position' : 'Positions'}
            </span>
          </div>

          <div className="hr-jobs-toolbar">
            <div className="hr-jobs-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search job title, department or location..."
                value={search}
                onChange={event => setSearch(event.target.value)}
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  title="Clear search"
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <button
              type="button"
              className="hr-jobs-mobile-filter-button"
              onClick={() => setMobileFiltersOpen(true)}
            >
              <Filter size={17} />
              Filters

              {selectedFilterChips.length > 0 && (
                <span>{selectedFilterChips.length}</span>
              )}
            </button>
          </div>

          {selectedFilterChips.length > 0 && (
            <div
              className="hr-jobs-selected-filters"
              aria-label="Selected filters"
            >
              {selectedFilterChips.map((chip, index) => (
                <button
                  type="button"
                  className="hr-jobs-filter-chip"
                  key={`${chip.category}-${chip.value}-${index}`}
                  onClick={() => removeFilterChip(chip)}
                  aria-label={`Remove ${chip.label}`}
                >
                  {chip.label}
                  <X size={14} />
                </button>
              ))}
            </div>
          )}

          <div className="hr-jobs-list">

            {loadingJobs ? (
              <div className="hr-jobs-empty">
                <h3>Loading job openings...</h3>
              </div>
            ) : apiError && jobs.length === 0 ? (
              <div className="hr-jobs-empty">
                <h3>Unable to load job openings</h3>
                <p>{apiError}</p>
              </div>
            ) : filteredJobs.length > 0 ? (

              filteredJobs.map((job, index) => (
                <article
                  className="hr-job-opening-card"
                  style={{ '--i': index }}
                  key={job.id}
                >
                  <div className="hr-job-opening-main">

                    <div className="hr-job-opening-icon">
                      {job.title?.trim().charAt(0).toUpperCase() || '?'}
                    </div>

                    <div className="hr-job-opening-info">

                      <div className="hr-job-title-line">
                        <h3>{job.title}</h3>

                        <span className={`hr-job-status-badge ${getStatusClass(job.status)}`}>
                          <span />
                          {job.status}
                        </span>
                      </div>

                      <div className="hr-job-opening-meta">

                        {getJobDepartments(job).map(department => (
                          <span key={department}>
                            <Building2 size={14} />
                            {department}
                          </span>
                        ))}

                        <span>
                          <MapPin size={14} />
                          {job.location}
                        </span>

                        <span>
                          <Briefcase size={14} />
                          {job.type}
                        </span>

                        <span>
                          <Clock3 size={14} />
                          {job.experience}
                        </span>

                      </div>
                    </div>

                    <div className="hr-job-opening-applicants">
                      <strong>{job.applicants}</strong>
                      <span>Applicants</span>
                    </div>

                    <div className="hr-job-opening-shortlisted">
                      <strong>{job.shortlisted}</strong>
                      <span>Shortlisted</span>
                    </div>

                    <div className="hr-job-opening-actions">

                      <button
                        type="button"
                        title="View job"
                        aria-label="View job"
                        onClick={() => openViewModal(job)}
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        type="button"
                        title="Edit job"
                        aria-label="Edit job"
                        onClick={() => openEditModal(job)}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        title="Delete job"
                        aria-label="Delete job"
                        className="delete"
                        onClick={() => handleDelete(job)}
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>
                  </div>

                  <div className="hr-job-opening-footer">

                    <span>
                      <CalendarDays size={14} />
                      Posted {job.posted}
                    </span>

                    {job.applicationDeadline && (
                      <span>
                        <CalendarDays size={14} />
                        Apply by {new Date(
                          `${job.applicationDeadline}T00:00:00`
                        ).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </span>
                    )}

                    <div className="hr-job-opening-footer-right">
                      <span>{job.salary}</span>
                    </div>

                  </div>
                </article>
              ))

            ) : (
              <div className="hr-jobs-empty">

                <div>
                  <Search size={28} />
                </div>

                <h3>No job openings found</h3>

                <p>
                  Try adjusting your search or filters to find what you're looking for.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    clearAllFilters();
                  }}
                >
                  Clear all filters
                </button>

              </div>
            )}

          </div>

          <div className="hr-jobs-list-footer">
            <span>
              Showing {filteredJobs.length} of {jobs.length} job positions
            </span>

            <button type="button" onClick={openCreateModal}>
              <Plus size={15} />
              Add another job
            </button>
          </div>

        </section>
      </div>

      {/* ======================================
          CREATE / EDIT JOB MODAL
      ====================================== */}

      {(modal === 'create' || modal === 'edit') && (
        <div
          className="hr-jobs-modal-overlay"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="hr-jobs-modal hr-jobs-form-modal">

            <div className="hr-jobs-modal-header">
              <div>
                <span>
                  {modal === 'create'
                    ? 'NEW OPPORTUNITY'
                    : 'UPDATE OPPORTUNITY'}
                </span>

                <h2>
                  {modal === 'create'
                    ? 'Create Job Opening'
                    : 'Edit Job Opening'}
                </h2>

                <p>
                  {modal === 'create'
                    ? 'Add the details of the new position.'
                    : 'Update the details of this job position.'}
                </p>
              </div>

              <button type="button" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate>

              <div className="hr-jobs-form-grid">

                {/* BASIC JOB INFORMATION */}

                <div className="hr-jobs-form-field full">
                  <label>Job Title <span>*</span></label>

                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="e.g. Software Developer"
                  />

                  {errors.title && <small>{errors.title}</small>}
                </div>

                <div className="hr-jobs-form-field">
                  <label>Department <span>*</span></label>

                  <input
                    name="department"
                    value={form.department}
                    onChange={handleChange}
                    placeholder="e.g. Engineering"
                  />

                  {errors.department && <small>{errors.department}</small>}
                </div>

                <div className="hr-jobs-form-field">
                  <label>Location <span>*</span></label>

                  <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="e.g. Chennai, India"
                  />

                  {errors.location && <small>{errors.location}</small>}
                </div>

                <div className="hr-jobs-form-field">
                  <label>Employment Type</label>

                  <select
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                  >
                    <option>Full-time</option>
                    <option>Part-time</option>
                    <option>Internship</option>
                    <option>Remote</option>
                    <option>Contract</option>
                  </select>
                </div>

                <div className="hr-jobs-form-field">
                  <label>Experience Required <span>*</span></label>

                  <input
                    name="experience"
                    value={form.experience}
                    onChange={handleChange}
                    placeholder="e.g. 1-3 Years / Fresher"
                  />

                  {errors.experience && <small>{errors.experience}</small>}
                </div>

                <div className="hr-jobs-form-field full">
                  <label>Salary Range</label>

                  <input
                    name="salary"
                    value={form.salary}
                    onChange={handleChange}
                    placeholder="e.g. ₹4L - ₹7L per annum"
                  />
                </div>

                {/* DEADLINES */}

                <div className="hr-jobs-form-field">
                  <label>Application Deadline</label>

                  <input
                    type="date"
                    name="applicationDeadline"
                    value={form.applicationDeadline}
                    onChange={handleChange}
                  />

                  <span className="hr-jobs-field-hint">
                    Last date for candidates to apply.
                  </span>

                  {errors.applicationDeadline && (
                    <small>{errors.applicationDeadline}</small>
                  )}
                </div>

                <div className="hr-jobs-form-field">
                  <label>Overall Recruitment Deadline</label>

                  <input
                    type="date"
                    name="recruitmentDeadline"
                    value={form.recruitmentDeadline}
                    min={form.applicationDeadline || undefined}
                    onChange={handleChange}
                  />

                  <span className="hr-jobs-field-hint">
                    Target date to complete interviews and final selection.
                  </span>

                  {errors.recruitmentDeadline && (
                    <small>{errors.recruitmentDeadline}</small>
                  )}
                </div>

                <div className="hr-jobs-form-field">
                  <label>Job Status</label>

                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option value="Active">Active</option>
                    <option value="Draft">Draft</option>
                    <option value="Closed">Closed</option>
                  </select>

                  <span className="hr-jobs-field-hint">
                    Choose whether this job is published, saved as a draft or closed.
                  </span>
                </div>

                {/* REQUIRED SKILLS */}

                <div className="hr-jobs-form-field full">
                  <label>Required Skills</label>

                  <input
                    name="skills"
                    value={form.skills}
                    onChange={handleChange}
                    placeholder="Python, React, SQL (separate with commas)"
                  />

                  <span className="hr-jobs-field-hint">
                    Enter skills separated by commas.
                  </span>
                </div>

                {/* ======================================
                    JOB ELIGIBILITY CRITERIA
                ====================================== */}

                <div className="hr-jobs-form-field full hr-eligibility-heading">
                  <h3>Candidate Eligibility Criteria</h3>

                  <span>
                    Define the academic and professional requirements candidates must meet.
                  </span>
                </div>

                <div className="hr-jobs-form-field full">
                  <label>Eligible Candidate Type <span>*</span></label>

                  <select
                    name="candidateType"
                    value={form.candidateType}
                    onChange={handleChange}
                  >
                    <option value="fresher">Freshers Only</option>
                    <option value="experienced">Experienced Candidates Only</option>
                    <option value="both">Both Freshers and Experienced</option>
                  </select>

                  <span className="hr-jobs-field-hint">
                    Choose which category of candidates can apply for this position.
                  </span>
                </div>

                {/* FRESHER ELIGIBILITY */}

                {(form.candidateType === 'fresher' ||
                  form.candidateType === 'both') && (
                  <>
                    <div className="hr-jobs-form-field full hr-eligibility-subheading">
                      <h4>Fresher Eligibility</h4>

                      <span>
                        Academic performance and graduation requirements.
                      </span>
                    </div>

                    <div className="hr-jobs-form-field">
                      <label>10th Minimum Percentage (%)</label>

                      <input
                        type="number"
                        name="tenthMinPercentage"
                        min="0"
                        max="100"
                        step="0.01"
                        value={form.tenthMinPercentage}
                        onChange={handleChange}
                        placeholder="e.g. 60"
                      />

                      {errors.tenthMinPercentage && (
                        <small>{errors.tenthMinPercentage}</small>
                      )}
                    </div>

                    <div className="hr-jobs-form-field">
                      <label>12th Minimum Percentage (%)</label>

                      <input
                        type="number"
                        name="twelfthMinPercentage"
                        min="0"
                        max="100"
                        step="0.01"
                        value={form.twelfthMinPercentage}
                        onChange={handleChange}
                        placeholder="e.g. 60"
                      />

                      {errors.twelfthMinPercentage && (
                        <small>{errors.twelfthMinPercentage}</small>
                      )}
                    </div>

                    <div className="hr-jobs-form-field">
                      <label>UG Minimum Percentage (%)</label>

                      <input
                        type="number"
                        name="ugMinPercentage"
                        min="0"
                        max="100"
                        step="0.01"
                        value={form.ugMinPercentage}
                        onChange={handleChange}
                        placeholder="e.g. 65"
                      />

                      {errors.ugMinPercentage && (
                        <small>{errors.ugMinPercentage}</small>
                      )}
                    </div>

                    <div className="hr-jobs-form-field">
                      <label>UG Minimum CGPA</label>

                      <input
                        type="number"
                        name="ugMinCgpa"
                        min="0"
                        step="0.01"
                        value={form.ugMinCgpa}
                        onChange={handleChange}
                        placeholder="e.g. 6.5"
                      />

                      {errors.ugMinCgpa && (
                        <small>{errors.ugMinCgpa}</small>
                      )}
                    </div>

                    <div className="hr-jobs-form-field">
                      <label>PG Minimum Percentage (%)</label>

                      <input
                        type="number"
                        name="pgMinPercentage"
                        min="0"
                        max="100"
                        step="0.01"
                        value={form.pgMinPercentage}
                        onChange={handleChange}
                        placeholder="e.g. 60"
                      />

                      {errors.pgMinPercentage && (
                        <small>{errors.pgMinPercentage}</small>
                      )}
                    </div>

                    <div className="hr-jobs-form-field">
                      <label>PG Minimum CGPA</label>

                      <input
                        type="number"
                        name="pgMinCgpa"
                        min="0"
                        step="0.01"
                        value={form.pgMinCgpa}
                        onChange={handleChange}
                        placeholder="e.g. 6.0"
                      />

                      {errors.pgMinCgpa && (
                        <small>{errors.pgMinCgpa}</small>
                      )}
                    </div>

                    <div className="hr-jobs-form-field">
                      <label>Maximum Active Backlogs</label>

                      <input
                        type="number"
                        name="maxActiveBacklogs"
                        min="0"
                        step="1"
                        value={form.maxActiveBacklogs}
                        onChange={handleChange}
                        placeholder="e.g. 0"
                      />

                      {errors.maxActiveBacklogs && (
                        <small>{errors.maxActiveBacklogs}</small>
                      )}
                    </div>

                    <div className="hr-jobs-form-field">
                      <label>Maximum History of Backlogs</label>

                      <input
                        type="number"
                        name="maxHistoryBacklogs"
                        min="0"
                        step="1"
                        value={form.maxHistoryBacklogs}
                        onChange={handleChange}
                        placeholder="e.g. 2"
                      />

                      {errors.maxHistoryBacklogs && (
                        <small>{errors.maxHistoryBacklogs}</small>
                      )}
                    </div>

                    <div className="hr-jobs-form-field full">
                      <label>Eligible Graduation Years</label>

                      <input
                        name="eligibleGraduationYears"
                        value={form.eligibleGraduationYears}
                        onChange={handleChange}
                        placeholder="e.g. 2025, 2026, 2027"
                      />

                      <span className="hr-jobs-field-hint">
                        Enter eligible passing years separated by commas.
                      </span>
                    </div>

                    <div className="hr-jobs-form-field full">
                      <label>Eligible Degrees</label>

                      <input
                        name="eligibleDegrees"
                        value={form.eligibleDegrees}
                        onChange={handleChange}
                        placeholder="e.g. B.Sc IT, BCA, B.E CSE, MCA"
                      />

                      <span className="hr-jobs-field-hint">
                        Enter eligible degrees separated by commas.
                      </span>
                    </div>
                  </>
                )}

                {/* EXPERIENCED ELIGIBILITY */}

                {(form.candidateType === 'experienced' ||
                  form.candidateType === 'both') && (
                  <>
                    <div className="hr-jobs-form-field full hr-eligibility-subheading">
                      <h4>Experienced Candidate Eligibility</h4>

                      <span>
                        Professional experience and educational requirements.
                      </span>
                    </div>

                    <div className="hr-jobs-form-field">
                      <label>Minimum Relevant Experience (Years)</label>

                      <input
                        type="number"
                        name="minRelevantExperience"
                        min="0"
                        step="0.5"
                        value={form.minRelevantExperience}
                        onChange={handleChange}
                        placeholder="e.g. 2"
                      />

                      {errors.minRelevantExperience && (
                        <small>{errors.minRelevantExperience}</small>
                      )}
                    </div>

                    <div className="hr-jobs-form-field full">
                      <label>Required Educational Qualification</label>

                      <input
                        name="requiredEducation"
                        value={form.requiredEducation}
                        onChange={handleChange}
                        placeholder="e.g. Bachelor's degree in Computer Science or related field"
                      />
                    </div>

                    <div className="hr-jobs-form-field full">
                      <label>Other Eligibility Requirements</label>

                      <textarea
                        name="otherEligibility"
                        value={form.otherEligibility}
                        onChange={handleChange}
                        placeholder="e.g. Experience with cloud platforms, relevant certifications, domain knowledge..."
                        rows={3}
                      />
                    </div>
                  </>
                )}

                {/* JOB DESCRIPTION */}

                <div className="hr-jobs-form-field full">
                  <label>Job Description</label>

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Type the role, responsibilities and requirements here..."
                    rows={5}
                  />

                  <span className="hr-jobs-field-hint">
                    You can type the job description above OR attach a document below.
                  </span>

                  <div className="hr-jd-upload-field">
                    <label>Or Upload Job Description</label>

                    <input
                      type="file"
                      accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={event => {
                        const file = event.target.files?.[0] || null;

                        setJdFile(file);
                        setJdError('');

                        if (file) {
                          const fileError = validateJdFile(file);

                          if (fileError) {
                            setErrors(previous => ({
                              ...previous,
                              description: fileError
                            }));
                          } else {
                            setErrors(previous => ({
                              ...previous,
                              description: ''
                            }));
                          }
                        }
                      }}
                    />

                    <span className="hr-jobs-field-hint">
                      Accepted formats: PDF and DOCX. Maximum size: 10 MB.
                    </span>

                    {jdFile && (
                      <div className="hr-jd-selected-file">
                        <span>{jdFile.name}</span>

                        <button
                          type="button"
                          onClick={() => {
                            setJdFile(null);
                            setJdError('');
                          }}
                          title="Remove selected document"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    )}

                    {selectedJob?.jd_file_name && (
                      <span className="hr-jobs-field-hint">
                        Existing document: {selectedJob.jd_file_name}
                      </span>
                    )}
                  </div>

                  {errors.description && (
                    <small>{errors.description}</small>
                  )}

                  {jdError && <small>{jdError}</small>}
                </div>

              </div>

              <div className="hr-jobs-modal-footer">

                <button
                  type="button"
                  className="hr-jobs-cancel-button"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="hr-jobs-save-button"
                  disabled={savingJob}
                >
                  {savingJob
                    ? 'Saving...'
                    : modal === 'create'
                      ? (
                          <>
                            <Plus size={17} />
                            Create Job
                          </>
                        )
                      : (
                          <>
                            <Pencil size={16} />
                            Save Changes
                          </>
                        )}
                </button>

              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================
          VIEW JOB MODAL
      ====================================== */}

      {modal === 'view' && selectedJob && (
        <div
          className="hr-jobs-modal-overlay"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="hr-jobs-modal hr-jobs-view-modal">

            <div className="hr-jobs-modal-header">
              <div>
                <span>JOB OVERVIEW</span>

                <h2>{selectedJob.title}</h2>

                <p>
                  Position details and recruitment information.
                </p>
              </div>

              <button type="button" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>

            <div className="hr-jobs-view-content">

              <div className="hr-jobs-view-status">
                <span className={`hr-job-status-badge ${getStatusClass(selectedJob.status)}`}>
                  <span />
                  {selectedJob.status}
                </span>

                <span>Posted {selectedJob.posted}</span>
              </div>

              {/* Job information */}

              <div className="hr-jobs-view-meta">

                <div>
                  <Building2 size={17} />
                  <span>Department</span>
                  <strong>{selectedJob.department}</strong>
                </div>

                <div>
                  <MapPin size={17} />
                  <span>Location</span>
                  <strong>{selectedJob.location}</strong>
                </div>

                <div>
                  <Briefcase size={17} />
                  <span>Employment Type</span>
                  <strong>{selectedJob.type}</strong>
                </div>

                <div>
                  <Clock3 size={17} />
                  <span>Experience</span>
                  <strong>{selectedJob.experience}</strong>
                </div>

              </div>

              {/* Deadlines */}

              <div className="hr-jobs-view-meta hr-jobs-view-deadlines">

                <div>
                  <CalendarDays size={17} />
                  <span>Application Deadline</span>

                  <strong>
                    {selectedJob.applicationDeadline
                      ? new Date(
                          `${selectedJob.applicationDeadline}T00:00:00`
                        ).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })
                      : 'Not set'}
                  </strong>
                </div>

                <div>
                  <CalendarDays size={17} />
                  <span>Overall Recruitment Deadline</span>

                  <strong>
                    {selectedJob.recruitmentDeadline
                      ? new Date(
                          `${selectedJob.recruitmentDeadline}T00:00:00`
                        ).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })
                      : 'Not set'}
                  </strong>
                </div>

              </div>

              {/* Applicant counts */}

              <div className="hr-jobs-view-numbers">

                <button
                  type="button"
                  onClick={() => openCandidateList('applicants')}
                >
                  <Users size={19} />
                  <strong>{selectedJob.applicants}</strong>
                  <span>Total Applicants</span>

                  <small>
                    View applicant list <ArrowUpRight size={12} />
                  </small>
                </button>

                <button
                  type="button"
                  onClick={() => openCandidateList('shortlisted')}
                >
                  <CircleCheck size={19} />
                  <strong>{selectedJob.shortlisted}</strong>
                  <span>Shortlisted</span>

                  <small>
                    View shortlisted <ArrowUpRight size={12} />
                  </small>
                </button>

              </div>

              {/* Salary */}

              <div className="hr-jobs-view-section">
                <h3>Salary Range</h3>
                <p>{selectedJob.salary}</p>
              </div>

              {/* Description */}

              <div className="hr-jobs-view-section">
                <h3>Job Description</h3>

                <p>
                  {selectedJob.description ||
                    'Job description provided through the attached document.'}
                </p>
              </div>

              {/* JD document */}

              <div className="hr-jobs-view-section">

                <h3>Job Description Document</h3>

                {selectedJob.jd_file_name ? (
                  <div className="hr-jd-document-info">

                    <div>
                      <strong>{selectedJob.jd_file_name}</strong>
                      <span>JD document uploaded</span>
                    </div>

                    <button
                      type="button"
                      className="hr-jobs-save-button"
                      onClick={() => handleViewJD(selectedJob)}
                    >
                      <Download size={16} />
                      View / Download
                    </button>

                  </div>
                ) : (
                  <p>No JD document uploaded yet.</p>
                )}

                <div className="hr-jobs-form-field full">

                  <label>
                    {selectedJob.jd_file_name
                      ? 'Replace JD Document'
                      : 'Upload JD Document'}
                  </label>

                  <input
                    key={jdFile ? jdFile.name : 'empty'}
                    type="file"
                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={event => {
                      setJdFile(event.target.files?.[0] || null);
                      setJdError('');
                    }}
                  />

                  <span className="hr-jobs-field-hint">
                    Accepted formats: PDF and DOCX. Maximum file size: 10 MB.
                  </span>

                  {jdError && <small>{jdError}</small>}

                  <button
                    type="button"
                    className="hr-jobs-save-button"
                    disabled={!jdFile || uploadingJD}
                    onClick={() => handleJDUpload(selectedJob)}
                  >
                    {uploadingJD
                      ? 'Uploading...'
                      : selectedJob.jd_file_name
                        ? 'Replace JD Document'
                        : 'Upload JD Document'}
                  </button>

                </div>
              </div>

              {/* Required skills */}

              <div className="hr-jobs-view-section">
                <h3>Required Skills</h3>

                <div className="hr-jobs-skill-list">
                  {selectedJob.skills.map(skill => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>
              </div>

              {/* ======================================
                  ELIGIBILITY CRITERIA VIEW
              ====================================== */}

              <div className="hr-jobs-view-section hr-eligibility-view">

                <h3>Candidate Eligibility Criteria</h3>

                <div className="hr-eligibility-view-type">
                  <span>Eligible Candidate Type</span>

                  <strong>
                    {selectedJob.candidateType === 'fresher'
                      ? 'Freshers Only'
                      : selectedJob.candidateType === 'experienced'
                        ? 'Experienced Candidates Only'
                        : 'Freshers and Experienced'}
                  </strong>
                </div>

                {/* Fresher criteria */}

                {(selectedJob.candidateType === 'fresher' ||
                  selectedJob.candidateType === 'both') && (
                  <div className="hr-eligibility-view-group">

                    <h4>Fresher Eligibility</h4>

                    <div className="hr-eligibility-view-grid">
                      {fresherEligibilityRows.map(([label, value]) =>
                        renderEligibilityRow(label, value)
                      )}
                    </div>

                    {fresherEligibilityRows.every(
                      ([, value]) =>
                        value === null ||
                        value === undefined ||
                        value === ''
                    ) && (
                      <p>
                        No specific fresher eligibility criteria specified.
                      </p>
                    )}

                  </div>
                )}

                {/* Experienced criteria */}

                {(selectedJob.candidateType === 'experienced' ||
                  selectedJob.candidateType === 'both') && (
                  <div className="hr-eligibility-view-group">

                    <h4>Experienced Candidate Eligibility</h4>

                    <div className="hr-eligibility-view-grid">

                      {renderEligibilityRow(
                        'Minimum Relevant Experience',
                        selectedJob.minRelevantExperience != null
                          ? `${selectedJob.minRelevantExperience} Years`
                          : null
                      )}

                      {renderEligibilityRow(
                        'Required Education',
                        selectedJob.requiredEducation
                      )}

                      {renderEligibilityRow(
                        'Other Requirements',
                        selectedJob.otherEligibility
                      )}

                    </div>

                    {!selectedJob.minRelevantExperience &&
                      !selectedJob.requiredEducation &&
                      !selectedJob.otherEligibility && (
                        <p>
                          No specific experienced candidate criteria specified.
                        </p>
                      )}

                  </div>
                )}

              </div>

              {/* Update status */}

              <div className="hr-jobs-view-section">

                <h3>Update Job Status</h3>

                <select
                  value={selectedJob.status}
                  onChange={event => {
                    const status = event.target.value;
                    handleStatusChange(selectedJob, status);
                  }}
                >
                  <option>Active</option>
                  <option>Closed</option>
                  <option>Draft</option>
                </select>

              </div>

            </div>

            <div className="hr-jobs-modal-footer">

              <button
                type="button"
                className="hr-jobs-cancel-button"
                onClick={closeModal}
              >
                Close
              </button>

              <button
                type="button"
                className="hr-jobs-save-button"
                onClick={() => {
                  import('../../features/interview-progress/openInterviewProgress.jsx')
                    .then(({ openInterviewProgress }) =>
                      openInterviewProgress(selectedJob)
                    )
                    .catch(error => {
                      console.error(
                        'Unable to open Interview Progress.',
                        error
                      );

                      window.alert(
                        'Interview Progress could not be opened. Please try again.'
                      );
                    });
                }}
              >
                <Sparkles size={15} />
                Interview Progress
              </button>

            </div>

          </div>
        </div>
      )}

      {/* ======================================
          APPLICANTS / SHORTLISTED MODAL
      ====================================== */}

      {(modal === 'applicants' || modal === 'shortlisted') &&
        selectedJob && (
          <div
            className="hr-jobs-modal-overlay"
            onMouseDown={event => {
              if (event.target === event.currentTarget) {
                setModal('view');
                setCandidateView(null);
                setSelectedCandidate(null);
              }
            }}
          >
            <div className="hr-jobs-modal hr-jobs-candidates-modal">

              <div className="hr-jobs-modal-header">

                <div>
                  <span>
                    {modal === 'applicants'
                      ? 'CANDIDATE APPLICATIONS'
                      : 'SHORTLISTED CANDIDATES'}
                  </span>

                  <h2>
                    {modal === 'applicants'
                      ? 'All Applicants'
                      : 'Shortlisted Candidates'}
                  </h2>

                  <p>
                    {selectedJob.title} · {selectedJob.department}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setModal('view');
                    setCandidateView(null);
                    setSelectedCandidate(null);
                  }}
                >
                  <X size={20} />
                </button>

              </div>

              <div className="hr-jobs-candidates-content">

                <div className="hr-jobs-candidates-toolbar">

                  <div>
                    <strong>
                      {modal === 'applicants'
                        ? selectedJob.applicants
                        : selectedJob.shortlisted} candidates
                    </strong>

                    <span>
                      Showing {
                        modal === 'applicants'
                          ? demoApplicants.length
                          : demoApplicants.filter(
                              candidate => candidate.status === 'Shortlisted'
                            ).length
                      } sample records
                    </span>
                  </div>

                  <button
                    type="button"
                    className="hr-jobs-export-button"
                    onClick={exportCandidates}
                  >
                    <Download size={16} />
                    Export to Excel
                  </button>

                </div>

                <div className="hr-jobs-demo-notice">
                  Sample candidate data is currently displayed for frontend testing.
                  Actual candidate records will be loaded from the database when
                  backend integration is completed.
                </div>

                <div className="hr-jobs-candidate-list">

                  {(modal === 'shortlisted'
                    ? demoApplicants.filter(
                        candidate => candidate.status === 'Shortlisted'
                      )
                    : demoApplicants
                  ).map(candidate => (

                    <button
                      type="button"
                      className={`hr-jobs-candidate-row ${
                        selectedCandidate?.id === candidate.id ? 'selected' : ''
                      }`}
                      key={candidate.id}
                      onClick={() => setSelectedCandidate(candidate)}
                    >

                      <span className="hr-jobs-candidate-avatar">
                        <UserRound size={19} />
                      </span>

                      <span className="hr-jobs-candidate-main">
                        <strong>{candidate.name}</strong>

                        <small>
                          <Mail size={12} />
                          {' '}{candidate.email}
                        </small>
                      </span>

                      <span className="hr-jobs-candidate-date">
                        Applied {candidate.appliedOn}
                      </span>

                      <span className={`hr-jobs-candidate-status ${getStatusClass(candidate.status)}`}>
                        {candidate.status}
                      </span>

                      <ArrowUpRight
                        size={16}
                        className="hr-jobs-candidate-arrow"
                      />

                    </button>

                  ))}

                </div>

                {selectedCandidate && (
                  <div className="hr-jobs-candidate-detail">

                    <div className="hr-jobs-candidate-detail-heading">

                      <div>
                        <span>CANDIDATE PROFILE</span>
                        <h3>{selectedCandidate.name}</h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedCandidate(null)}
                        aria-label="Close candidate details"
                      >
                        <X size={17} />
                      </button>

                    </div>

                    <div className="hr-jobs-candidate-detail-grid">

                      <div>
                        <span>Email</span>
                        <strong>{selectedCandidate.email}</strong>
                      </div>

                      <div>
                        <span>Applied On</span>
                        <strong>{selectedCandidate.appliedOn}</strong>
                      </div>

                      <div>
                        <span>Experience</span>
                        <strong>{selectedCandidate.experience}</strong>
                      </div>

                      <div>
                        <span>Location</span>
                        <strong>{selectedCandidate.location}</strong>
                      </div>

                      <div className="full">
                        <span>Skills</span>

                        <div className="hr-jobs-skill-list">
                          {selectedCandidate.skills.map(skill => (
                            <span key={skill}>{skill}</span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span>Recruitment Status</span>
                        <strong>{selectedCandidate.status}</strong>
                      </div>

                    </div>
                  </div>
                )}

              </div>

              <div className="hr-jobs-modal-footer">

                <button
                  type="button"
                  className="hr-jobs-cancel-button"
                  onClick={() => {
                    setModal('view');
                    setCandidateView(null);
                    setSelectedCandidate(null);
                  }}
                >
                  <ArrowLeft size={15} />
                  Back to Job Overview
                </button>

              </div>

            </div>
          </div>
        )}

    </div>
  );
}

export default JobOpenings;

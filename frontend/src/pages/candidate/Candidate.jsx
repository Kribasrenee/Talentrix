import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useOutletContext } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import AppliedJobs from './AppliedJobs';
import {
  Search,
  BriefcaseBusiness,
  FileText,
  CalendarDays,
  Bookmark,
  MapPin,
  Building2,
  Clock3,
  Laptop,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Upload,
  Sparkles,
  CheckCircle2,
  Filter,
  RotateCcw,
  ArrowRight,
  SlidersHorizontal,
  AlertCircle,
  FileCheck2,
  Heart
} from 'lucide-react';
import JobDetailsModal from "../../components/JobDetailsModal";
import ShineButton from '../../components/ShineButton.jsx';
import '../../styles/Candidate.css';

/* ------------------------------------------------------------------ */
/* DATA + API NORMALIZATION                                             */
/* ------------------------------------------------------------------ */

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const salaryRanges = {
  '0-3': [0, 3],
  '3-6': [3, 6],
  '6-10': [6, 10],
  '10-15': [10, 15],
  '15+': [15, Infinity]
};

const getSalaryLpa = (salary) => {
  if (!salary) return null;
  const values = String(salary).match(/\d+(?:\.\d+)?/g);
  if (!values?.length) return null;
  // Talentrix salary values are stored in LPA-style strings (for example ₹4L - ₹7.5L).
  if (/lpa|lakhs?|\d\s*l(?:\s|$|-)|\bcr\b/i.test(String(salary))) {
    return Number(values[0]);
  }
  return null;
};

const formatPostedDate = (dateValue) => {
  if (!dateValue) return 'Recently posted';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'Recently posted';
  const days = Math.max(0, Math.floor((Date.now() - date.getTime()) / 86400000));
  if (days === 0) return 'Today';
  if (days === 1) return '1 day ago';
  return `${days} days ago`;
};

const normalizeJob = (job) => {
  const workMode = String(job.work_mode || 'Not specified');
  const mode = workMode.toLowerCase() === 'on-site' ? 'Work from office' : workMode;
  const skills = Array.isArray(job.skills)
    ? job.skills.filter(Boolean).map((skill) => String(skill).trim()).filter(Boolean)
    : [];
  const education = Array.isArray(job.eligible_degrees) && job.eligible_degrees.length
    ? job.eligible_degrees.join(', ')
    : job.required_education || 'Not specified';

  return {
    ...job,
    id: job.id,
    title: job.title || 'Untitled position',
    company: job.department || 'Talentrix Employer',
    department: job.department || 'Not specified',
    location: job.location || 'Location not specified',
    mode,
    workMode,
    lpa: getSalaryLpa(job.salary),
    salary: job.salary || 'Salary not disclosed',
    experience: job.experience || 'Not specified',
    jobType: job.employment_type || 'Not specified',
    industry: job.department || 'Other',
    education,
    skills,
    posted: formatPostedDate(job.published_at || job.created_at),
    applicationDeadline: job.application_deadline,
    recruitmentDeadline: job.recruitment_deadline,
    isApplicationOpen: job.application_status === 'open'
  };
};

const matchers = {
  workMode: (job, value) => job.mode === value,
  location: (job, value) => job.location === value,
  salary: (job, value) => job.lpa !== null && job.lpa >= salaryRanges[value][0] && job.lpa < salaryRanges[value][1],
  experience: (job, value) => job.experience === value,
  jobType: (job, value) => job.jobType === value,
  industry: (job, value) => job.industry === value,
  education: (job, value) => job.education === value
};

const filterDefinitions = [
  { id: 'workMode', title: 'Work mode' },
  { id: 'location', title: 'Location' },
  { id: 'salary', title: 'Salary' },
  { id: 'experience', title: 'Experience' },
  { id: 'jobType', title: 'Job type' },
  { id: 'industry', title: 'Department' },
  { id: 'education', title: 'Eligible education' }
];

const salaryFilterOptions = [
  { label: '0–3 Lakhs', value: '0-3' },
  { label: '3–6 Lakhs', value: '3-6' },
  { label: '6–10 Lakhs', value: '6-10' },
  { label: '10–15 Lakhs', value: '10-15' },
  { label: '15+ Lakhs', value: '15+' }
];

const buildFilterSections = (jobs) => filterDefinitions.map((section) => {
  let values = [];
  if (section.id === 'salary') {
    return { ...section, options: salaryFilterOptions };
  }
  values = [...new Set(jobs.map((job) => {
    if (section.id === 'workMode') return job.mode;
    if (section.id === 'location') return job.location;
    if (section.id === 'experience') return job.experience;
    if (section.id === 'jobType') return job.jobType;
    if (section.id === 'industry') return job.industry;
    if (section.id === 'education') return job.education;
    return null;
  }).filter((value) => value && value !== 'Not specified' && value !== 'Location not specified'))].sort();
  return { ...section, options: values.map((value) => ({ label: value, value })) };
});

const emptyFilters = Object.fromEntries(filterDefinitions.map((section) => [section.id, []]));

const EASE = [0.22, 1, 0.36, 1];

/* ------------------------------------------------------------------ */
/* HELPERS                                                             */
/* ------------------------------------------------------------------ */

const scrollToId = (id) =>
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

function useCountUp(target, duration = 900) {
  const [value, setValue] = useState(0);
  const previous = useRef(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target);
      previous.current = target;
      return undefined;
    }

    const from = previous.current;
    let frame;
    let start;

    const step = (now) => {
      if (start === undefined) start = now;
      const t = Math.min(1, (now - start) / duration);
      setValue(Math.round(from + (target - from) * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(step);
      else previous.current = target;
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

const formatSize = (bytes) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

/* ------------------------------------------------------------------ */
/* SMALL COMPONENTS                                                    */
/* ------------------------------------------------------------------ */

const particles = [
  { left: '8%', top: '72%', size: 3, delay: 0, duration: 11 },
  { left: '22%', top: '30%', size: 2, delay: 2, duration: 13 },
  { left: '38%', top: '82%', size: 3, delay: 4, duration: 12 },
  { left: '55%', top: '20%', size: 2, delay: 1, duration: 14 },
  { left: '68%', top: '68%', size: 3, delay: 3, duration: 10 },
  { left: '80%', top: '35%', size: 2, delay: 5, duration: 13 },
  { left: '92%', top: '78%', size: 3, delay: 2.5, duration: 12 }
];

function HeroBackdrop() {
  return (
    <div className="candidate-hero-backdrop" aria-hidden="true">
      <div className="hero-grid" />
      <div className="hero-aurora" />
      <div className="hero-sweep" />

      <motion.div
        className="hero-light hero-light-a"
        animate={{ x: [0, 50, -20, 0], y: [0, 30, -10, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="hero-light hero-light-b"
        animate={{ x: [0, -60, 20, 0], y: [0, -25, 15, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
      />

      <svg className="hero-curves" viewBox="0 0 900 400" preserveAspectRatio="xMaxYMid slice">
        <defs>
          <linearGradient id="heroCurveGold" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#9B753D" stopOpacity="0" />
            <stop offset="0.55" stopColor="#D9B875" stopOpacity="0.7" />
            <stop offset="1" stopColor="#F1D69A" stopOpacity="1" />
          </linearGradient>
          <linearGradient id="heroCurveFill" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#D9B875" stopOpacity="0" />
            <stop offset="1" stopColor="#D9B875" stopOpacity="0.16" />
          </linearGradient>
        </defs>
        <path d="M330 420 C 520 330, 700 170, 900 -20 L 900 420 Z" fill="url(#heroCurveFill)" />
        {[
          'M300 420 C 490 330, 680 170, 900 -30',
          'M380 430 C 560 350, 730 210, 900 40',
          'M470 440 C 640 380, 780 280, 900 150'
        ].map((d, i) => (
          <motion.path
            key={d}
            d={d}
            fill="none"
            stroke="url(#heroCurveGold)"
            strokeWidth={i === 0 ? 2.2 : 1.2}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 2.2, delay: 0.4 + i * 0.25, ease: 'easeOut' }}
          />
        ))}
      </svg>

      {particles.map((p) => (
        <span
          key={p.left}
          className="hero-particle"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`
          }}
        />
      ))}
    </div>
  );
}

const statVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
  hover: { y: -6, transition: { duration: 0.25 } }
};

const iconWiggle = {
  hover: { rotate: [0, -12, 10, 0], scale: 1.12, transition: { duration: 0.5 } }
};

function StatCard({ stat }) {
  const Icon = stat.icon;
  const count = useCountUp(stat.value);

  return (
    <motion.div className="candidate-stat-card" variants={statVariants} whileHover="hover">
      <motion.div className="candidate-stat-icon" variants={iconWiggle}>
        <Icon size={24} strokeWidth={1.7} />
      </motion.div>
      <div className="candidate-stat-text">
        <strong>{stat.pad ? String(count).padStart(2, '0') : count}</strong>
        <span>{stat.label}</span>
      </div>
    </motion.div>
  );
}

const heroWords = ['Find', 'your', 'next'];

/* ------------------------------------------------------------------ */
/* PAGE (sidebar and top bar live in CandidateLayout)                  */
/* ------------------------------------------------------------------ */

function Candidate() {
  const location = useLocation();
  const { savedJobs, setSavedJobs } = useOutletContext();

  const isAppliedJobs = location.pathname === '/candidate/applied-jobs';
  const [jobsData, setJobsData] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsError, setJobsError] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [filters, setFilters] = useState(emptyFilters);
  const [expandedSections, setExpandedSections] = useState({ workMode: true, location: true, salary: true });
  const [showMore, setShowMore] = useState({});
  const [roleSearch, setRoleSearch] = useState('');
  const [locationSearch, setLocationSearch] = useState('');
  const [companySearch, setCompanySearch] = useState('');
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const [resume, setResume] = useState(null);
  const [resumeLoading, setResumeLoading] = useState(false);
  const [resumeError, setResumeError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const resumeTimer = useRef(null);

  useEffect(() => {
    let cancelled = false;

    const loadJobs = async () => {
      setJobsError('');
      try {
        const response = await fetch(`${API_BASE}/jobs`);
        const payload = await response.json().catch(() => []);
        if (!response.ok) {
          throw new Error(payload?.detail || 'Unable to load current job openings.');
        }
        const records = Array.isArray(payload) ? payload : (payload?.jobs || []);
        const liveJobs = records
          .filter((job) => job.publication_status === 'published' && job.application_status === 'open')
          .map(normalizeJob);
        if (!cancelled) setJobsData(liveJobs);
      } catch (error) {
        if (!cancelled) setJobsError(error.message || 'Unable to connect to the Talentrix server.');
      } finally {
        if (!cancelled) setJobsLoading(false);
      }
    };

    loadJobs();
    const refreshTimer = window.setInterval(loadJobs, 30000);
    window.addEventListener('focus', loadJobs);
    return () => {
      cancelled = true;
      window.clearInterval(refreshTimer);
      window.removeEventListener('focus', loadJobs);
    };
  }, []);

  /* React to sidebar clicks sent from CandidateLayout. */
  useEffect(() => {
    const { section, savedOnly } = location.state || {};
    if (typeof savedOnly === 'boolean') setShowSavedOnly(savedOnly);
    if (!section) return undefined;
    const timer = setTimeout(() => scrollToId(section), 100);
    return () => clearTimeout(timer);
  }, [location.key]);

  useEffect(() => () => clearTimeout(resumeTimer.current), []);

  /* ---------- filtering ---------- */

  const activeFilterCount = Object.values(filters).reduce((total, values) => total + values.length, 0);
  const filterSections = useMemo(() => buildFilterSections(jobsData), [jobsData]);
  const optionCounts = useMemo(() => Object.fromEntries(
    filterSections.map((section) => [
      section.id,
      Object.fromEntries(section.options.map((option) => [
        option.value,
        jobsData.filter((job) => matchers[section.id](job, option.value)).length
      ]))
    ])
  ), [filterSections, jobsData]);

  const filteredJobs = useMemo(() => {
    const role = roleSearch.trim().toLowerCase();
    const place = locationSearch.trim().toLowerCase();
    const firm = companySearch.trim().toLowerCase();

    return jobsData.filter((job) => {
      if (showSavedOnly && !savedJobs.includes(job.id)) return false;

      if (
        role &&
        !(
          job.title.toLowerCase().includes(role) ||
          job.industry.toLowerCase().includes(role) ||
          job.department.toLowerCase().includes(role) ||
          job.skills.some((skill) => skill.toLowerCase().includes(role))
        )
      ) return false;

      if (place && !job.location.toLowerCase().includes(place)) return false;
      if (firm && !job.company.toLowerCase().includes(firm)) return false;

      return filterSections.every(
        (section) =>
          filters[section.id].length === 0 ||
          filters[section.id].some((value) => matchers[section.id](job, value))
      );
    });
  }, [jobsData, filterSections, filters, roleSearch, locationSearch, companySearch, showSavedOnly, savedJobs]);

  const toggleFilter = (section, value) =>
    setFilters((previous) => ({
      ...previous,
      [section]: previous[section].includes(value)
        ? previous[section].filter((item) => item !== value)
        : [...previous[section], value]
    }));

  const toggleSection = (section) =>
    setExpandedSections((previous) => ({ ...previous, [section]: !previous[section] }));

  const clearFilters = () => setFilters(emptyFilters);

  const resetAll = () => {
    setFilters(emptyFilters);
    setRoleSearch('');
    setLocationSearch('');
    setCompanySearch('');
    setShowSavedOnly(false);
  };

  const handleSearch = () => scrollToId('job-search');
  const handleSearchKey = (event) => {
    if (event.key === 'Enter') handleSearch();
  };

  const toggleSaveJob = (jobId) =>
    setSavedJobs((previous) =>
      previous.includes(jobId) ? previous.filter((id) => id !== jobId) : [...previous, jobId]
    );

  /* ---------- resume (selected locally; nothing is sent to a server yet) ---------- */

  const handleResumeFile = (file) => {
    if (!file) return;

    const extension = file.name.split('.').pop().toLowerCase();
    if (!['pdf', 'doc', 'docx'].includes(extension)) {
      setResumeError('Choose a PDF or Word file (.pdf, .doc or .docx).');
      return;
    }

    setResumeError('');
    setResume(null);
    setResumeLoading(true);
    clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => {
      setResume(file);
      setResumeLoading(false);
    }, 900);
  };

  const onResumeInput = (event) => {
    handleResumeFile(event.target.files?.[0]);
    event.target.value = '';
  };

  const onResumeDrop = (event) => {
    event.preventDefault();
    setDragOver(false);
    handleResumeFile(event.dataTransfer.files?.[0]);
  };

  const stats = [
    { label: 'Jobs Available', value: jobsData.length, pad: true, icon: BriefcaseBusiness },
    { label: 'Shortlisted', value: 0, pad: true, icon: CheckCircle2 },
    { label: 'Interviews', value: 0, pad: true, icon: CalendarDays },
    { label: 'Saved Jobs', value: savedJobs.length, pad: false, icon: Bookmark }
  ];

  const profileCompletion = resume ? 100 : 40;

  if (isAppliedJobs) return <AppliedJobs />;

  return (
    <>
      {/* HERO */}
      <motion.section
        className="candidate-hero"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EASE }}
      >
        <HeroBackdrop />

        <div className="candidate-hero-content">
          <h1 aria-label="Find your next opportunity.">
            <span className="hero-line" aria-hidden="true">
              {heroWords.map((word, index) => (
                <span className="hero-word-mask" key={word}>
                  <motion.span
                    initial={{ y: '115%' }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.75, delay: 0.2 + index * 0.09, ease: EASE }}
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </span>
            <span className="hero-line hero-gold" aria-hidden="true">
              <span className="hero-word-mask">
                <motion.span
                  initial={{ y: '115%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
                >
                  opportunity
                </motion.span>
              </span>
              <span className="hero-word-mask hero-period">
                <motion.span
                  initial={{ y: '115%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.6, delay: 0.7, ease: EASE }}
                >
                  .
                </motion.span>
              </span>
            </span>
          </h1>

          <motion.p
            className="candidate-hero-text"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.75 }}
          >
            Search jobs and discover opportunities that match your skills.
          </motion.p>

          <motion.div
            className="candidate-hero-action"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.85 }}
          >
            <ShineButton
              onClick={handleSearch}
              size="lg"
              baseColor="#25221E"
              lineColor="#D9B875"
              textColor="#F6F2EA"
            >
              Explore Jobs <ArrowRight size={16} />
            </ShineButton>
          </motion.div>

          <motion.div
            className="candidate-hero-search"
            role="search"
            initial={{ opacity: 0, y: 18, scaleX: 0.97 }}
            animate={{ opacity: 1, y: 0, scaleX: 1 }}
            transition={{ duration: 0.7, delay: 0.95, ease: EASE }}
          >
            <label className="candidate-hero-search-field">
              <BriefcaseBusiness size={18} />
              <input
                type="text"
                placeholder="Job role or skills"
                value={roleSearch}
                onChange={(event) => setRoleSearch(event.target.value)}
                onKeyDown={handleSearchKey}
                aria-label="Job role or skills"
              />
            </label>
            <label className="candidate-hero-search-field">
              <MapPin size={18} />
              <input
                type="text"
                placeholder="Location"
                value={locationSearch}
                onChange={(event) => setLocationSearch(event.target.value)}
                onKeyDown={handleSearchKey}
                aria-label="Location"
              />
            </label>
            <label className="candidate-hero-search-field">
              <Building2 size={18} />
              <input
                type="text"
                placeholder="Department / company"
                value={companySearch}
                onChange={(event) => setCompanySearch(event.target.value)}
                onKeyDown={handleSearchKey}
                aria-label="Company"
              />
            </label>
            <ShineButton
              onClick={handleSearch}
              size="md"
              baseColor="#25221E"
              lineColor="#D9B875"
              textColor="#F6F2EA"
            >
              <Search size={16} /> Search
            </ShineButton>
          </motion.div>
        </div>

        <div className="candidate-hero-float" aria-hidden="true">
          {[
            { icon: Sparkles, text: 'AI job matches', cls: 'chip-a' },
            { icon: FileCheck2, text: 'Resume ready', cls: 'chip-b' },
            { icon: CalendarDays, text: 'Interview alerts', cls: 'chip-c' }
          ].map((chip, index) => {
            const ChipIcon = chip.icon;
            return (
              <motion.div
                key={chip.text}
                className={`hero-chip ${chip.cls}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1, y: [0, -10, 0] }}
                transition={{
                  opacity: { duration: 0.6, delay: 1.1 + index * 0.15 },
                  scale: { duration: 0.6, delay: 1.1 + index * 0.15 },
                  y: { duration: 5 + index, repeat: Infinity, ease: 'easeInOut', delay: index * 0.7 }
                }}
              >
                <ChipIcon size={15} /> {chip.text}
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* STATS */}
      <motion.section
        className="candidate-stats-grid"
        initial="hidden"
        animate="visible"
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.12, delayChildren: 0.5 } } }}
      >
        {stats.map((stat) => (
          <StatCard key={stat.label} stat={stat} />
        ))}
      </motion.section>

      {/* FILTERS + RESULTS */}
      <section className="candidate-search-layout" id="job-search">
        <button
          type="button"
          className="candidate-filter-toggle"
          onClick={() => setFiltersOpen((open) => !open)}
          aria-expanded={filtersOpen}
        >
          <SlidersHorizontal size={16} />
          Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          <ChevronDown size={16} className={filtersOpen ? 'flip' : ''} />
        </button>

        <motion.aside
          className={`candidate-filter-sidebar ${filtersOpen ? 'mobile-open' : ''}`}
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <div className="candidate-filter-header">
            <div className="candidate-filter-heading">
              <Filter size={17} />
              <div>
                <h3>All Filters</h3>
                <span>{activeFilterCount} selected</span>
              </div>
            </div>
            <button type="button" onClick={clearFilters} disabled={activeFilterCount === 0}>
              Clear all
            </button>
          </div>

          {filterSections.map((section) => {
            const isOpen = Boolean(expandedSections[section.id]);
            const visibleOptions = showMore[section.id] ? section.options : section.options.slice(0, 4);

            return (
              <div className="candidate-filter-section" key={section.id}>
                <button
                  type="button"
                  className="candidate-filter-title"
                  onClick={() => toggleSection(section.id)}
                  aria-expanded={isOpen}
                >
                  <span>{section.title}</span>
                  {isOpen ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      className="candidate-filter-options"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: EASE }}
                    >
                      {visibleOptions.map((option) => (
                        <label className="candidate-filter-option" key={option.value}>
                          <input
                            type="checkbox"
                            checked={filters[section.id].includes(option.value)}
                            onChange={() => toggleFilter(section.id, option.value)}
                          />
                          <span className="candidate-checkbox" />
                          <span className="candidate-filter-option-name">
                            {option.label} <em>({optionCounts[section.id][option.value]})</em>
                          </span>
                        </label>
                      ))}

                      {section.options.length > 4 && (
                        <button
                          type="button"
                          className="candidate-view-more"
                          onClick={() =>
                            setShowMore((previous) => ({ ...previous, [section.id]: !previous[section.id] }))
                          }
                        >
                          {showMore[section.id] ? 'View Less' : 'View More'}
                        </button>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </motion.aside>

        <div className="candidate-results-area">
          <div className="candidate-results-heading">
            <div>
              <h3>Recommended Jobs</h3>
              <span>
                {filteredJobs.length} {filteredJobs.length === 1 ? 'job' : 'jobs'} found
                {showSavedOnly ? ' in saved jobs' : ''}
              </span>
            </div>

            <div className="candidate-results-actions">
              <button
                type="button"
                className={`candidate-chip-button ${showSavedOnly ? 'on' : ''}`}
                onClick={() => setShowSavedOnly((on) => !on)}
                aria-pressed={showSavedOnly}
              >
                <Bookmark size={14} /> Saved only
              </button>
              <button type="button" className="candidate-chip-button" onClick={resetAll}>
                <RotateCcw size={14} /> Reset
              </button>
            </div>
          </div>

          <div className="candidate-jobs-list">
            {jobsLoading && (
              <div className="candidate-no-jobs" role="status">
                <div className="candidate-loading-track"><div className="candidate-loading-fill" /></div>
                <h3>Loading live job openings…</h3>
                <p>Fetching the latest published opportunities from Talentrix.</p>
              </div>
            )}

            {!jobsLoading && jobsError && (
              <div className="candidate-no-jobs" role="alert">
                <AlertCircle size={34} />
                <h3>Could not load jobs</h3>
                <p>{jobsError}</p>
                <button type="button" onClick={() => window.location.reload()}>Try again</button>
              </div>
            )}

            {!jobsLoading && !jobsError && (
              <>
                <AnimatePresence mode="popLayout">
                  {filteredJobs.map((job, index) => {
                    const saved = savedJobs.includes(job.id);

                    return (
                      <motion.article
                        className="candidate-job-card"
                        key={job.id}
                        layout
                        initial={{ opacity: 0, y: 26 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.4, delay: Math.min(index, 8) * 0.045, ease: EASE }}
                        whileHover={{ y: -4 }}
                      >
                        <div className="candidate-company-logo">{job.company.charAt(0)}</div>

                        <div className="candidate-job-main">
                          <span className="candidate-job-company">{job.company}</span>
                          <h3>{job.title}</h3>
                          <div className="candidate-job-details">
                            <span><MapPin size={13} /> {job.location}</span>
                            <span><Laptop size={13} /> {job.mode}</span>
                            <span><Clock3 size={13} /> {job.experience}</span>
                          </div>
                          <div className="candidate-job-skills">
                            {job.skills.map((skill) => (
                              <span key={skill}>{skill}</span>
                            ))}
                          </div>
                        </div>

                        <div className="candidate-job-pay">
                          <strong>{job.salary}</strong>
                          <span>{job.posted}</span>
                        </div>

                        <motion.button
                          type="button"
                          className={`candidate-save-button ${saved ? 'saved' : ''}`}
                          onClick={() => toggleSaveJob(job.id)}
                          aria-label={saved ? 'Remove from saved jobs' : 'Save job'}
                          aria-pressed={saved}
                          whileTap={{ scale: 0.82 }}
                        >
                          <motion.span
                            key={saved ? 'on' : 'off'}
                            className="candidate-save-icon"
                            initial={{ scale: 0.4, rotate: -20 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ type: 'spring', stiffness: 520, damping: 14 }}
                          >
                            <Bookmark size={19} fill={saved ? 'currentColor' : 'none'} />
                          </motion.span>
                        </motion.button>

                        <div className="candidate-job-apply">
                          <ShineButton
                            size="sm"
                            baseColor="#25221E"
                            lineColor="#D9B875"
                            textColor="#F6F2EA"
                            onClick={() => setSelectedJob(job)}
                          >
                            Apply <ArrowRight size={14} />
                          </ShineButton>
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
                {filteredJobs.length === 0 && (
                  <motion.div
                    className="candidate-no-jobs"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <Search size={34} />
                    <h3>No matching jobs</h3>
                    <p>
                      {showSavedOnly && savedJobs.length === 0
                        ? 'You have not saved any jobs yet. Use the bookmark icon on a job to save it.'
                        : 'Change your search or remove a few filters to see more jobs.'}
                    </p>
                    <button type="button" onClick={resetAll}>Reset filters</button>
                  </motion.div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* RESUME + APPLICATION OVERVIEW */}
      <section className="candidate-bottom-grid">
        <motion.div
          className="candidate-panel"
          id="resume-section"
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <div className="candidate-panel-heading">
            <h2>Resume manager</h2>
            <FileText size={22} />
          </div>

          <div
            className={`candidate-dropzone ${dragOver ? 'drag-over' : ''} ${resume ? 'has-file' : ''}`}
            onDragOver={(event) => { event.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onResumeDrop}
          >
            <AnimatePresence mode="wait" initial={false}>
              {resumeLoading ? (
                <motion.div
                  key="loading"
                  className="candidate-dropzone-state"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                >
                  <div className="candidate-upload-icon pulse"><Upload size={22} /></div>
                  <h3>Reading your file…</h3>
                  <div className="candidate-loading-track">
                    <motion.div
                      className="candidate-loading-fill"
                      initial={{ width: '0%' }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 0.9, ease: 'easeInOut' }}
                    />
                  </div>
                </motion.div>
              ) : resume ? (
                <motion.div
                  key="file"
                  className="candidate-dropzone-state"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="candidate-upload-icon done"><FileCheck2 size={22} /></div>
                  <h3>{resume.name}</h3>
                  <p>{formatSize(resume.size)} · selected on this device, not uploaded yet</p>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  className="candidate-dropzone-state"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                >
                  <div className="candidate-upload-icon"><Upload size={22} /></div>
                  <h3>Upload your resume</h3>
                  <p>Drag a PDF or Word file here, or choose one.</p>
                </motion.div>
              )}
            </AnimatePresence>

            <label className="candidate-upload-label">
              {resume ? 'Change resume' : 'Choose file'}
              <input type="file" accept=".pdf,.doc,.docx" onChange={onResumeInput} />
            </label>
          </div>

          <AnimatePresence>
            {resumeError && (
              <motion.div
                className="candidate-resume-error"
                role="alert"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <AlertCircle size={14} /> {resumeError}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="candidate-completion">
            <div className="candidate-completion-head">
              <span>Profile completion</span>
              <strong>{profileCompletion}%</strong>
            </div>
            <div className="candidate-progress-track">
              <motion.div
                className="candidate-progress-fill"
                animate={{ width: `${profileCompletion}%` }}
                transition={{ duration: 0.9, ease: EASE }}
              />
            </div>
            <p>
              <CheckCircle2 size={13} />
              A complete resume helps recruiters understand your skills.
            </p>
          </div>
        </motion.div>

        <motion.div
          className="candidate-panel"
          id="application-overview"
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
        >
          <div className="candidate-panel-heading">
            <h2>Application overview</h2>
            <BriefcaseBusiness size={22} />
          </div>

          {[
            { label: 'Applications submitted', value: '—', width: 0 },
            { label: 'Shortlisted applications', value: '—', width: 0 },
            { label: 'Interviews', value: '—', width: 0 }
          ].map((row, index) => (
            <div className="candidate-progress-item" key={row.label}>
              <div>
                <span>{row.label}</span>
                <strong>{row.value}</strong>
              </div>
              <div className="candidate-progress-track">
                <motion.div
                  className="candidate-progress-fill"
                  initial={{ width: 0 }}
                  whileInView={{ width: `${row.width}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.1, delay: 0.2 + index * 0.15, ease: EASE }}
                />
              </div>
            </div>
          ))}

          <Link to="/candidate/applied-jobs" className="candidate-progress-link">
            View applied jobs <ChevronRight size={15} />
          </Link>
        </motion.div>
      </section>

      <footer className="candidate-footer">
        <span>© 2026 TALENTRIX. All rights reserved.</span>
        <span><Heart size={12} /> Built for your next opportunity.</span>
      </footer>

      {/* Portal keeps the modal outside the content area, above the sidebar and top bar. */}
      {selectedJob &&
        createPortal(
          <JobDetailsModal job={selectedJob} onClose={() => setSelectedJob(null)} />,
          document.querySelector('.candidate-page') || document.body
        )}
    </>
  );
}

export default Candidate;

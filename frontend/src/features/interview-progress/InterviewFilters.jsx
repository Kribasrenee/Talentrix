import { ChevronDown, Search } from 'lucide-react';
import { INTERVIEW_STATUSES, STAGES } from './interviewConstants.js';

export default function InterviewFilters({
  stage,
  status,
  interviewer,
  interviewers,
  search,
  onStageChange,
  onStatusChange,
  onInterviewerChange,
  onSearchChange
}) {
  return (
    <div className="ip-filters" aria-label="Filter interview candidates">
      <label className="ip-filter-select">
        <span className="ip-visually-hidden">Filter by candidate stage</span>
        <select value={stage} onChange={event => onStageChange(event.target.value)}>
          <option value="">All Stages</option>
          {STAGES.map(option => <option key={option}>{option}</option>)}
        </select>
        <ChevronDown size={15} aria-hidden="true" />
      </label>

      <label className="ip-filter-select">
        <span className="ip-visually-hidden">Filter by interview status</span>
        <select value={status} onChange={event => onStatusChange(event.target.value)}>
          <option value="">All Interview Statuses</option>
          {INTERVIEW_STATUSES.map(option => <option key={option}>{option}</option>)}
        </select>
        <ChevronDown size={15} aria-hidden="true" />
      </label>

      <label className="ip-filter-select">
        <span className="ip-visually-hidden">Filter by assigned interviewer</span>
        <select value={interviewer} onChange={event => onInterviewerChange(event.target.value)}>
          <option value="">All Interviewers</option>
          <option value="unassigned">Unassigned</option>
          {interviewers.map(option => (
            <option key={option.id} value={option.id}>{option.name}</option>
          ))}
        </select>
        <ChevronDown size={15} aria-hidden="true" />
      </label>

      <label className="ip-filter-search">
        <Search size={16} aria-hidden="true" />
        <span className="ip-visually-hidden">Search candidates by name</span>
        <input
          type="search"
          value={search}
          onChange={event => onSearchChange(event.target.value)}
          placeholder="Search candidates"
        />
      </label>
    </div>
  );
}

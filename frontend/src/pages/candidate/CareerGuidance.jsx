import { useRef, useState } from 'react';
import { Search, Bookmark, ChevronLeft, ChevronRight, ChevronDown, FileText, Users, Code2, TrendingUp, Clock } from 'lucide-react';
import '../../styles/CareerGuidance.css';

// Sample content: replace with data from your backend
const ARTICLES = [
  { id: 1, cat: 'Career growth', icon: TrendingUp, mins: 4, title: 'How to choose your first job role', body: 'List the tasks you enjoy, then compare them with real job descriptions. Pick two target roles and note the skills they both ask for.' },
  { id: 2, cat: 'Resume', icon: FileText, mins: 3, title: 'Make your resume easy to scan', body: 'Keep it to one page as a fresher. Put skills and projects near the top and start each point with what you did.' },
  { id: 3, cat: 'Interviews', icon: Users, mins: 5, title: 'Preparing for an HR interview', body: 'Read about the company, practise a one-minute introduction and prepare two examples of problems you solved.' },
  { id: 4, cat: 'Interviews', icon: Code2, mins: 6, title: 'How to approach a coding round', body: 'Restate the problem, give a simple solution first, then improve it. Explain your thinking as you write.' }
];

const COURSES = [
  { title: 'React for beginners', level: 'Beginner', time: '4 weeks', modules: ['Components and props', 'State and hooks', 'Routing and APIs'] },
  { title: 'SQL and databases', level: 'Beginner', time: '3 weeks', modules: ['Queries and filters', 'Joins and grouping', 'Table design'] },
  { title: 'Interview communication', level: 'All levels', time: '2 weeks', modules: ['Self introduction', 'Answering with examples', 'Mock interview'] }
];

const QUESTIONS = [
  ['Tell me about yourself.', 'Cover your education, one or two relevant projects, and why this role interests you. Aim for about a minute.'],
  ['What is your biggest weakness?', 'Name a real one that is not central to the job, then say what you are doing to improve it.'],
  ['Why should we hire you?', 'Match two of your strengths to needs in the job description and give an example of each.'],
  ['What is the difference between state and props in React?', 'Props are passed in by a parent and are read-only. State is owned by the component and changes trigger a re-render.']
];

const CATEGORIES = ['All', 'Career growth', 'Resume', 'Interviews', 'Saved'];

const readSaved = () => {
  try {
    return JSON.parse(localStorage.getItem('talentrix-saved-articles') || '[]');
  } catch {
    return [];
  }
};

function CareerGuidance() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [saved, setSaved] = useState(readSaved);
  const [openArticle, setOpenArticle] = useState(null);
  const [openCourse, setOpenCourse] = useState(null);
  const [openQuestion, setOpenQuestion] = useState(0);
  const row = useRef(null);

  const articles = ARTICLES.filter((a) =>
    (category === 'All' || (category === 'Saved' ? saved.includes(a.id) : a.cat === category)) &&
    a.title.toLowerCase().includes(query.trim().toLowerCase())
  );

  const toggleSave = (id) => {
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
    setSaved(next);
    try {
      localStorage.setItem('talentrix-saved-articles', JSON.stringify(next));
    } catch { /* storage unavailable: keep for this visit only */ }
  };

  const scroll = (direction) => row.current?.scrollBy({ left: direction * 320, behavior: 'smooth' });

  return (
    <div className="cg-page">
      <header className="cg-header">
        <h1>Career <span>guidance</span></h1>
        <label className="cg-search">
          <Search size={17} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search for an article" aria-label="Search articles" />
        </label>
      </header>

      <nav className="cg-tabs" aria-label="Article categories">
        {CATEGORIES.map((c) => (
          <button type="button" key={c} className={category === c ? 'active' : ''} aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>
        ))}
      </nav>

      <section>
        <div className="cg-head">
          <h2>Articles</h2>
          <div>
            <button type="button" className="cg-round" onClick={() => scroll(-1)} aria-label="Previous articles"><ChevronLeft size={18} /></button>
            <button type="button" className="cg-round" onClick={() => scroll(1)} aria-label="Next articles"><ChevronRight size={18} /></button>
          </div>
        </div>
        {articles.length === 0 && <p className="cg-empty">No articles here yet. Try another search or category.</p>}
        <div className="cg-row" ref={row}>
          {articles.map(({ id, cat, icon: Icon, mins, title, body }) => (
            <article className="cg-card" key={id}>
              <div className="cg-cover"><Icon size={46} /><span>{cat}</span></div>
              <div className="cg-body">
                <h3>{title}</h3>
                {openArticle === id && <p>{body}</p>}
                <div className="cg-meta">
                  <span><Clock size={14} /> {mins} min read</span>
                  <button type="button" className="cg-link" onClick={() => setOpenArticle(openArticle === id ? null : id)}>{openArticle === id ? 'Close' : 'Read'}</button>
                  <button type="button" className="cg-link" onClick={() => toggleSave(id)} aria-label={saved.includes(id) ? 'Remove bookmark' : 'Bookmark article'}>
                    <Bookmark size={18} fill={saved.includes(id) ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section>
        <div className="cg-head"><h2>Courses</h2></div>
        <div className="cg-courses">
          {COURSES.map((course) => (
            <article className="cg-course" key={course.title}>
              <h3>{course.title}</h3>
              <p className="cg-muted">{course.level}, {course.time}</p>
              {openCourse === course.title && <ol>{course.modules.map((m) => <li key={m}>{m}</li>)}</ol>}
              <button type="button" className="cg-btn" onClick={() => setOpenCourse(openCourse === course.title ? null : course.title)}>
                {openCourse === course.title ? 'Hide modules' : 'View modules'}
              </button>
            </article>
          ))}
        </div>
      </section>

      <section>
        <div className="cg-head"><h2>Interview questions</h2></div>
        {QUESTIONS.map(([question, answer], index) => (
          <div className="cg-question" key={question}>
            <button type="button" aria-expanded={openQuestion === index} onClick={() => setOpenQuestion(openQuestion === index ? null : index)}>
              {question}<ChevronDown size={18} />
            </button>
            {openQuestion === index && <p>{answer}</p>}
          </div>
        ))}
      </section>
    </div>
  );
}

export default CareerGuidance;

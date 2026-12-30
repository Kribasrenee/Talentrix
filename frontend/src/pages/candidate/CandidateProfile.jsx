import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  User, GraduationCap, Code2, BriefcaseBusiness, FolderOpen, FileText, Target,
  Pencil, Camera, Plus, Trash2, Upload, Eye, X, Save
} from 'lucide-react';
import ShineButton from '../../components/ShineButton.jsx';
import { getProfile, saveProfile, saveResume, getResume, removeResume } from "../../features/profile/profileStore.js";
import '../../styles/CandidateProfile.css';

/* [key, label, input type or list of options] */
const fields = {
  personal: [
    ['fullName', 'Full name'], ['email', 'Email address', 'email'], ['phone', 'Phone number', 'tel'],
    ['dob', 'Date of birth', 'date'], ['gender', 'Gender', ['Female', 'Male', 'Other', 'Prefer not to say']],
    ['location', 'Location'], ['linkedin', 'LinkedIn profile', 'link'], ['github', 'GitHub profile', 'link'],
    ['portfolio', 'Portfolio URL', 'link']
  ],
  education: [
    ['college', 'College / University'], ['degree', 'Degree'], ['department', 'Department / Specialization'],
    ['currentYear', 'Current year of study'], ['graduationYear', 'Graduation year', 'number'],
    ['cgpa', 'CGPA / Percentage']
  ],
  experience: [
    ['company', 'Company name'], ['role', 'Job role'],
    ['type', 'Employment type', ['Full-time', 'Part-time', 'Internship', 'Contract', 'Freelance']],
    ['start', 'Start date', 'month'], ['end', 'End date (blank if current)', 'month'],
    ['description', 'Description', 'area']
  ],
  projects: [
    ['title', 'Project title'], ['tech', 'Technologies used'], ['url', 'Project URL', 'link'],
    ['description', 'Description', 'area']
  ],
  preferences: [
    ['role', 'Preferred job role'], ['location', 'Preferred location'], ['expectedSalary', 'Expected salary'],
    ['workMode', 'Work mode', ['Remote', 'Hybrid', 'On-site']],
    ['availability', 'Availability', ['Immediately', 'Within 15 days', 'Within 1 month', 'After graduation']]
  ]
};

const skillGroups = [
  ['technical', 'Technical skills'], ['languages', 'Programming languages'], ['tools', 'Frameworks and tools']
];

const sections = [
  ['personal', 'Personal Information', User], ['education', 'Education', GraduationCap],
  ['skills', 'Skills', Code2], ['experience', 'Work Experience', BriefcaseBusiness],
  ['projects', 'Projects', FolderOpen], ['resume', 'Resume', FileText],
  ['preferences', 'Career Preferences', Target]
];

const addLabels = { education: 'Add Education', experience: 'Add Experience', projects: 'Add Project' };

const list = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const rise = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.45 } } };

/* Only web addresses become links. */
const toUrl = (value) => {
  const text = value.trim();
  if (/^https?:\/\//i.test(text)) return text;
  return /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(text) ? `https://${text}` : '';
};

function Button({ children, onClick, plain }) {
  if (plain) {
    return <button type="button" className="cp-button" onClick={onClick}>{children}</button>;
  }
  return (
    <span className="cp-glow">
      <ShineButton size="sm" baseColor="#25221E" lineColor="#D9B875" textColor="#F6F2EA" onClick={onClick}>
        {children}
      </ShineButton>
    </span>
  );
}

function Fields({ config, values, editing, onChange }) {
  if (!editing) {
    return (
      <dl className="cp-grid">
        {config.map(([key, label, type]) => (
          <div key={key} className={type === 'area' ? 'wide' : ''}>
            <dt>{label}</dt>
            <dd>
              {type === 'link' && values[key] && toUrl(values[key]) ? (
                <a href={toUrl(values[key])} target="_blank" rel="noreferrer">{values[key]}</a>
              ) : (
                values[key] || '—'
              )}
            </dd>
          </div>
        ))}
      </dl>
    );
  }

  return (
    <div className="cp-grid">
      {config.map(([key, label, type = 'text']) => {
        const props = { value: values[key] || '', onChange: (event) => onChange(key, event.target.value) };
        return (
          <label key={key} className={type === 'area' ? 'wide' : ''}>
            {label}
            {Array.isArray(type) ? (
              <select {...props}>
                <option value="">Select</option>
                {type.map((option) => <option key={option}>{option}</option>)}
              </select>
            ) : type === 'area' ? (
              <textarea rows={3} {...props} />
            ) : (
              <input type={type === 'link' ? 'text' : type} {...props} />
            )}
          </label>
        );
      })}
    </div>
  );
}

function SkillGroup({ title, skills, editing, onChange }) {
  const [text, setText] = useState('');

  const add = () => {
    const skill = text.trim();
    if (skill && !skills.some((item) => item.toLowerCase() === skill.toLowerCase())) {
      onChange([...skills, skill]);
    }
    setText('');
  };

  return (
    <div className="cp-skills">
      <h3>{title}</h3>
      <div className="cp-chips">
        <AnimatePresence>
          {skills.map((skill) => (
            <motion.span key={skill} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }}>
              {skill}
              {editing && (
                <button type="button" aria-label={`Remove ${skill}`} onClick={() => onChange(skills.filter((s) => s !== skill))}>
                  <X size={13} />
                </button>
              )}
            </motion.span>
          ))}
        </AnimatePresence>
        {!editing && skills.length === 0 && <p className="cp-muted">Nothing added yet.</p>}
      </div>
      {editing && (
        <div className="cp-add">
          <input
            value={text}
            placeholder="Type a skill"
            aria-label={`New ${title}`}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => { if (event.key === 'Enter') add(); }}
          />
          <Button plain onClick={add}><Plus size={14} /> Add Skill</Button>
        </div>
      )}
    </div>
  );
}

function CandidateProfile() {
  const [profile, setProfile] = useState(getProfile);
  const [draft, setDraft] = useState(null); // not null while editing
  const [active, setActive] = useState('personal');
  const [message, setMessage] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [dragging, setDragging] = useState(false);

  const editing = draft !== null;
  const data = draft || profile;

  useEffect(() => {
    let url = '';
    let cancelled = false;
    setResumeUrl('');
    if (profile.resumeName) {
      getResume()
        .then((file) => {
          if (file && !cancelled) {
            url = URL.createObjectURL(file);
            setResumeUrl(url);
          }
        })
        .catch(() => {});
    }
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [profile]);

  const store = (next) => {
    try {
      saveProfile(next);
      setProfile(next);
      return true;
    } catch {
      setMessage('Could not save. Browser storage may be full or blocked.');
      return false;
    }
  };

  /* Photo and resume are saved at once, even while editing. */
  const saveNow = (patch, text) => {
    if (!store({ ...getProfile(), ...patch })) return; // read the latest saved copy
    setDraft((current) => current && { ...current, ...patch });
    setMessage(text);
  };

  const edit = () => { setDraft(structuredClone(profile)); setMessage(''); };
  const cancel = () => { setDraft(null); setMessage(''); };

  const save = () => {
    const { personal, experience } = draft;
    if (!personal.fullName.trim() || !/^\S+@\S+\.\S+$/.test(personal.email)) {
      setMessage('Enter your full name and a valid email address.');
      return;
    }
    if (experience.some((item) => item.start && item.end && item.end < item.start)) {
      setMessage('An experience end date is earlier than its start date.');
      return;
    }
    if (store(draft)) {
      setDraft(null);
      setMessage('Changes saved.');
    }
  };

  const change = (section, value) => setDraft((current) => ({ ...current, [section]: value }));

  const addEntry = (section) => {
    const base = draft || structuredClone(profile);
    setDraft({ ...base, [section]: [...base[section], { id: Date.now() }] });
    setMessage('');
  };

  const onPhoto = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const image = await createImageBitmap(file);
      const size = Math.min(image.width, image.height);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 256;
      canvas.getContext('2d').drawImage(
        image, (image.width - size) / 2, (image.height - size) / 2, size, size, 0, 0, 256, 256
      );
      saveNow({ photo: canvas.toDataURL('image/jpeg', 0.85) }, 'Photo saved.');
    } catch {
      setMessage('That image could not be read. Try a JPG or PNG.');
    }
  };

  const uploadResume = async (file) => {
    if (!file) return;
    if (!/\.pdf$/i.test(file.name)) {
      setMessage('Please choose a PDF file.');
      return;
    }
    try {
      await saveResume(file);
      saveNow({ resumeName: file.name }, 'Resume saved.');
    } catch {
      setMessage('Could not save the resume in this browser.');
    }
  };

  const deleteResume = async () => {
    try {
      await removeResume();
      saveNow({ resumeName: '' }, 'Resume removed.');
    } catch {
      setMessage('Could not remove the resume.');
    }
  };

  const goTo = (id) => {
    setActive(id);
    document.getElementById(`cp-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const checks = [
    data.photo, data.personal.phone, data.education.length, Object.values(data.skills).some((s) => s.length),
    data.experience.length || data.projects.length, data.resumeName, data.preferences.role
  ];
  const completion = Math.round((checks.filter(Boolean).length / checks.length) * 100);

  const renderBody = (id) => {
    if (id === 'personal' || id === 'preferences') {
      return (
        <Fields
          config={fields[id]}
          values={data[id]}
          editing={editing}
          onChange={(key, value) => change(id, { ...data[id], [key]: value })}
        />
      );
    }

    if (id === 'skills') {
      return skillGroups.map(([key, title]) => (
        <SkillGroup
          key={key}
          title={title}
          skills={data.skills[key]}
          editing={editing}
          onChange={(value) => change('skills', { ...data.skills, [key]: value })}
        />
      ));
    }

    if (id === 'resume') {
      return (
        <div
          className={`cp-drop ${dragging ? 'over' : ''}`}
          onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => { event.preventDefault(); setDragging(false); uploadResume(event.dataTransfer.files?.[0]); }}
        >
          <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 2.4, repeat: Infinity }}>
            <Upload size={28} />
          </motion.div>
          <p>{data.resumeName || 'Drag a PDF here or upload one.'}</p>
          <div className="cp-actions">
            <label className="cp-button">
              <Upload size={14} /> {data.resumeName ? 'Replace Resume' : 'Upload Resume'}
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={(event) => { uploadResume(event.target.files?.[0]); event.target.value = ''; }}
              />
            </label>
            {resumeUrl && (
              <a className="cp-button" href={resumeUrl} target="_blank" rel="noreferrer">
                <Eye size={14} /> View Resume
              </a>
            )}
            {data.resumeName && (
              <Button plain onClick={deleteResume}><Trash2 size={14} /> Remove</Button>
            )}
          </div>
        </div>
      );
    }

    const items = data[id];
    return (
      <>
        {items.length === 0 && <p className="cp-muted">Nothing added yet.</p>}
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.div
              className="cp-entry"
              key={item.id}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <Fields
                config={fields[id]}
                values={item}
                editing={editing}
                onChange={(key, value) => change(id, items.map((i) => (i.id === item.id ? { ...i, [key]: value } : i)))}
              />
              {editing && (
                <Button plain onClick={() => change(id, items.filter((i) => i.id !== item.id))}>
                  <Trash2 size={14} /> Remove
                </Button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </>
    );
  };

  const actions = editing ? (
    <div className="cp-actions">
      <Button plain onClick={cancel}><X size={14} /> Cancel</Button>
      <Button onClick={save}><Save size={14} /> Save Changes</Button>
    </div>
  ) : (
    <Button onClick={edit}><Pencil size={14} /> Edit Profile</Button>
  );

  return (
    <MotionConfig reducedMotion="user">
      <motion.div className="cp-page" variants={list} initial="hidden" animate="show">
        <motion.section className="cp-card cp-hero" variants={rise}>
          <div className="cp-photo">
            {data.photo ? <img src={data.photo} alt="Profile" /> : <User size={48} />}
            <label aria-label="Upload profile photo">
              <Camera size={16} />
              <input type="file" accept="image/*" onChange={onPhoto} />
            </label>
          </div>
          <div className="cp-hero-info">
            <h1>{data.personal.fullName || 'Your name'}</h1>
            <p className="cp-muted">
              {[data.education[0]?.degree, data.personal.location].filter(Boolean).join(' · ') || 'Complete your profile'}
            </p>
            <p>Profile completion: <strong>{completion}%</strong></p>
            <div className="cp-progress"><motion.div animate={{ width: `${completion}%` }} /></div>
          </div>
          {actions}
        </motion.section>

        <p className="cp-message" role="status">{message}</p>

        <motion.nav className="cp-tabs" variants={rise} aria-label="Profile sections">
          {sections.map(([id, title, Icon]) => (
            <button type="button" key={id} className={active === id ? 'active' : ''} onClick={() => goTo(id)}>
              <Icon size={16} /> {title}
              {active === id && <motion.i layoutId="cp-underline" />}
            </button>
          ))}
        </motion.nav>

        {sections.map(([id, title, Icon]) => (
          <motion.section className="cp-card" id={`cp-${id}`} key={id} variants={rise} whileHover={{ y: -3 }}>
            <header>
              <h2><Icon size={20} /> {title}</h2>
              {addLabels[id] && (
                <Button plain onClick={() => addEntry(id)}><Plus size={14} /> {addLabels[id]}</Button>
              )}
            </header>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={editing ? 'edit' : 'view'}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                {renderBody(id)}
              </motion.div>
            </AnimatePresence>
          </motion.section>
        ))}

        {editing && <div className="cp-footer">{actions}</div>}
      </motion.div>
    </MotionConfig>
  );
}

export default CandidateProfile;

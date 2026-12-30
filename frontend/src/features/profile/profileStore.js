/* Candidate profile storage, kept in this browser and separated per logged-in user.
   To move to a backend later, change only the functions in this file. */

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}') || {};
  } catch {
    return {};
  }
};

const userKey = () => {
  const user = readUser();
  return user.id || user.email || 'guest';
};

const profileKey = () => `talentrix-profile:${userKey()}`;

export const emptyProfile = () => {
  const user = readUser();
  return {
    photo: '',
    personal: {
      fullName: user.full_name || user.name || '',
      email: user.email || '',
      phone: user.phone || '', dob: '', gender: '', location: user.location || '',
      linkedin: '', github: '', portfolio: ''
    },
    education: [],
    skills: { technical: [], languages: [], tools: [] },
    experience: [],
    projects: [],
    preferences: { role: '', location: '', expectedSalary: '', workMode: '', availability: '' },
    resumeName: ''
  };
};

export function getProfile() {
  const base = emptyProfile();
  try {
    const saved = JSON.parse(localStorage.getItem(profileKey()) || '{}');
    return {
      ...base,
      ...saved,
      personal: { ...base.personal, ...saved.personal },
      skills: { ...base.skills, ...saved.skills },
      preferences: { ...base.preferences, ...saved.preferences }
    };
  } catch {
    return base;
  }
}

/* Throws if the browser cannot store the data. */
export function saveProfile(profile) {
  localStorage.setItem(profileKey(), JSON.stringify(profile));
}

/* The resume file is stored in IndexedDB because files are too big for localStorage. */
const withStore = (mode, run) =>
  new Promise((resolve, reject) => {
    const open = indexedDB.open('talentrix', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('resumes');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('resumes', mode);
      const request = run(tx.objectStore('resumes'));
      tx.oncomplete = () => { db.close(); resolve(request.result); };
      tx.onerror = () => { db.close(); reject(tx.error); };
    };
  });

export const saveResume = (file) => withStore('readwrite', (store) => store.put(file, userKey()));
export const getResume = () => withStore('readonly', (store) => store.get(userKey()));
export const removeResume = () => withStore('readwrite', (store) => store.delete(userKey()));

/* Flat values for pre-filling a job application form. */
export function getApplicationDefaults() {
  const { personal, education, skills, experience, preferences, resumeName } = getProfile();
  return {
    ...personal,
    ...(education[0] || {}), // the first education entry
    skills: [...skills.technical, ...skills.languages, ...skills.tools].join(', '),
    experience: experience.map((e) => [e.role, e.company].filter(Boolean).join(' at ')).join('\n'),
    expectedSalary: preferences.expectedSalary,
    availability: preferences.availability,
    resumeName
  };
}

/* Deletes this user's saved profile and resume from this browser. */
export async function clearProfile() {
  await removeResume();
  localStorage.removeItem(profileKey());
}

import { createRoot } from 'react-dom/client';
import InterviewProgressModal from './InterviewProgressModal.jsx';

export function openInterviewProgress(job) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);

  root.render(
    <InterviewProgressModal
      job={job}
      onClose={() => {
        root.unmount();
        container.remove();
      }}
    />
  );
}

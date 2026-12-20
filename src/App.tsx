import { ResumeDocument } from './components/ResumeDocument';
import { Toolbar } from './components/Toolbar';
import { resume } from './data/resume';

export function App() {
  return (
    <>
      <Toolbar />
      <ResumeDocument data={resume} />
    </>
  );
}

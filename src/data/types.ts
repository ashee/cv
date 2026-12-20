export interface ContactLink {
  label: string;
  href: string;
}

export interface HeaderInfo {
  name: string;
  headline: string;
  location: string;
  email: string;
  links: ContactLink[];
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface RoleTitlePeriod {
  title: string;
  period: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  team?: string;
  location: string;
  roles: RoleTitlePeriod[];
  bullets: string[];
  techStack: string[];
}

export interface EducationItem {
  institution: string;
  degree: string;
  period: string;
  highlights: string[];
}

export interface ResumeData {
  header: HeaderInfo;
  skills: SkillGroup[];
  experience: ExperienceItem[];
  education: EducationItem[];
}

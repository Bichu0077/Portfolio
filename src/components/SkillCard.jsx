// src/components/SkillCard.jsx
import React from 'react';
import {
  SiAmazonwebservices, SiC, SiCplusplus, SiCss3, SiDocker, SiFastapi,
  SiGit, SiGithub, SiGooglecloud, SiJavascript, SiJupyter, SiLangchain,
  SiLinux, SiMongodb, SiMysql, SiNodedotjs, SiOpencv, SiPandas, SiPostgresql,
  SiPytorch, SiPython, SiReact, SiScikitlearn, SiSupabase, SiTensorflow,
  SiTypescript, SiDjango, SiHtml5,
} from 'react-icons/si';

const logos = {
  Python: SiPython, JavaScript: SiJavascript, TypeScript: SiTypescript, React: SiReact,
  'Node.js': SiNodedotjs, FastAPI: SiFastapi, Django: SiDjango, HTML: SiHtml5, CSS: SiCss3,
  PyTorch: SiPytorch, TensorFlow: SiTensorflow, 'Scikit-learn': SiScikitlearn,
  LangChain: SiLangchain, OpenCV: SiOpencv, PostgreSQL: SiPostgresql, MySQL: SiMysql,
  MongoDB: SiMongodb, Git: SiGit, GitHub: SiGithub, Docker: SiDocker, Linux: SiLinux,
  AWS: SiAmazonwebservices, GCP: SiGooglecloud, Pandas: SiPandas, Jupyter: SiJupyter,
  C: SiC, 'C++': SiCplusplus, Supabase: SiSupabase,
};

const SkillCard = ({ icon, title, skills = [], size = '' }) => (
  <article className={`skill-card ${size}`}><div className="skill-icon">{icon}</div><h3>{title}</h3><div className="skill-tags">{skills.map((skill) => { const Logo = logos[skill]; return <span className="skill-tag" key={skill}>{Logo ? <Logo aria-hidden="true" /> : <span className="skill-dot" aria-hidden="true" />} {skill}</span>; })}</div></article>
);

export default SkillCard;

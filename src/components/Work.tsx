import "./styles/Work.css";
import { MdArrowOutward } from "react-icons/md";
import { portfolioData } from "../data/portfolioData";

type Project = (typeof portfolioData.projects)[number];

const ProjectLinks = ({ project }: { project: Project }) => (
  <div className="project-links">
    {project.demo && (
      <a href={project.demo} target="_blank" rel="noreferrer" className="project-link">
        Live Demo <MdArrowOutward />
      </a>
    )}
    {project.link && (
      <a href={project.link} target="_blank" rel="noreferrer" className="project-link">
        {project.demo ? "Source Code" : "View Project"} <MdArrowOutward />
      </a>
    )}
  </div>
);

const TechTags = ({ tech }: { tech: string[] }) => (
  <div className="project-tags">
    {tech.map((t) => (
      <span key={t}>{t}</span>
    ))}
  </div>
);

const Work = () => {
  const featured = portfolioData.projects.filter((p) => p.highlights);
  const others = portfolioData.projects.filter((p) => !p.highlights);

  return (
    <div className="work-section" id="work">
      <div className="work-container">
        <h2>
          My <span>Work</span>
        </h2>

        <div className="featured-grid">
          {featured.map((project, index) => (
            <article className="featured-card" key={project.title}>
              <div className="featured-image">
                <img src={project.image} alt={project.title} loading="lazy" />
              </div>
              <div className="featured-body">
                <div className="featured-head">
                  <span className="project-index">0{index + 1}</span>
                  <div>
                    <h3>{project.title}</h3>
                    <p className="project-category">{project.category}</p>
                  </div>
                </div>
                <p className="project-desc">{project.description}</p>
                <ul className="work-highlights">
                  {project.highlights!.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
                <TechTags tech={project.tech} />
                <ProjectLinks project={project} />
              </div>
            </article>
          ))}
        </div>

        <h3 className="more-title">More projects</h3>
        <div className="more-grid">
          {others.map((project) => (
            <article className="more-card" key={project.title}>
              <div className="more-image">
                <img src={project.image || "/images/placeholder.webp"} alt={project.title} loading="lazy" />
              </div>
              <div className="more-body">
                <h4>{project.title}</h4>
                <p className="project-category">{project.category}</p>
                <p className="project-desc">{project.description}</p>
                <TechTags tech={project.tech} />
                <ProjectLinks project={project} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Work;

import AnimatedPage from '../components/motion/AnimatedPage.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import { policyConfig } from '../data/policies.js';

const EMAIL_PATTERN = /([A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+)/;

// Turns any email address in the text into a mailto link.
function renderText(text) {
  return text.split(EMAIL_PATTERN).map((part, index) =>
    index % 2 === 1 ? (
      <a className="underline underline-offset-4 transition hover:text-allavanchy-graphite" href={`mailto:${part}`} key={`${part}-${index}`}>
        {part}
      </a>
    ) : (
      part
    ),
  );
}

// Renders a policy from data/policies.js: title, intro, then headed sections of
// paragraphs and bullet lists (a bullet may have a bold label).
function LegalPage({ policy }) {
  return (
    <AnimatedPage className="bg-allavanchy-ivory pb-20 pt-28">
      <title>{`${policy.title} | ALLAVANCHY`}</title>
      <div className="av-container-narrow">
        <Reveal>
          <p className="av-eyebrow">{policy.eyebrow}</p>
          <h1 className="av-heading-xl mt-3">{policy.title}</h1>
          <p className="av-caption mt-4">Last updated: {policyConfig.lastUpdated}</p>
          <p className="av-body mt-6">{renderText(policy.intro)}</p>
        </Reveal>

        <div className="mt-10 divide-y divide-allavanchy-stone border-y border-allavanchy-stone">
          {policy.sections.map((section) => (
            <section className="py-8" key={section.heading}>
              <h2 className="av-heading-md">{section.heading}</h2>

              {section.paragraphs?.map((paragraph) => (
                <p className="av-body mt-4" key={paragraph}>
                  {renderText(paragraph)}
                </p>
              ))}

              {section.bullets?.length > 0 && (
                <ul className="av-body mt-4 list-disc space-y-3 pl-5">
                  {section.bullets.map((bullet) => (
                    <li key={`${bullet.label || ''}${bullet.text}`}>
                      {bullet.label && <strong className="font-medium text-allavanchy-ink">{bullet.label}: </strong>}
                      {renderText(bullet.text)}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </div>
    </AnimatedPage>
  );
}

export default LegalPage;

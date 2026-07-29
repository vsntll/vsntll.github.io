import resume from '../data/resume.js';
import TitleBarDots from './TitleBarDots.jsx';

function Now() {
  const { now } = resume;

  return (
    <section id="now" className="section">
      <span className="corner-tag mono">~/now</span>
      <div className="container now">
        <div>
          <h2 className="section-kicker now__kicker">03 — NOW</h2>
          <div className="now__status mono">
            <span className="now__status-dot" />
            {now.status.toUpperCase()}
          </div>
          <p className="now__headline">{now.headline}</p>
          <p className="now__body">{now.body}</p>
        </div>

        <div className="now__board">
          <div className="now__board-label mono">
            <TitleBarDots />
            SYSTEM STATUS — {now.updatedAt.toUpperCase()}
          </div>
          <div className="now__board-rows mono">
            {now.board.map((row) => (
              <div key={row.label} className="now__board-row">
                <span className="now__board-key">{row.label.toUpperCase()}</span>
                <span className={row.active ? 'now__board-value now__board-value--active' : 'now__board-value'}>
                  {row.active ? '●' : '◐'} {row.state.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Now;

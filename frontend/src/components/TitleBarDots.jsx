// The 3 static macOS-style traffic-light dots used as "window chrome" on
// the nav bar and a couple of terminal-panel headers (Hero scope panel,
// Now status board). Purely decorative, no state.
function TitleBarDots() {
  return (
    <span className="title-bar__dots" aria-hidden="true">
      <span className="title-bar__dot title-bar__dot--red" />
      <span className="title-bar__dot title-bar__dot--yellow" />
      <span className="title-bar__dot title-bar__dot--green" />
    </span>
  );
}

export default TitleBarDots;

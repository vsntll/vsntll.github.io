import { useState } from 'react';

// CRT-phosphor-style color presets. Each click swaps the whole site's
// accent color by writing these onto :root's CSS custom properties — an
// easter egg for anyone who clicks the blinking LED. CH1 matches the
// default green set in theme.css.
const CHANNELS = [
  { name: 'CH1', accent: '#33ff66', soft: 'rgba(51, 255, 102, 0.14)', glow: 'rgba(51, 255, 102, 0.5)', hair: 'rgba(51, 255, 102, 0.14)' },
  { name: 'CH2', accent: '#ffb627', soft: 'rgba(255, 182, 39, 0.14)', glow: 'rgba(255, 182, 39, 0.5)', hair: 'rgba(255, 182, 39, 0.14)' },
  { name: 'CH3', accent: '#40e0ff', soft: 'rgba(64, 224, 255, 0.14)', glow: 'rgba(64, 224, 255, 0.5)', hair: 'rgba(64, 224, 255, 0.14)' },
  { name: 'CH4', accent: '#f2f6f0', soft: 'rgba(242, 246, 240, 0.14)', glow: 'rgba(242, 246, 240, 0.5)', hair: 'rgba(242, 246, 240, 0.14)' },
];

function applyChannel(channel) {
  const root = document.documentElement.style;
  root.setProperty('--accent', channel.accent);
  root.setProperty('--accent-soft', channel.soft);
  root.setProperty('--accent-glow', channel.glow);
  root.setProperty('--hair', channel.hair);
}

function ChannelLed() {
  const [index, setIndex] = useState(0);

  const handleClick = () => {
    const next = (index + 1) % CHANNELS.length;
    setIndex(next);
    applyChannel(CHANNELS[next]);
  };

  return (
    <button
      type="button"
      className="led"
      onClick={handleClick}
      title={`Probe: ${CHANNELS[index].name} — click to switch channel`}
      aria-label="Switch signal channel color"
    />
  );
}

export default ChannelLed;

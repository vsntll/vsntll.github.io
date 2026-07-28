import { useState } from 'react';

// Oscilloscope-probe-style color presets. Each click swaps the whole
// site's accent color by writing these onto :root's CSS custom
// properties — an easter egg for anyone who clicks the blinking LED.
const CHANNELS = [
  { name: 'CH1', accent: '#9fb4c7', soft: 'rgba(159, 180, 199, 0.14)', glow: 'rgba(159, 180, 199, 0.5)', hair: 'rgba(159, 180, 199, 0.12)' },
  { name: 'CH2', accent: '#e0b579', soft: 'rgba(224, 181, 121, 0.14)', glow: 'rgba(224, 181, 121, 0.5)', hair: 'rgba(224, 181, 121, 0.12)' },
  { name: 'CH3', accent: '#8fcf9a', soft: 'rgba(143, 207, 154, 0.14)', glow: 'rgba(143, 207, 154, 0.5)', hair: 'rgba(143, 207, 154, 0.12)' },
  { name: 'CH4', accent: '#cf93d6', soft: 'rgba(207, 147, 214, 0.14)', glow: 'rgba(207, 147, 214, 0.5)', hair: 'rgba(207, 147, 214, 0.12)' },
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

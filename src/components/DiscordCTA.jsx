import { DISCORD_URL } from '../constants.js'
import { DiscordIcon } from './Navbar.jsx'

export default function DiscordCTA({ title = 'Join the OpenOxide Discord', body = 'Get Beta v-0.1.20 help, shape the roadmap and talk self-hosting, deploys and any-stack workflows with the people building it.', compact = false }) {
  return (
    <div className={`discord-card ${compact ? 'discord-card--compact' : ''}`} data-reveal>
      <div className="discord-card__glow" aria-hidden="true" />
      <div className="discord-card__icon"><DiscordIcon size={28} /></div>
      <div className="discord-card__text">
        <h3>{title}</h3>
        <p>{body}</p>
      </div>
      <a className="btn btn--discord" href={DISCORD_URL} target="_blank" rel="noreferrer">
        <DiscordIcon /> Join our Discord Community →
      </a>
    </div>
  )
}

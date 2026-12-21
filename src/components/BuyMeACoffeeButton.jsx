import { BUY_ME_A_COFFEE_URL } from '../constants.js'

export default function BuyMeACoffeeButton({ className = '' }) {
  return (
    <a
      className={`bmc-btn${className ? ` ${className}` : ''}`}
      href={BUY_ME_A_COFFEE_URL}
      target="_blank"
      rel="noreferrer"
      aria-label="Buy me a coffee on Buy Me a Coffee"
    >
      <svg className="bmc-btn__icon" viewBox="0 0 884 1279" aria-hidden="true">
        <path
          fill="#FFFFFF"
          stroke="#000000"
          strokeWidth="62"
          strokeLinejoin="round"
          d="M791.109 297.518L790.231 297.002L788.201 296.383C789.018 297.072 790.04 297.472 791.109 297.518ZM219.992 1084.74C224.229 1126.94 259.656 1159 302.063 1159H581.937C624.344 1159 659.771 1126.94 664.008 1084.74L721 517H163L219.992 1084.74Z"
        />
        <path
          fill="#000000"
          d="M800.6 322H83.4C64.9537 322 50 336.954 50 355.4V426.6C50 445.046 64.9537 460 83.4 460H107.6L161.2 1094.6C167.1 1164.6 225.7 1218 295.9 1218H588.1C658.3 1218 716.9 1164.6 722.8 1094.6L776.4 460H800.6C819.046 460 834 445.046 834 426.6V355.4C834 336.954 819.046 322 800.6 322ZM658.4 1089.2C655.3 1125.9 624.6 1154 587.8 1154H296.2C259.4 1154 228.7 1125.9 225.6 1089.2L172.5 460H711.5L658.4 1089.2ZM770 396H114V386H770V396Z"
        />
        <path
          fill="#FFFFFF"
          stroke="#000000"
          strokeWidth="62"
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M124 352L179 194C187 171 209 156 233 156H651C675 156 697 171 705 194L760 352H124Z"
        />
        <path
          fill="#FFDD00"
          d="M276 694C352 652 440 726 516 688C570 661 612 678 648 704L620 1034C617 1072 585 1102 547 1102H337C299 1102 267 1072 264 1034L238 724C250 712 262 702 276 694Z"
        />
      </svg>
      <span>Buy me a coffee</span>
    </a>
  )
}

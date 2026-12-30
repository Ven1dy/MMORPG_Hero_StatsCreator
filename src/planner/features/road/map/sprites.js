/**
 * Рисунки для карты: деревья, дом, пирамида, замок.
 */

export const pine = c => `<ellipse cx="2" cy="1" rx="13" ry="3.500" fill="#2f1b0c" opacity=".28"/>
  <path d="M-2-5h4v6h-4z" fill="#5b3e1d"/>
  <path d="M0-42l9 15H5l8 12H7l8 12h-30l8-12h-6l8-12h-4z" fill="${c}" stroke="#1f2c14" stroke-width="1.400" stroke-linejoin="round"/>
  <path d="M0-42l9 15H5l8 12H7l8 12H1z" fill="#000" opacity=".25"/>`;

export const oak = c => `<ellipse cx="2" cy="1" rx="15" ry="4" fill="#2f1b0c" opacity=".28"/>
  <path d="M-3-10h6V1h-6z" fill="#5b3e1d"/>
  <path d="M-14-14q-6-12 6-15 2-12 14-8 12-1 9 11 6 9-5 13-14 5-24-1z" fill="${c}" stroke="#26331a" stroke-width="1.500"/>
  <path d="M6-37q12-1 9 11 6 9-5 13-8 3-15 2 14-6 11-26z" fill="#000" opacity=".22"/>
  <path d="M-9-25q2-6 8-6" stroke="#fff" stroke-width="2" opacity=".45" fill="none"/>`;

export const PALM =
  '<ellipse cx="4" cy="1" rx="12" ry="3" fill="#5b3e1d" opacity=".3"/><path d="M0 0q-2-16 5-28" stroke="#7a5226" stroke-width="4" fill="none"/><path d="M5-28q-14-10-20 4 10-6 20-4zM5-28q2-14 18-8-10 0-18 8zM5-28q14-2 15 12-6-8-15-12zM5-28q-10 0-12 14 6-10 12-14z" fill="#5f7f2f" stroke="#2c3b14" stroke-width="1.200"/>';

export const house = r => `<path d="M-13-14H13V0H-13z" fill="#ecd9ac" stroke="#2f1b0c" stroke-width="1.600"/>
  <path d="M4-14h9V0H4z" fill="#000" opacity=".18"/>
  <path d="M-17-13L0-30 17-13z" fill="${r}" stroke="#2f1b0c" stroke-width="1.600"/>
  <path d="M0-30l17 17H5z" fill="#000" opacity=".25"/>
  <path d="M-4-9h7v9h-7z" fill="#4a2a12"/>`;

export const PYRAMID =
  '<ellipse cx="6" cy="1" rx="38" ry="6" fill="#5b3e1d" opacity=".28"/><path d="M-32 0L0-42 32 0z" fill="#e3bd6c"/><path d="M0-42L32 0H8z" fill="#a97a35"/><path d="M-32 0L0-42 32 0zM0-42L8 0M-22-13l27 0M-13-25l17 0" fill="none" stroke="#3b2408" stroke-width="1.800"/>';

export const CASTLE =
  '<ellipse cx="4" cy="2" rx="50" ry="8" fill="#2f1b0c" opacity=".35"/><g stroke="#1b0f08" stroke-width="1.800" stroke-linejoin="round"><path d="M-34 0V-34h7v6h7v-6h8v6h8v-6h8v6h8v-6h8v6h7v-6h7V0z" fill="#7c6f6b"/><path d="M-40 2V-52h16V2zM24 2V-52h16V2z" fill="#8f827c"/><path d="M-10-28V-72H12v44z" fill="#978a83"/><path d="M-44-50l12-26 12 26zM20-50l12-26 12 26zM-15-70L1-104 17-70z" fill="#8d1f1f"/><path d="M-7 0V-16q7-10 14 0V0z" fill="#22120a"/></g><path d="M32-52v54h8V-52zM4-72v44h8V-72zM-30-52v54h6V-52zM1-104l16 34H5zM32-76l12 26h-9zM-32-76l12 26h-9z" fill="#000" opacity=".28"/><path d="M-34-40h4v8h-4zM30-40h4v8h-4zM-3-58h5v9h-5z" fill="#ffc34d"/><path d="M1-104v-16l14 5-14 5" fill="#c8332c" stroke="#1b0f08" stroke-width="1.500"/>';

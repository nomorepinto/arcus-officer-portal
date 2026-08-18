# Arcus Officer Portal

## Main function

Arcus Officer Portal is a web app for officers. It puts budget data, event trackers, and GitHub project cards on one site. An officer can read a summary on the home page. The officer can open a tab for full detail and actions.

Budget and tracker data live in the browser during a session. The data does not save after a page reload.

## Tabs

### Home

The home page is a dashboard. It shows the remaining budget and the last three transactions. It also shows the latest three events for Events, Posts, and Projects. Each card links to its tab.

### Budget

The budget tab shows total funds, spent funds, and remaining funds. It shows the full transaction list in a table. The officer can add a transaction with date, description, category, type, and amount. A new transaction updates the balance on the home page and the budget tab.

### Trackers

The trackers tab shows four event lists: Events, Posts, Projects, and Milestones. Each row shows the event name and target date. The officer can mark an event complete with a checkbox. The officer can add a new event with name and target date. Changes on this tab also appear on the home page.

### Projects

The projects tab shows GitHub repository cards. Each card uses a public GitHub URL. The app loads the repository preview image from GitHub. The app loads and renders the README. Edit the URL list in `src/app/projects/page.tsx` to change which repositories appear.

## Tech stack

### Core

- Next.js 16
- React 19
- TypeScript 5
- Tailwind CSS 4

### UI

- shadcn/ui
- Base UI
- Lucide React icons
- next-themes (dark mode)

### State and data

- Zustand (budget and tracker stores)

### Projects tab

- GitHub public API
- react-markdown
- remark-gfm
- rehype-raw
- rehype-sanitize

### Development

- ESLint
- Prettier
- Prettier Tailwind plugin

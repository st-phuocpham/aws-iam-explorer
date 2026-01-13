# AWS IAM Action Explorer

A modern React SPA application for exploring AWS IAM actions and permissions with a developer-centric dashboard interface.

## Features

- 🔍 **Service Search & Selection**: Browse and search through all AWS services
- 📊 **Actions Table**: Paginated table displaying IAM actions for selected services
- 🔎 **Action Search**: Real-time search functionality within actions
- 📄 **Action Details**: Detailed view of each IAM action with permissions and resource ARNs
- 🌙 **Dark Theme**: Modern developer-friendly dark interface
- 📱 **Responsive Design**: Works on desktop and mobile devices

## Technology Stack

- ⚛️ **React 19** with TypeScript
- ⚡ **Vite** for fast development and building
- 🎨 **Tailwind CSS** for styling
- 🎯 **Lucide React** for icons
- 📦 **pnpm** for package management

## Getting Started

### Prerequisites

- Node.js 18+ 
- pnpm (recommended) or npm

### Installation

1. Navigate to the project directory:
```bash
cd aws-iam-explorer
```

2. Install dependencies:
```bash
pnpm install
```

3. Start the development server:
```bash
pnpm dev
```

4. Open [http://localhost:5173](http://localhost:5173) in your browser

## Usage

1. **Select a Service**: Use the dropdown to search and select an AWS service
2. **Browse Actions**: View the paginated table of IAM actions for the selected service
3. **Search Actions**: Use the search box to filter actions by name
4. **View Details**: Click on any action name to see detailed information

## Project Structure

```
src/
├── components/
│   ├── ServiceSelector.tsx    # AWS service selection dropdown
│   ├── ActionsTable.tsx       # Paginated actions table
│   └── ActionDetail.tsx       # Action details modal
├── types/
│   └── index.ts              # TypeScript type definitions
├── utils/
│   └── api.ts                # API utilities for fetching JSON data
├── App.tsx                   # Main application component
└── main.tsx                  # Application entry point
```

## Data Structure

The application loads data from JSON files located in `/public/json/`:

- `services-master.json` - Index of all AWS services
- `{service}-actions-master.json` - Actions for each service  
- `{service}/{action}.json` - Detailed information for each action

## Build

To build the application for production:

```bash
pnpm build
```

The built files will be in the `dist/` directory.

## Development

- The application uses Vite's hot module replacement for fast development
- TypeScript provides type safety and better developer experience
- Tailwind CSS with custom dark theme configuration
- ESLint configured for code quality

## License

This project is open source and available under the [MIT License](LICENSE).

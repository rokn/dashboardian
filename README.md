# Dashboardian

A highly customizable dashboard interface designed for secondary displays, including e-ink displays. Built with React, Bun, and Electron, featuring a robust plugin system for creating custom widgets.

## Features

- 🎨 **Flexible Layout System**: Drag-and-drop widgets with multiple size options
- 🔌 **Plugin Architecture**: Extensible widget system for custom functionality
- 🎯 **Theme Support**: Dark, light, and e-ink optimized themes
- 💾 **Local Storage**: Persistent dashboard configurations
- ⏱️ **Refresh Management**: Configurable refresh intervals per widget
- 📱 **E-ink Display Support**: Optimized rendering for e-ink displays

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) (latest version)
- Node.js 18+ (for Electron compatibility)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/dashboardian.git
cd dashboardian

# Install dependencies
bun install
```

### Development

```bash
# Run in development mode with hot reload
bun run dev
```

### Building

```bash
# Build for production
bun run build

# Package for distribution
bun run dist        # All platforms
bun run dist:mac    # macOS only
bun run dist:win    # Windows only
bun run dist:linux  # Linux only
```

## Creating Custom Widgets

Widgets are implemented as plugins. Here's a basic example:

```typescript
import React from 'react'
import { WidgetPlugin, WidgetProps } from './src/renderer/types'

const MyWidget: React.FC<WidgetProps> = ({ theme, config, onConfigChange }) => {
  return (
    <div style={{ padding: theme.spacing.md }}>
      <h2 style={{ color: theme.colors.text }}>My Custom Widget</h2>
      {/* Your widget content */}
    </div>
  )
}

export const myWidgetPlugin: WidgetPlugin = {
  id: 'my-widget',
  name: 'My Widget',
  version: '1.0.0',
  supportedSizes: ['small', 'medium', 'large'],
  defaultSize: 'medium',
  component: MyWidget,
  defaultConfig: {}
}
```

## Widget Sizes

Widgets can support the following sizes:
- `small`: 2x2 grid units
- `medium`: 4x3 grid units
- `large`: 6x4 grid units
- `full-width`: 12x3 grid units
- `full-height`: 4x8 grid units
- `full-screen`: 12x8 grid units

## Themes

The dashboard includes three built-in themes:
- **Dark**: Default dark theme
- **Light**: Light theme for bright environments
- **E-ink**: Optimized for e-ink displays (high contrast, no animations)

## Configuration

Dashboard configurations are automatically saved to local storage. You can also:
- Export configurations as JSON files
- Import configurations from JSON files
- Share dashboard layouts between devices

## Project Structure

```
dashboardian/
├── src/
│   ├── main/              # Electron main process
│   ├── renderer/          # React application
│   │   ├── components/    # Core UI components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── services/      # Core services
│   │   ├── themes/        # Theme definitions
│   │   └── types/         # TypeScript types
│   └── plugins/           # Widget plugins
│       └── example/       # Example plugin
├── electron.vite.config.ts # Vite configuration
├── package.json
└── README.md
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see LICENSE file for details

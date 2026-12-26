import type { Preview } from '@storybook/react-vite'
import '../src/design/styles/index.css'

document.documentElement.lang = 'fr'

export default {
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    backgrounds: { disable: true },
    options: { storySort: { method: 'alphabetical' } },
    viewport: {
      options: {
        upright: { name: 'Téléphone debout', styles: { width: '390px', height: '844px' }, type: 'mobile' },
        small: { name: 'Petit téléphone', styles: { width: '320px', height: '568px' }, type: 'mobile' },
        sideways: { name: 'Téléphone couché', styles: { width: '844px', height: '390px' }, type: 'mobile' },
      },
    },
  },
} satisfies Preview

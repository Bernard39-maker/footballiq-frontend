import { extendTheme, type ThemeConfig } from '@chakra-ui/react'

const config: ThemeConfig = {
  initialColorMode: 'dark',
  useSystemColorMode: false,
}

const theme = extendTheme({
  config,
  colors: {
    brand: {
      green: '#22c55e',
      greenDark: '#16a34a',
      amber: '#f59e0b',
      dark: '#0f172a',
      darker: '#020617',
      card: '#1e293b',
      border: '#334155',
    },
  },
  fonts: {
    heading: `'Inter', sans-serif`,
    body: `'Inter', sans-serif`,
  },
  styles: {
    global: (props: any) => ({
      body: {
        bg: props.colorMode === 'dark' ? '#0f172a' : '#f8fafc',
        color: props.colorMode === 'dark' ? '#f1f5f9' : '#0f172a',
      },
    }),
  },
  components: {
    Button: {
      variants: {
        green: {
          bg: 'brand.green',
          color: 'white',
          _hover: { bg: 'brand.greenDark' },
        },
      },
    },
  },
})

export default theme
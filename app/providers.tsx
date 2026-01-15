'use client'

import { ChakraProvider, extendTheme } from '@chakra-ui/react'

// 配置Chakra主题，启用颜色模式切换并持久化到localStorage
const theme = extendTheme({
  config: {
    initialColorMode: 'light',
    useSystemColorMode: false,
  },
})

export function Providers({ children }: { children: React.ReactNode }) {
  return <ChakraProvider theme={theme}>{children}</ChakraProvider>
}

// 注意：不导出theme，避免在服务端组件中误用导致编译报错
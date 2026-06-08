import {
  Modal, ModalOverlay, ModalContent, ModalHeader,
  ModalCloseButton, ModalBody, Tabs, TabList, Tab,
  TabPanels, TabPanel, VStack, FormControl, FormLabel,
  Input, Button, Text, Divider, HStack, useToast,
  FormErrorMessage
} from '@chakra-ui/react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuthStore } from '../../store/authStore'
import { FcGoogle } from 'react-icons/fc'

const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
})

const registerSchema = z.object({
  username: z.string().min(3, 'At least 3 characters').max(30),
  email: z.string().email('Invalid email'),
  password: z.string()
    .min(8, 'At least 8 characters')
    .regex(/[A-Z]/, 'Must contain uppercase')
    .regex(/[0-9]/, 'Must contain a number'),
})

type LoginForm = z.infer<typeof loginSchema>
type RegisterForm = z.infer<typeof registerSchema>

interface Props {
  isOpen: boolean
  onClose: () => void
}

export default function AuthModal({ isOpen, onClose }: Props) {
  const { login, register, isLoading } = useAuthStore()
  const toast = useToast()

  const loginForm = useForm<LoginForm>({ resolver: zodResolver(loginSchema) })
  const registerForm = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) })

  const handleLogin = async (data: LoginForm) => {
    try {
      await login(data.email, data.password)
      toast({ title: 'Welcome back!', status: 'success', duration: 3000 })
      onClose()
    } catch (err: any) {
      toast({
        title: err.response?.data?.error || 'Login failed',
        status: 'error',
        duration: 4000,
      })
    }
  }

  const handleRegister = async (data: RegisterForm) => {
    try {
      await register(data.username, data.email, data.password)
      toast({ title: 'Account created! Welcome!', status: 'success', duration: 3000 })
      onClose()
    } catch (err: any) {
      toast({
        title: err.response?.data?.error || 'Registration failed',
        status: 'error',
        duration: 4000,
      })
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered size="md">
      <ModalOverlay backdropFilter="blur(4px)" />
      <ModalContent bg="#1e293b" border="1px" borderColor="#334155">
        <ModalHeader textAlign="center" pt={8}>
          <Text fontSize="2xl">⚽</Text>
          <Text fontWeight={700} color="green.400">FootballIQ</Text>
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody pb={8}>
          <Tabs isFitted colorScheme="green">
            <TabList mb={6}>
              <Tab>Log In</Tab>
              <Tab>Sign Up</Tab>
            </TabList>

            <TabPanels>
              {/* LOGIN */}
              <TabPanel px={0}>
                <VStack spacing={4} as="form" onSubmit={loginForm.handleSubmit(handleLogin)}>
                  <FormControl isInvalid={!!loginForm.formState.errors.email}>
                    <FormLabel fontSize="sm">Email</FormLabel>
                    <Input
                      {...loginForm.register('email')}
                      placeholder="you@example.com"
                      bg="#0f172a"
                      border="1px"
                      borderColor="#334155"
                      _focus={{ borderColor: 'green.400' }}
                    />
                    <FormErrorMessage>{loginForm.formState.errors.email?.message}</FormErrorMessage>
                  </FormControl>

                  <FormControl isInvalid={!!loginForm.formState.errors.password}>
                    <FormLabel fontSize="sm">Password</FormLabel>
                    <Input
                      {...loginForm.register('password')}
                      type="password"
                      placeholder="••••••••"
                      bg="#0f172a"
                      border="1px"
                      borderColor="#334155"
                      _focus={{ borderColor: 'green.400' }}
                    />
                    <FormErrorMessage>{loginForm.formState.errors.password?.message}</FormErrorMessage>
                  </FormControl>

                  <Text
                    fontSize="xs"
                    color="green.400"
                    alignSelf="flex-end"
                    cursor="pointer"
                    _hover={{ textDecoration: 'underline' }}
                  >
                    Forgot password?
                  </Text>

                  <Button
                    type="submit"
                    w="full"
                    bg="green.400"
                    color="white"
                    _hover={{ bg: 'green.500' }}
                    isLoading={isLoading}
                  >
                    Log In
                  </Button>

                  <HStack w="full">
                    <Divider borderColor="#334155" />
                    <Text fontSize="xs" color="gray.500" whiteSpace="nowrap">or continue with</Text>
                    <Divider borderColor="#334155" />
                  </HStack>

                  <Button
                    w="full"
                    variant="outline"
                    borderColor="#334155"
                    leftIcon={<FcGoogle size={18} />}
                    _hover={{ bg: '#0f172a' }}
                  >
                    Google
                  </Button>
                </VStack>
              </TabPanel>

              {/* REGISTER */}
              <TabPanel px={0}>
                <VStack spacing={4} as="form" onSubmit={registerForm.handleSubmit(handleRegister)}>
                  <FormControl isInvalid={!!registerForm.formState.errors.username}>
                    <FormLabel fontSize="sm">Username</FormLabel>
                    <Input
                      {...registerForm.register('username')}
                      placeholder="cooluser123"
                      bg="#0f172a"
                      border="1px"
                      borderColor="#334155"
                      _focus={{ borderColor: 'green.400' }}
                    />
                    <FormErrorMessage>{registerForm.formState.errors.username?.message}</FormErrorMessage>
                  </FormControl>

                  <FormControl isInvalid={!!registerForm.formState.errors.email}>
                    <FormLabel fontSize="sm">Email</FormLabel>
                    <Input
                      {...registerForm.register('email')}
                      placeholder="you@example.com"
                      bg="#0f172a"
                      border="1px"
                      borderColor="#334155"
                      _focus={{ borderColor: 'green.400' }}
                    />
                    <FormErrorMessage>{registerForm.formState.errors.email?.message}</FormErrorMessage>
                  </FormControl>

                  <FormControl isInvalid={!!registerForm.formState.errors.password}>
                    <FormLabel fontSize="sm">Password</FormLabel>
                    <Input
                      {...registerForm.register('password')}
                      type="password"
                      placeholder="••••••••"
                      bg="#0f172a"
                      border="1px"
                      borderColor="#334155"
                      _focus={{ borderColor: 'green.400' }}
                    />
                    <FormErrorMessage>{registerForm.formState.errors.password?.message}</FormErrorMessage>
                  </FormControl>

                  <Button
                    type="submit"
                    w="full"
                    bg="green.400"
                    color="white"
                    _hover={{ bg: 'green.500' }}
                    isLoading={isLoading}
                  >
                    Create Account
                  </Button>

                  <HStack w="full">
                    <Divider borderColor="#334155" />
                    <Text fontSize="xs" color="gray.500" whiteSpace="nowrap">or continue with</Text>
                    <Divider borderColor="#334155" />
                  </HStack>

                  <Button
                    w="full"
                    variant="outline"
                    borderColor="#334155"
                    leftIcon={<FcGoogle size={18} />}
                    _hover={{ bg: '#0f172a' }}
                  >
                    Google
                  </Button>
                </VStack>
              </TabPanel>
            </TabPanels>
          </Tabs>
        </ModalBody>
      </ModalContent>
    </Modal>
  )
}
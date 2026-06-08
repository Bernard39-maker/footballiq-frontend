import {
  Box, Flex, Text, Button, HStack, IconButton,
  useColorMode, useDisclosure, Avatar, Menu,
  MenuButton, MenuList, MenuItem, MenuDivider,
  Drawer, DrawerOverlay, DrawerContent, DrawerCloseButton,
  DrawerBody, VStack, useColorModeValue
} from '@chakra-ui/react'
import { FiSun, FiMoon, FiMenu } from 'react-icons/fi'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import AuthModal from '../auth/AuthModal'

export default function Navbar() {
  const { colorMode, toggleColorMode } = useColorMode()
  const { isAuthenticated, user, logout } = useAuthStore()
  const { isOpen: isAuthOpen, onOpen: onAuthOpen, onClose: onAuthClose } = useDisclosure()
  const { isOpen: isDrawerOpen, onOpen: onDrawerOpen, onClose: onDrawerClose } = useDisclosure()
  const navigate = useNavigate()

  const bg = useColorModeValue('white', '#0f172a')
  const borderColor = useColorModeValue('gray.200', '#334155')

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Clips', path: '/clips' },
    ...(isAuthenticated ? [{ label: 'Dashboard', path: '/dashboard' }] : []),
    ...(user?.role === 'admin' ? [{ label: 'Admin', path: '/admin' }] : []),
  ]

  return (
    <>
      <Box
        position="sticky"
        top={0}
        zIndex={100}
        bg={bg}
        borderBottom="1px"
        borderColor={borderColor}
        px={6}
        py={3}
      >
        <Flex align="center" justify="space-between" maxW="1400px" mx="auto">

          {/* Logo */}
          <Link to="/">
            <HStack spacing={2}>
              <Text fontSize="22px">⚽</Text>
              <Text fontWeight={700} fontSize="xl" color="green.400">
                FootballIQ
              </Text>
            </HStack>
          </Link>

          {/* Desktop nav links */}
          <HStack spacing={6} display={{ base: 'none', md: 'flex' }}>
            {navLinks.map((link) => (
              <Link key={link.path} to={link.path}>
                <Text
                  fontSize="sm"
                  fontWeight={500}
                  _hover={{ color: 'green.400' }}
                  transition="color 0.2s"
                >
                  {link.label}
                </Text>
              </Link>
            ))}
          </HStack>

          {/* Right side */}
          <HStack spacing={3}>
            <IconButton
              aria-label="Toggle color mode"
             icon={colorMode === 'dark' ? <FiSun /> : <FiMoon />}
              onClick={toggleColorMode}
              variant="ghost"
              size="sm"
            />

            {isAuthenticated ? (
              <Menu>
                <MenuButton>
                  <Avatar
                    size="sm"
                    name={user?.username}
                    src={user?.avatar}
                    bg="green.400"
                    cursor="pointer"
                  />
                </MenuButton>
                <MenuList>
                  <MenuItem onClick={() => navigate('/profile')}>Profile</MenuItem>
                  <MenuItem onClick={() => navigate('/dashboard')}>Dashboard</MenuItem>
                  <MenuDivider />
                  <MenuItem onClick={handleLogout} color="red.400">Logout</MenuItem>
                </MenuList>
              </Menu>
            ) : (
              <Button
                size="sm"
                bg="green.400"
                color="white"
                _hover={{ bg: 'green.500' }}
                onClick={onAuthOpen}
              >
                Get Started
              </Button>
            )}

            {/* Mobile hamburger */}
            <IconButton
              aria-label="Open menu"
              icon={<FiMenu />}
              variant="ghost"
              display={{ base: 'flex', md: 'none' }}
              onClick={onDrawerOpen}
            />
          </HStack>
        </Flex>
      </Box>

      {/* Mobile drawer */}
      <Drawer isOpen={isDrawerOpen} placement="right" onClose={onDrawerClose}>
        <DrawerOverlay />
        <DrawerContent bg={bg}>
          <DrawerCloseButton />
          <DrawerBody pt={12}>
            <VStack align="start" spacing={6}>
              {navLinks.map((link) => (
                <Link key={link.path} to={link.path} onClick={onDrawerClose}>
                  <Text fontSize="lg" fontWeight={500} _hover={{ color: 'green.400' }}>
                    {link.label}
                  </Text>
                </Link>
              ))}
              {!isAuthenticated && (
                <Button
                  w="full"
                  bg="green.400"
                  color="white"
                  _hover={{ bg: 'green.500' }}
                  onClick={() => { onDrawerClose(); onAuthOpen() }}
                >
                  Get Started
                </Button>
              )}
            </VStack>
          </DrawerBody>
        </DrawerContent>
      </Drawer>

      <AuthModal isOpen={isAuthOpen} onClose={onAuthClose} />
    </>
  )
}
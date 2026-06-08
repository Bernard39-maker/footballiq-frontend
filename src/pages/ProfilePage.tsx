import {
  Box, Container, VStack, HStack, Text, Button,
  Avatar, Input, Textarea, FormControl, FormLabel,
  SimpleGrid, Divider, useColorModeValue, useToast,
  Switch, Badge
} from '@chakra-ui/react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useAuthStore } from '../store/authStore'
import api from '../services/api'

export default function ProfilePage() {
  const { user, loadUser } = useAuthStore()
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const toast = useToast()

  const bg = useColorModeValue('#f8fafc', '#020617')
  const cardBg = useColorModeValue('white', '#1e293b')
  const border = useColorModeValue('gray.200', '#334155')

  const { register, handleSubmit } = useForm({
    defaultValues: {
      username: user?.username || '',
      bio: user?.bio || '',
      favoriteTeam: user?.favoriteTeam || '',
    },
  })

  const onSubmit = async (data: any) => {
    setIsSaving(true)
    try {
      await api.put('/users/profile', data)
      await loadUser()
      toast({ title: 'Profile updated!', status: 'success', duration: 3000 })
      setIsEditing(false)
    } catch (err: any) {
      toast({
        title: err.response?.data?.error || 'Failed to update profile',
        status: 'error',
        duration: 4000,
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Box bg={bg} minH="100vh" py={8} px={6}>
      <Container maxW="3xl">
        <VStack spacing={6} align="stretch">

          {/* Profile Card */}
          <Box bg={cardBg} border="1px" borderColor={border} borderRadius="xl" p={8}>
            <VStack spacing={6}>
              <Avatar
                size="2xl"
                name={user?.username}
                src={user?.avatar}
                bg="green.400"
              />
              <VStack spacing={1} textAlign="center">
                <HStack>
                  <Text fontSize="xl" fontWeight={700}>{user?.username}</Text>
                  <Badge colorScheme={user?.role === 'admin' ? 'red' : 'green'}>
                    {user?.role}
                  </Badge>
                </HStack>
                <Text color="gray.500" fontSize="sm">{user?.email}</Text>
                {user?.favoriteTeam && (
                  <Text color="green.400" fontSize="sm">❤️ {user.favoriteTeam}</Text>
                )}
                {user?.bio && (
                  <Text color="gray.400" fontSize="sm" maxW="sm" textAlign="center">
                    {user.bio}
                  </Text>
                )}
              </VStack>

              {/* Stats */}
              <SimpleGrid columns={3} spacing={6} w="full" pt={2}>
                <VStack spacing={0} textAlign="center">
                  <Text fontWeight={700} fontSize="xl" color="green.400">
                    {user?.stats.videosAnalyzed}
                  </Text>
                  <Text fontSize="xs" color="gray.500">Videos</Text>
                </VStack>
                <VStack spacing={0} textAlign="center">
                  <Text fontWeight={700} fontSize="xl" color="green.400">
                    {user?.stats.clipsGenerated}
                  </Text>
                  <Text fontSize="xs" color="gray.500">Clips</Text>
                </VStack>
                <VStack spacing={0} textAlign="center">
                  <Text fontWeight={700} fontSize="xl" color="green.400">
                    {user?.stats.clipsShared}
                  </Text>
                  <Text fontSize="xs" color="gray.500">Shared</Text>
                </VStack>
              </SimpleGrid>

              <Button
                size="sm"
                variant="outline"
                borderColor={border}
                onClick={() => setIsEditing(!isEditing)}
              >
                {isEditing ? 'Cancel' : 'Edit Profile'}
              </Button>
            </VStack>
          </Box>

          {/* Edit Form */}
          {isEditing && (
            <Box bg={cardBg} border="1px" borderColor={border} borderRadius="xl" p={6}>
              <Text fontWeight={600} mb={6}>Edit Profile</Text>
              <VStack spacing={4} as="form" onSubmit={handleSubmit(onSubmit)}>
                <FormControl>
                  <FormLabel fontSize="sm">Username</FormLabel>
                  <Input
                    {...register('username')}
                    bg={bg}
                    border="1px"
                    borderColor={border}
                    _focus={{ borderColor: 'green.400' }}
                  />
                </FormControl>

                <FormControl>
                  <FormLabel fontSize="sm">Favorite Team</FormLabel>
                  <Input
                    {...register('favoriteTeam')}
                    placeholder="e.g. Manchester United"
                    bg={bg}
                    border="1px"
                    borderColor={border}
                    _focus={{ borderColor: 'green.400' }}
                  />
                </FormControl>

                <FormControl>
                  <FormLabel fontSize="sm">Bio</FormLabel>
                  <Textarea
                    {...register('bio')}
                    placeholder="Tell us about yourself..."
                    bg={bg}
                    border="1px"
                    borderColor={border}
                    _focus={{ borderColor: 'green.400' }}
                    rows={3}
                  />
                </FormControl>

                <Button
                  type="submit"
                  w="full"
                  bg="green.400"
                  color="white"
                  _hover={{ bg: 'green.500' }}
                  isLoading={isSaving}
                >
                  Save Changes
                </Button>
              </VStack>
            </Box>
          )}

          {/* Preferences */}
          <Box bg={cardBg} border="1px" borderColor={border} borderRadius="xl" p={6}>
            <Text fontWeight={600} mb={6}>Preferences</Text>
            <VStack spacing={4} align="stretch">
              <HStack justify="space-between">
                <VStack align="start" spacing={0}>
                  <Text fontSize="sm" fontWeight={500}>Email Notifications</Text>
                  <Text fontSize="xs" color="gray.500">Receive updates about your videos</Text>
                </VStack>
                <Switch
                  colorScheme="green"
                  defaultChecked={user?.preferences.emailNotifications}
                />
              </HStack>
              <Divider borderColor={border} />
              <HStack justify="space-between">
                <VStack align="start" spacing={0}>
                  <Text fontSize="sm" fontWeight={500}>Auto Play</Text>
                  <Text fontSize="xs" color="gray.500">Automatically play next clip</Text>
                </VStack>
                <Switch
                  colorScheme="green"
                  defaultChecked={user?.preferences.autoPlay}
                />
              </HStack>
            </VStack>
          </Box>

        </VStack>
      </Container>
    </Box>
  )
}
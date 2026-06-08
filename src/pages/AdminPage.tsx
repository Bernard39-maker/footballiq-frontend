import {
  Box, Container, VStack, HStack, Text, SimpleGrid,
  Table, Thead, Tbody, Tr, Th, Td, Badge, Button,
  Tabs, TabList, Tab, TabPanels, TabPanel, Input,
  InputGroup, InputLeftElement, Avatar, Select,
  useColorModeValue, useToast, Spinner, Center,
  IconButton, Tooltip, Modal, ModalOverlay,
  ModalContent, ModalHeader, ModalBody, ModalFooter,
  ModalCloseButton, useDisclosure, Textarea
} from '@chakra-ui/react'
import { useEffect, useState } from 'react'
import { FiTrash2, FiUserX, FiUserCheck, FiRefreshCw } from 'react-icons/fi'
import { FiSearch } from 'react-icons/fi'
import api from '../services/api'
import type { User, Video, Clip } from '../types/index'

function StatCard({ label, value, icon, color = 'green' }: {
  label: string; value: number | string; icon: string; color?: string
}) {
  const bg = useColorModeValue('white', '#1e293b')
  const border = useColorModeValue('gray.200', '#334155')
  return (
    <Box bg={bg} border="1px" borderColor={border} borderRadius="xl" p={5}>
      <HStack justify="space-between">
        <VStack align="start" spacing={0}>
          <Text fontSize="xs" color="gray.500">{label}</Text>
          <Text fontSize="2xl" fontWeight={700} color={`${color}.400`}>{value}</Text>
        </VStack>
        <Text fontSize="2xl">{icon}</Text>
      </HStack>
    </Box>
  )
}

export default function AdminPage() {
  const [users, setUsers] = useState<User[]>([])
  const [videos, setVideos] = useState<Video[]>([])
  const [clips, setClips] = useState<Clip[]>([])
  const [analytics, setAnalytics] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [userSearch, setUserSearch] = useState('')
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [banReason, setBanReason] = useState('')
  const { isOpen, onOpen, onClose } = useDisclosure()
  const toast = useToast()

  const bg = useColorModeValue('#f8fafc', '#020617')
  const cardBg = useColorModeValue('white', '#1e293b')
  const border = useColorModeValue('gray.200', '#334155')

  useEffect(() => {
    fetchAll()
  }, [])

  const fetchAll = async () => {
    setIsLoading(true)
    try {
      const [usersRes, videosRes, clipsRes, analyticsRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/videos'),
        api.get('/admin/clips'),
        api.get('/admin/analytics'),
      ])
      setUsers(usersRes.data.users || [])
      setVideos(videosRes.data.videos || [])
      setClips(clipsRes.data.clips || [])
      setAnalytics(analyticsRes.data || null)
    } catch {
      toast({ title: 'Failed to load admin data', status: 'error', duration: 3000 })
    } finally {
      setIsLoading(false)
    }
  }

  const handleBanUser = async () => {
    if (!selectedUser) return
    try {
      await api.patch(`/admin/users/${selectedUser.id}/ban`, { reason: banReason })
      toast({ title: `User ${selectedUser.username} banned`, status: 'success', duration: 3000 })
      onClose()
      fetchAll()
    } catch {
      toast({ title: 'Failed to ban user', status: 'error', duration: 3000 })
    }
  }

  const handleUnbanUser = async (userId: string) => {
    try {
      await api.patch(`/admin/users/${userId}/unban`)
      toast({ title: 'User unbanned', status: 'success', duration: 3000 })
      fetchAll()
    } catch {
      toast({ title: 'Failed to unban user', status: 'error', duration: 3000 })
    }
  }

  const handleDeleteVideo = async (videoId: string) => {
    try {
      await api.delete(`/admin/videos/${videoId}`)
      toast({ title: 'Video deleted', status: 'success', duration: 3000 })
      fetchAll()
    } catch {
      toast({ title: 'Failed to delete video', status: 'error', duration: 3000 })
    }
  }

  const handleDeleteClip = async (clipId: string) => {
    try {
      await api.delete(`/admin/clips/${clipId}`)
      toast({ title: 'Clip deleted', status: 'success', duration: 3000 })
      fetchAll()
    } catch {
      toast({ title: 'Failed to delete clip', status: 'error', duration: 3000 })
    }
  }

  const handleRoleChange = async (userId: string, role: string) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role })
      toast({ title: 'Role updated', status: 'success', duration: 3000 })
      fetchAll()
    } catch {
      toast({ title: 'Failed to update role', status: 'error', duration: 3000 })
    }
  }

  const filteredUsers = users.filter(u =>
    u.username.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase())
  )

  if (isLoading) {
    return (
      <Center minH="80vh">
        <Spinner size="xl" color="green.400" thickness="3px" />
      </Center>
    )
  }

  return (
    <Box bg={bg} minH="100vh" py={8} px={6}>
      <Container maxW="7xl">
        <VStack spacing={8} align="stretch">

          {/* Header */}
          <HStack justify="space-between">
            <VStack align="start" spacing={0}>
              <Text fontSize="2xl" fontWeight={700}>Admin Panel</Text>
              <Text color="gray.500" fontSize="sm">Manage users, content and analytics</Text>
            </VStack>
            <Button
              leftIcon={<FiRefreshCw />}
              size="sm"
              variant="outline"
              borderColor={border}
              onClick={fetchAll}
            >
              Refresh
            </Button>
          </HStack>

          {/* Stats */}
          <SimpleGrid columns={{ base: 2, md: 4 }} spacing={4}>
            <StatCard label="Total Users" value={analytics?.totalUsers || users.length} icon="👥" />
            <StatCard label="Total Videos" value={analytics?.totalVideos || videos.length} icon="🎬" color="blue" />
            <StatCard label="Total Clips" value={analytics?.totalClips || clips.length} icon="✂️" color="purple" />
            <StatCard label="Active Today" value={analytics?.activeToday || 0} icon="🟢" color="orange" />
          </SimpleGrid>

          {/* Tabs */}
          <Tabs colorScheme="green">
            <TabList borderColor={border}>
              <Tab>Users ({users.length})</Tab>
              <Tab>Videos ({videos.length})</Tab>
              <Tab>Clips ({clips.length})</Tab>
              <Tab>Logs</Tab>
            </TabList>

            <TabPanels>

              {/* USERS */}
              <TabPanel px={0}>
                <VStack spacing={4} align="stretch">
                  <InputGroup maxW="300px">
                    <InputLeftElement><FiSearch color="gray.400" /></InputLeftElement>
                    <Input
                      placeholder="Search users..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      _focus={{ borderColor: 'green.400' }}
                    />
                  </InputGroup>

                  <Box bg={cardBg} border="1px" borderColor={border} borderRadius="xl" overflow="hidden">
                    <Table size="sm">
                      <Thead>
                        <Tr>
                          <Th>User</Th>
                          <Th>Role</Th>
                          <Th>Videos</Th>
                          <Th>Joined</Th>
                          <Th>Status</Th>
                          <Th>Actions</Th>
                        </Tr>
                      </Thead>
                      <Tbody>
                        {filteredUsers.map((user) => (
                          <Tr key={user.id}>
                            <Td>
                              <HStack spacing={3}>
                                <Avatar size="xs" name={user.username} bg="green.400" />
                                <VStack align="start" spacing={0}>
                                  <Text fontSize="sm" fontWeight={500}>{user.username}</Text>
                                  <Text fontSize="xs" color="gray.500">{user.email}</Text>
                                </VStack>
                              </HStack>
                            </Td>
                            <Td>
                              <Select
                                size="xs"
                                value={user.role}
                                onChange={(e) => handleRoleChange(user.id, e.target.value)}
                                w="110px"
                              >
                                <option value="user">User</option>
                                <option value="moderator">Moderator</option>
                                <option value="admin">Admin</option>
                              </Select>
                            </Td>
                            <Td>
                              <Text fontSize="sm">{user.stats?.videosAnalyzed || 0}</Text>
                            </Td>
                            <Td>
                              <Text fontSize="xs" color="gray.500">
                                {new Date(user.createdAt).toLocaleDateString()}
                              </Text>
                            </Td>
                            <Td>
                              <Badge colorScheme={(user as any).isBanned ? 'red' : 'green'} fontSize="xs">
                                {(user as any).isBanned ? 'Banned' : 'Active'}
                              </Badge>
                            </Td>
                            <Td>
                              <HStack spacing={1}>
                                {(user as any).isBanned ? (
                                  <Tooltip label="Unban">
                                    <IconButton
                                      aria-label="Unban"
                                      icon={<FiUserCheck />}
                                      size="xs"
                                      colorScheme="green"
                                      variant="ghost"
                                      onClick={() => handleUnbanUser(user.id)}
                                    />
                                  </Tooltip>
                                ) : (
                                  <Tooltip label="Ban">
                                    <IconButton
                                      aria-label="Ban"
                                      icon={<FiUserX />}
                                      size="xs"
                                      colorScheme="red"
                                      variant="ghost"
                                      onClick={() => { setSelectedUser(user); onOpen() }}
                                    />
                                  </Tooltip>
                                )}
                              </HStack>
                            </Td>
                          </Tr>
                        ))}
                      </Tbody>
                    </Table>
                  </Box>
                </VStack>
              </TabPanel>

              {/* VIDEOS */}
              <TabPanel px={0}>
                <Box bg={cardBg} border="1px" borderColor={border} borderRadius="xl" overflow="hidden">
                  <Table size="sm">
                    <Thead>
                      <Tr>
                        <Th>Video</Th>
                        <Th>Status</Th>
                        <Th>Clips</Th>
                        <Th>Submitted</Th>
                        <Th>Actions</Th>
                      </Tr>
                    </Thead>
                    <Tbody>
                      {videos.map((video) => (
                        <Tr key={video.id}>
                          <Td maxW="300px">
                            <Text fontSize="sm" fontWeight={500} noOfLines={1}>
                              {video.title || 'Untitled'}
                            </Text>
                            <Text fontSize="xs" color="gray.500" noOfLines={1}>
                              {video.url}
                            </Text>
                          </Td>
                          <Td>
                            <Badge
                              colorScheme={video.status === 'completed' ? 'green' : video.status === 'failed' ? 'red' : 'yellow'}
                              fontSize="xs"
                            >
                              {video.status}
                            </Badge>
                          </Td>
                          <Td>
                            <Text fontSize="sm">{video.totalClips}</Text>
                          </Td>
                          <Td>
                            <Text fontSize="xs" color="gray.500">
                              {new Date(video.createdAt).toLocaleDateString()}
                            </Text>
                          </Td>
                          <Td>
                            <Tooltip label="Delete">
                              <IconButton
                                aria-label="Delete"
                                icon={<FiTrash2 />}
                                size="xs"
                                colorScheme="red"
                                variant="ghost"
                                onClick={() => handleDeleteVideo(video.id)}
                              />
                            </Tooltip>
                          </Td>
                        </Tr>
                      ))}
                    </Tbody>
                  </Table>
                </Box>
              </TabPanel>

              {/* CLIPS */}
              <TabPanel px={0}>
                <Box bg={cardBg} border="1px" borderColor={border} borderRadius="xl" overflow="hidden">
                  <Table size="sm">
                    <Thead>
                      <Tr>
                        <Th>Title</Th>
                        <Th>Category</Th>
                        <Th>Views</Th>
                        <Th>Created</Th>
                        <Th>Actions</Th>
                      </Tr>
                    </Thead>
                    <Tbody>
                      {clips.map((clip) => (
                        <Tr key={clip.id}>
                          <Td maxW="300px">
                            <Text fontSize="sm" fontWeight={500} noOfLines={1}>
                              {clip.title}
                            </Text>
                          </Td>
                          <Td>
                            <Badge colorScheme="green" fontSize="xs">
                              {clip.category.replace('_', ' ')}
                            </Badge>
                          </Td>
                          <Td>
                            <Text fontSize="sm">{clip.stats.views}</Text>
                          </Td>
                          <Td>
                            <Text fontSize="xs" color="gray.500">
                              {new Date(clip.createdAt).toLocaleDateString()}
                            </Text>
                          </Td>
                          <Td>
                            <Tooltip label="Delete">
                              <IconButton
                                aria-label="Delete"
                                icon={<FiTrash2 />}
                                size="xs"
                                colorScheme="red"
                                variant="ghost"
                                onClick={() => handleDeleteClip(clip.id)}
                              />
                            </Tooltip>
                          </Td>
                        </Tr>
                      ))}
                    </Tbody>
                  </Table>
                </Box>
              </TabPanel>

              {/* LOGS */}
              <TabPanel px={0}>
                <Box
                  bg="#020617"
                  border="1px"
                  borderColor={border}
                  borderRadius="xl"
                  p={6}
                  fontFamily="mono"
                  fontSize="sm"
                  minH="300px"
                >
                  <Text color="green.400">[INFO] FootballIQ Admin Panel loaded</Text>
                  <Text color="gray.500">[INFO] {users.length} users registered</Text>
                  <Text color="gray.500">[INFO] {videos.length} videos submitted</Text>
                  <Text color="gray.500">[INFO] {clips.length} clips generated</Text>
                  {videos.filter(v => v.status === 'failed').map(v => (
                    <Text key={v.id} color="red.400">
                      [ERROR] Video failed: {v.title || v.url}
                    </Text>
                  ))}
                  {videos.filter(v => v.status !== 'completed' && v.status !== 'failed').map(v => (
                    <Text key={v.id} color="yellow.400">
                      [PROCESSING] {v.title || v.url} — {v.processingProgress}%
                    </Text>
                  ))}
                </Box>
              </TabPanel>

            </TabPanels>
          </Tabs>

        </VStack>
      </Container>

      {/* Ban Modal */}
      <Modal isOpen={isOpen} onClose={onClose} isCentered>
        <ModalOverlay />
        <ModalContent bg={cardBg}>
          <ModalHeader>Ban {selectedUser?.username}?</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <Text fontSize="sm" color="gray.500">
                This will prevent the user from logging in. You can unban them later.
              </Text>
              <Textarea
                placeholder="Reason for ban (optional)"
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                _focus={{ borderColor: 'red.400' }}
              />
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>Cancel</Button>
            <Button colorScheme="red" onClick={handleBanUser}>Ban User</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

    </Box>
  )
}
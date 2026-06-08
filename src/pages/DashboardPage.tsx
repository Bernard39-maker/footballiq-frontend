import {
  Box, Container, VStack, HStack, Text, SimpleGrid,
  Badge, Flex, Button, Progress, Spinner, Center,
  useColorModeValue, Tabs, TabList, Tab, TabPanels,
  TabPanel, IconButton, Tooltip
} from '@chakra-ui/react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiRefreshCw, FiEye } from 'react-icons/fi'
import { useAuthStore } from '../store/authStore'
import { useSocket } from '../hooks/useSocket'
import api from '../services/api'

const STATUS_COLORS: Record<string, string> = {
  queued: 'gray',
  downloading: 'blue',
  extracting_audio: 'cyan',
  transcribing: 'purple',
  analyzing: 'orange',
  generating_clips: 'yellow',
  completed: 'green',
  failed: 'red',
}

const STATUS_LABELS: Record<string, string> = {
  queued: '⏳ Queued',
  downloading: '⬇️ Downloading',
  extracting_audio: '🎵 Extracting Audio',
  transcribing: '📝 Transcribing',
  analyzing: '🤖 AI Analyzing',
  generating_clips: '✂️ Generating Clips',
  completed: '✅ Completed',
  failed: '❌ Failed',
}

function StatCard({ label, value, icon }: { label: string; value: string | number; icon: string }) {
  const bg = useColorModeValue('white', '#1e293b')
  const border = useColorModeValue('gray.200', '#334155')
  return (
    <Box bg={bg} border="1px" borderColor={border} borderRadius="xl" p={6}>
      <HStack justify="space-between" mb={2}>
        <Text fontSize="sm" color="gray.500">{label}</Text>
        <Text fontSize="2xl">{icon}</Text>
      </HStack>
      <Text fontSize="3xl" fontWeight={700} color="green.400">{value}</Text>
    </Box>
  )
}

export default function DashboardPage() {
  const { user } = useAuthStore()
  const [videos, setVideos] = useState<any[]>([])
  const [savedClips, setSavedClips] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null)
  const navigate = useNavigate()

  const bg = useColorModeValue('#f8fafc', '#020617')
  const cardBg = useColorModeValue('white', '#1e293b')
  const border = useColorModeValue('gray.200', '#334155')

  // Socket.IO live updates
  useSocket(activeVideoId, (data) => {
    if (data.type === 'update') {
      setVideos(prev => prev.map(v =>
        (v._id === data.videoId || v.id === data.videoId)
          ? { ...v, status: data.status, processingProgress: data.progress }
          : v
      ))
    }
    if (data.type === 'complete') {
      setVideos(prev => prev.map(v =>
        (v._id === data.videoId || v.id === data.videoId)
          ? { ...v, status: 'completed', processingProgress: 100, totalClips: data.totalClips }
          : v
      ))
      setActiveVideoId(null)
      fetchData()
    }
    if (data.type === 'error') {
      setVideos(prev => prev.map(v =>
        (v._id === data.videoId || v.id === data.videoId)
          ? { ...v, status: 'failed', processingProgress: 0 }
          : v
      ))
      setActiveVideoId(null)
    }
    if (data.type === 'clip') {
      setVideos(prev => prev.map(v =>
        (v._id === data.videoId || v.id === data.videoId)
          ? { ...v, totalClips: (v.totalClips || 0) + 1 }
          : v
      ))
    }
  })

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 15000)
    return () => clearInterval(interval)
  }, [])

  const fetchData = async () => {
    try {
      const [videosRes, clipsRes] = await Promise.all([
        api.get('/videos/my'),
        api.get('/users/saved-clips'),
      ])
      const fetchedVideos = videosRes.data.videos || []
      setVideos(fetchedVideos)
      setSavedClips(clipsRes.data.clips || [])

      // Auto track first processing video for socket updates
      const processing = fetchedVideos.find((v: any) =>
        v.status !== 'completed' && v.status !== 'failed'
      )
      if (processing) {
        setActiveVideoId(processing._id || processing.id)
      }
    } catch {
      // silent
    } finally {
      setIsLoading(false)
    }
  }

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
          <HStack justify="space-between" flexWrap="wrap" gap={4}>
            <VStack align="start" spacing={0}>
              <Text fontSize="2xl" fontWeight={700}>
                Welcome back, {user?.username} 👋
              </Text>
              <Text color="gray.500" fontSize="sm">
                Here's what's happening with your videos
              </Text>
            </VStack>
            <Button
              leftIcon={<FiRefreshCw />}
              size="sm"
              variant="outline"
              borderColor={border}
              onClick={fetchData}
            >
              Refresh
            </Button>
          </HStack>

          {/* Stat Cards */}
          <SimpleGrid columns={{ base: 2, md: 4 }} spacing={4}>
            <StatCard label="Videos Analyzed" value={user?.stats?.videosAnalyzed || 0} icon="🎬" />
            <StatCard label="Clips Generated" value={user?.stats?.clipsGenerated || 0} icon="✂️" />
            <StatCard label="Clips Saved" value={savedClips.length} icon="🔖" />
            <StatCard label="Clips Shared" value={user?.stats?.clipsShared || 0} icon="📤" />
          </SimpleGrid>

          {/* Active processing banner */}
          {activeVideoId && (
            <Box
              bg="blue.900"
              border="1px"
              borderColor="blue.600"
              borderRadius="xl"
              p={4}
            >
              <HStack spacing={3}>
                <Spinner size="sm" color="blue.300" />
                <Text fontSize="sm" color="blue.200">
                  🔴 Live — Video is being processed. Progress updates in real time.
                </Text>
              </HStack>
            </Box>
          )}

          {/* Tabs */}
          <Tabs colorScheme="green">
            <TabList borderColor={border}>
              <Tab>My Videos ({videos.length})</Tab>
              <Tab>Saved Clips ({savedClips.length})</Tab>
            </TabList>

            <TabPanels>
              {/* Videos */}
              <TabPanel px={0}>
                {videos.length === 0 ? (
                  <Center py={16}>
                    <VStack spacing={4}>
                      <Text fontSize="4xl">🎬</Text>
                      <Text fontWeight={600}>No videos yet</Text>
                      <Text color="gray.500" fontSize="sm" textAlign="center">
                        Go to the home page and paste a YouTube URL to get started
                      </Text>
                      <Button
                        bg="green.400"
                        color="white"
                        _hover={{ bg: 'green.500' }}
                        onClick={() => navigate('/')}
                      >
                        Analyze a Video
                      </Button>
                    </VStack>
                  </Center>
                ) : (
                  <VStack spacing={4} align="stretch">
                    {videos.map((video, index) => (
                      <Box
                        key={video._id || video.id || index}
                        bg={cardBg}
                        border="1px"
                        borderColor={
                          video.status !== 'completed' && video.status !== 'failed'
                            ? 'blue.500'
                            : border
                        }
                        borderRadius="xl"
                        p={5}
                        transition="border-color 0.3s"
                      >
                        <Flex justify="space-between" align="start" flexWrap="wrap" gap={4}>
                          <VStack align="start" spacing={2} flex={1} minW="200px">

                            <HStack flexWrap="wrap" gap={2}>
                              <Badge
                                colorScheme={STATUS_COLORS[video.status] || 'gray'}
                                borderRadius="md"
                                px={2}
                                py={1}
                              >
                                {STATUS_LABELS[video.status] || video.status}
                              </Badge>
                              <Badge variant="outline" colorScheme="green" borderRadius="md">
                                {video.totalClips || 0} clips
                              </Badge>
                              <Badge variant="outline" colorScheme="blue" borderRadius="md">
                                {video.platform || 'video'}
                              </Badge>
                            </HStack>

                            <Text fontWeight={600} fontSize="sm" noOfLines={1}>
                              {video.title || 'Processing...'}
                            </Text>

                            <Text fontSize="xs" color="gray.500" noOfLines={1}>
                              {video.url}
                            </Text>

                            <Text fontSize="xs" color="gray.500">
                              {new Date(video.createdAt).toLocaleDateString()} at{' '}
                              {new Date(video.createdAt).toLocaleTimeString()}
                            </Text>

                            {video.status !== 'completed' && video.status !== 'failed' && (
                              <Box w="full" maxW="400px">
                                <HStack justify="space-between" mb={1}>
                                  <Text fontSize="xs" color="gray.500">Progress</Text>
                                  <Text fontSize="xs" color="green.400" fontWeight={600}>
                                    {video.processingProgress || 0}%
                                  </Text>
                                </HStack>
                                <Progress
                                  value={video.processingProgress || 0}
                                  colorScheme="green"
                                  size="sm"
                                  borderRadius="full"
                                  hasStripe
                                  isAnimated
                                />
                              </Box>
                            )}

                            {video.status === 'failed' && (
                              <Text fontSize="xs" color="red.400">
                                ❌ Processing failed — try submitting again
                              </Text>
                            )}

                            {video.status === 'completed' && (
                              <Text fontSize="xs" color="green.400">
                                ✅ {video.totalClips} clips ready to view
                              </Text>
                            )}

                          </VStack>

                          <VStack spacing={2}>
                            <Tooltip label="View Clips">
                              <IconButton
                                aria-label="View clips"
                                icon={<FiEye />}
                                size="sm"
                                variant="ghost"
                                colorScheme="green"
                                isDisabled={video.status !== 'completed'}
                                onClick={() => navigate(`/clips?videoId=${video._id || video.id}`)}
                              />
                            </Tooltip>
                          </VStack>
                        </Flex>
                      </Box>
                    ))}
                  </VStack>
                )}
              </TabPanel>

              {/* Saved Clips */}
              <TabPanel px={0}>
                {savedClips.length === 0 ? (
                  <Center py={16}>
                    <VStack spacing={4}>
                      <Text fontSize="4xl">🔖</Text>
                      <Text fontWeight={600}>No saved clips yet</Text>
                      <Text color="gray.500" fontSize="sm">
                        Browse clips and click the bookmark icon to save them
                      </Text>
                      <Button
                        bg="green.400"
                        color="white"
                        _hover={{ bg: 'green.500' }}
                        onClick={() => navigate('/clips')}
                      >
                        Browse Clips
                      </Button>
                    </VStack>
                  </Center>
                ) : (
                  <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={4}>
                    {savedClips.map((clip, index) => (
                      <Box
                        key={clip._id || clip.id || index}
                        bg={cardBg}
                        border="1px"
                        borderColor={border}
                        borderRadius="xl"
                        p={4}
                        cursor="pointer"
                        transition="all 0.2s"
                        _hover={{ borderColor: 'green.400', transform: 'translateY(-2px)' }}
                        onClick={() => navigate(`/clips?category=${clip.category}`)}
                      >
                        <VStack align="start" spacing={2}>
                          <Badge
                            colorScheme="green"
                            fontSize="xs"
                            borderRadius="md"
                            textTransform="capitalize"
                          >
                            {clip.category?.replace(/_/g, ' ')}
                          </Badge>
                          <Text fontSize="sm" fontWeight={600} noOfLines={2}>
                            {clip.title}
                          </Text>
                          {clip.matchInfo?.homeTeam && (
                            <Text fontSize="xs" color="gray.500">
                              {clip.matchInfo.homeTeam} vs {clip.matchInfo.awayTeam}
                            </Text>
                          )}
                          <HStack fontSize="xs" color="gray.500">
                            <Text>👁 {clip.stats?.views || 0}</Text>
                            <Text>❤️ {clip.stats?.likes || 0}</Text>
                          </HStack>
                        </VStack>
                      </Box>
                    ))}
                  </SimpleGrid>
                )}
              </TabPanel>
            </TabPanels>
          </Tabs>

        </VStack>
      </Container>
    </Box>
  )
}
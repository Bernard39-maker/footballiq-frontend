import {
  Box, Container, VStack, HStack, Text, Input,
  InputGroup, InputLeftElement, SimpleGrid, Select,
  Button, Badge, Image, Flex, Spinner, Center,
  useColorModeValue, IconButton, Tooltip, useToast
} from '@chakra-ui/react'
import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FiDownload, FiShare2, FiHeart, FiSearch, FiBookmark } from 'react-icons/fi'
import api from '../services/api'
import { useAuthStore } from '../store/authStore'

const CATEGORIES = [
  { key: '', label: 'All Categories' },
  { key: 'goal', label: '⚽ Goals' },
  { key: 'assist', label: '🎯 Assists' },
  { key: 'save', label: '🧤 Saves' },
  { key: 'dribble', label: '💨 Dribbles' },
  { key: 'epic_moment', label: '🔥 Epic Moments' },
  { key: 'fail', label: '😬 Fails' },
  { key: 'heated_moment', label: '😤 Heated' },
  { key: 'foul', label: '🟨 Fouls' },
  { key: 'penalty', label: '🎯 Penalties' },
  { key: 'red_card', label: '🟥 Red Cards' },
  { key: 'yellow_card', label: '🟡 Yellow Cards' },
  { key: 'near_miss', label: '😅 Near Misses' },
  { key: 'celebration', label: '🎉 Celebrations' },
  { key: 'funny_moment', label: '😂 Funny' },
  { key: 'crowd_reaction', label: '📣 Crowd' },
  { key: 'match_changing', label: '⚡ Match Changing' },
]

const CATEGORY_COLORS: Record<string, string> = {
  goal: 'green', assist: 'cyan', save: 'blue', dribble: 'purple',
  epic_moment: 'orange', fail: 'red', heated_moment: 'pink',
  foul: 'yellow', penalty: 'teal', red_card: 'red', yellow_card: 'yellow',
  near_miss: 'gray', celebration: 'purple', funny_moment: 'orange',
  crowd_reaction: 'blue', match_changing: 'green',
}

function ClipCard({ clip }: { clip: any }) {
  const cardBg = useColorModeValue('white', '#1e293b')
  const borderColor = useColorModeValue('gray.200', '#334155')
  const toast = useToast()
  const { isAuthenticated } = useAuthStore()
  const [liked, setLiked] = useState(false)
  const [likes, setLikes] = useState(clip.stats?.likes || 0)
  const [saved, setSaved] = useState(false)

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = Math.floor(seconds % 60)
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  const handleShare = () => {
    navigator.clipboard.writeText(
      `${window.location.origin}/clips/${clip._id || clip.id}`
    )
    toast({ title: 'Link copied!', status: 'success', duration: 2000 })
    api.post(`/clips/${clip._id || clip.id}/share`).catch(() => {})
  }

  const handleLike = async () => {
    if (!isAuthenticated) {
      toast({ title: 'Please log in to like clips', status: 'info', duration: 2000 })
      return
    }
    try {
      const { data } = await api.post(`/clips/${clip._id || clip.id}/like`)
      setLiked(data.liked)
      setLikes(data.likes)
      toast({
        title: data.liked ? '❤️ Liked!' : 'Removed like',
        status: 'success',
        duration: 1500
      })
    } catch {
      toast({ title: 'Failed to like clip', status: 'error', duration: 2000 })
    }
  }

  const handleSave = async () => {
    if (!isAuthenticated) {
      toast({ title: 'Please log in to save clips', status: 'info', duration: 2000 })
      return
    }
    try {
      const { data } = await api.post(`/users/save-clip/${clip._id || clip.id}`)
      setSaved(data.saved)
      toast({
        title: data.saved ? '🔖 Clip saved!' : 'Clip removed from saved',
        status: 'success',
        duration: 2000
      })
    } catch {
      toast({ title: 'Failed to save clip', status: 'error', duration: 2000 })
    }
  }

  const handleDownload = async () => {
    if (!clip.clipFile?.url) {
      toast({
        title: 'No file available',
        description: 'This clip was auto-generated without a real video file. Add your OpenAI key to enable real clip generation.',
        status: 'info',
        duration: 4000
      })
      return
    }
    await api.post(`/clips/${clip._id || clip.id}/download`).catch(() => {})
    window.open(clip.clipFile.url, '_blank')
  }

  return (
    <Box
      bg={cardBg}
      border="1px"
      borderColor={borderColor}
      borderRadius="xl"
      overflow="hidden"
      transition="all 0.2s"
      _hover={{ transform: 'translateY(-3px)', shadow: 'xl', borderColor: 'green.400' }}
    >
      {/* Thumbnail */}
      <Box position="relative" bg="#0f172a" h="180px">
        {clip.thumbnail?.url ? (
          <Image src={clip.thumbnail.url} w="full" h="full" objectFit="cover" />
        ) : (
          <Center h="full">
            <VStack spacing={1}>
              <Text fontSize="4xl">⚽</Text>
              <Text fontSize="xs" color="gray.500">No thumbnail</Text>
            </VStack>
          </Center>
        )}
        <Badge
          position="absolute"
          bottom={2}
          right={2}
          bg="blackAlpha.800"
          color="white"
          fontSize="xs"
          px={2}
          borderRadius="md"
        >
          {formatDuration(clip.duration || 0)}
        </Badge>
        <Badge
          position="absolute"
          top={2}
          left={2}
          colorScheme={CATEGORY_COLORS[clip.category] || 'green'}
          fontSize="xs"
          borderRadius="md"
          textTransform="capitalize"
        >
          {clip.category?.replace(/_/g, ' ')}
        </Badge>
      </Box>

      {/* Info */}
      <Box p={4}>
        <Text fontWeight={600} fontSize="sm" noOfLines={2} mb={1}>
          {clip.title}
        </Text>

        {clip.matchInfo?.homeTeam && (
          <Text fontSize="xs" color="gray.500" mb={2}>
            {clip.matchInfo.homeTeam} vs {clip.matchInfo.awayTeam}
          </Text>
        )}

        {clip.aiDescription && (
          <Text fontSize="xs" color="gray.400" noOfLines={1} mb={2}>
            {clip.aiDescription}
          </Text>
        )}

        <HStack justify="space-between" mt={3}>
          <HStack spacing={3} color="gray.500" fontSize="xs">
            <Text>👁 {clip.stats?.views || 0}</Text>
            <Text>❤️ {likes}</Text>
          </HStack>
          <HStack spacing={1}>
            <Tooltip label="Share — copy link">
              <IconButton
                aria-label="Share"
                icon={<FiShare2 />}
                size="xs"
                variant="ghost"
                onClick={handleShare}
              />
            </Tooltip>
            <Tooltip label={saved ? 'Remove from saved' : 'Save clip'}>
              <IconButton
                aria-label="Save"
                icon={<FiBookmark />}
                size="xs"
                variant="ghost"
                color={saved ? 'green.400' : undefined}
                onClick={handleSave}
              />
            </Tooltip>
            <Tooltip label={liked ? 'Unlike' : 'Like'}>
              <IconButton
                aria-label="Like"
                icon={<FiHeart />}
                size="xs"
                variant="ghost"
                color={liked ? 'red.400' : undefined}
                onClick={handleLike}
              />
            </Tooltip>
            <Tooltip label="Download clip">
              <IconButton
                aria-label="Download"
                icon={<FiDownload />}
                size="xs"
                variant="ghost"
                onClick={handleDownload}
              />
            </Tooltip>
          </HStack>
        </HStack>
      </Box>
    </Box>
  )
}

export default function ClipsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [clips, setClips] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState(searchParams.get('q') || '')

  const category = searchParams.get('category') || ''
  const sortBy = searchParams.get('sortBy') || 'newest'
  const search = searchParams.get('q') || ''

  const borderColor = useColorModeValue('gray.200', '#334155')
  const bg = useColorModeValue('#f8fafc', '#020617')

  useEffect(() => {
    fetchClips()
  }, [category, sortBy, page, search])

  const fetchClips = async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('q', search)
      if (category) params.set('category', category)
      params.set('sortBy', sortBy)
      params.set('page', String(page))
      const videoId = searchParams.get('videoId')
      if (videoId) params.set('videoId', videoId)

      const { data } = await api.get(`/clips?${params.toString()}`)
      setClips(data.clips || [])
      setTotal(data.total || 0)
    } catch {
      setClips([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setSearchParams(prev => {
      prev.set('q', searchInput)
      return prev
    })
  }

  return (
    <Box bg={bg} minH="100vh" py={8} px={6}>
      <Container maxW="7xl">
        <VStack spacing={8} align="stretch">

          {/* Header */}
          <VStack align="start" spacing={1}>
            <Text fontSize="2xl" fontWeight={700}>Football Clips</Text>
            <Text color="gray.500" fontSize="sm">
              {total} clip{total !== 1 ? 's' : ''} available
            </Text>
          </VStack>

          {/* Filters */}
          <Flex
            gap={4}
            flexWrap="wrap"
            border="1px"
            borderColor={borderColor}
            borderRadius="xl"
            p={4}
          >
            <form onSubmit={handleSearch} style={{ flex: 1, minWidth: '200px' }}>
              <InputGroup>
                <InputLeftElement pointerEvents="none">
                  <FiSearch color="gray" />
                </InputLeftElement>
                <Input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search clips..."
                  _focus={{ borderColor: 'green.400' }}
                />
              </InputGroup>
            </form>

            <Select
              value={category}
              onChange={(e) => {
                setSearchParams(prev => {
                  prev.set('category', e.target.value)
                  return prev
                })
                setPage(1)
              }}
              maxW="200px"
              _focus={{ borderColor: 'green.400' }}
            >
              {CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </Select>

            <Select
              value={sortBy}
              onChange={(e) => {
                setSearchParams(prev => {
                  prev.set('sortBy', e.target.value)
                  return prev
                })
                setPage(1)
              }}
              maxW="160px"
              _focus={{ borderColor: 'green.400' }}
            >
              <option value="newest">Newest</option>
              <option value="popular">Most Popular</option>
              <option value="most_liked">Most Liked</option>
            </Select>
          </Flex>

          {/* Clips Grid */}
          {isLoading ? (
            <Center py={20}>
              <VStack>
                <Spinner size="xl" color="green.400" thickness="3px" />
                <Text color="gray.500" mt={4}>Loading clips...</Text>
              </VStack>
            </Center>
          ) : clips.length === 0 ? (
            <Center py={20}>
              <VStack spacing={3}>
                <Text fontSize="5xl">⚽</Text>
                <Text fontWeight={600} fontSize="lg">No clips found</Text>
                <Text color="gray.500" fontSize="sm" textAlign="center">
                  Try a different search or category, or analyze a video to generate clips
                </Text>
                <Button
                  size="sm"
                  bg="green.400"
                  color="white"
                  _hover={{ bg: 'green.500' }}
                  onClick={() => {
                    setSearchParams(new URLSearchParams())
                    setSearchInput('')
                  }}
                >
                  Clear Filters
                </Button>
              </VStack>
            </Center>
          ) : (
            <SimpleGrid columns={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing={6}>
              {clips.map((clip, index) => (
                <ClipCard key={clip._id || clip.id || index} clip={clip} />
              ))}
            </SimpleGrid>
          )}

          {/* Pagination */}
          {total > 20 && (
            <HStack justify="center" spacing={4} pt={4}>
              <Button
                size="sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                isDisabled={page === 1}
                variant="outline"
                borderColor={borderColor}
              >
                Previous
              </Button>
              <Text fontSize="sm" color="gray.500">
                Page {page} of {Math.ceil(total / 20)}
              </Text>
              <Button
                size="sm"
                onClick={() => setPage(p => p + 1)}
                isDisabled={clips.length < 20}
                variant="outline"
                borderColor={borderColor}
              >
                Next
              </Button>
            </HStack>
          )}

        </VStack>
      </Container>
    </Box>
  )
}
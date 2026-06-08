import {
  Box, Container, VStack, HStack, Text, Button,
  Input, InputGroup, InputRightElement, SimpleGrid,
  Badge, Flex, useDisclosure, useToast, Spinner,
  useColorModeValue
} from '@chakra-ui/react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import api from '../services/api'

const CATEGORIES = [
  { key: 'goal', label: '⚽ Goals', color: 'green' },
  { key: 'save', label: '🧤 Saves', color: 'blue' },
  { key: 'dribble', label: '💨 Dribbles', color: 'purple' },
  { key: 'assist', label: '🎯 Assists', color: 'cyan' },
  { key: 'epic_moment', label: '🔥 Epic Moments', color: 'orange' },
  { key: 'fail', label: '😬 Fails', color: 'red' },
  { key: 'heated_moment', label: '😤 Heated', color: 'pink' },
  { key: 'foul', label: '🟨 Fouls', color: 'yellow' },
  { key: 'penalty', label: '🎯 Penalties', color: 'teal' },
  { key: 'red_card', label: '🟥 Red Cards', color: 'red' },
  { key: 'celebration', label: '🎉 Celebrations', color: 'purple' },
  { key: 'funny_moment', label: '😂 Funny', color: 'orange' },
]

const STATS = [
  { label: 'Videos Analyzed', value: '12,400+' },
  { label: 'Clips Generated', value: '98,000+' },
  { label: 'Categories', value: '16' },
  { label: 'Active Users', value: '3,200+' },
]

export default function HomePage() {
  const [url, setUrl] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { isAuthenticated } = useAuthStore()
  const { onOpen } = useDisclosure()
  const navigate = useNavigate()
  const toast = useToast()

  const cardBg = useColorModeValue('gray.50', '#1e293b')
  const borderColor = useColorModeValue('gray.200', '#334155')

  const handleAnalyze = async () => {
    if (!url.trim()) {
      toast({ title: 'Please enter a video URL', status: 'warning', duration: 3000 })
      return
    }
    if (!isAuthenticated) {
      toast({ title: 'Please log in to analyze videos', status: 'info', duration: 3000 })
      return
    }
    try {
      setIsSubmitting(true)
      const { data } = await api.post('/videos/analyze', { url })
      toast({ title: 'Video submitted! Processing started.', status: 'success', duration: 4000 })
      navigate('/dashboard')
    } catch (err: any) {
      toast({
        title: err.response?.data?.error || 'Failed to submit video',
        status: 'error',
        duration: 4000,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Box>
      {/* Hero */}
      <Box
        bgGradient="linear(to-b, #020617, #0f172a)"
        py={{ base: 20, md: 32 }}
        px={6}
        textAlign="center"
        position="relative"
        overflow="hidden"
      >
        {/* Background glow */}
        <Box
          position="absolute"
          top="30%"
          left="50%"
          transform="translate(-50%, -50%)"
          w="600px"
          h="600px"
          bg="green.400"
          opacity={0.04}
          borderRadius="full"
          filter="blur(80px)"
          pointerEvents="none"
        />

        <Container maxW="3xl" position="relative">
          <VStack spacing={6}>
            <Badge
              colorScheme="green"
              fontSize="sm"
              px={4}
              py={1}
              borderRadius="full"
              textTransform="none"
            >
              🚀 AI-powered football video analysis
            </Badge>

            <Text
              fontSize={{ base: '3xl', md: '5xl', lg: '6xl' }}
              fontWeight={800}
              lineHeight={1.1}
              color="white"
            >
              Turn any football video into{' '}
              <Text as="span" color="green.400">
                instant highlights
              </Text>
            </Text>

            <Text fontSize={{ base: 'md', md: 'lg' }} color="gray.400" maxW="xl">
              Paste a YouTube or video URL and our AI automatically detects goals,
              saves, dribbles, red cards and 12 more categories — in minutes.
            </Text>

            {/* URL Input */}
            <Box w="full" maxW="2xl" pt={4}>
              <InputGroup size="lg">
                <Input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="Paste a YouTube or video URL..."
                  bg="#1e293b"
                  border="1px"
                  borderColor="#334155"
                  color="white"
                  fontSize="md"
                  _placeholder={{ color: 'gray.500' }}
                  _focus={{ borderColor: 'green.400', boxShadow: '0 0 0 1px #22c55e' }}
                  pr="140px"
                  onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
                />
                <InputRightElement w="130px" pr={1}>
                  <Button
                    size="sm"
                    bg="green.400"
                    color="white"
                    _hover={{ bg: 'green.500' }}
                    onClick={handleAnalyze}
                    isLoading={isSubmitting}
                    loadingText="Submitting"
                    w="full"
                  >
                    Analyze ⚡
                  </Button>
                </InputRightElement>
              </InputGroup>
              <Text fontSize="xs" color="gray.600" mt={2}>
                Supports YouTube, Vimeo, and direct video links
              </Text>
            </Box>
          </VStack>
        </Container>
      </Box>

      {/* Stats */}
      <Box bg={useColorModeValue('#f8fafc', '#020617')} py={12} px={6}>
        <Container maxW="4xl">
          <SimpleGrid columns={{ base: 2, md: 4 }} spacing={6}>
            {STATS.map((stat) => (
              <VStack key={stat.label} spacing={1} textAlign="center">
                <Text fontSize={{ base: '2xl', md: '3xl' }} fontWeight={800} color="green.400">
                  {stat.value}
                </Text>
                <Text fontSize="sm" color="gray.500">
                  {stat.label}
                </Text>
              </VStack>
            ))}
          </SimpleGrid>
        </Container>
      </Box>

      {/* Categories */}
      <Box py={16} px={6}>
        <Container maxW="5xl">
          <VStack spacing={10}>
            <VStack spacing={2} textAlign="center">
              <Text fontSize={{ base: 'xl', md: '3xl' }} fontWeight={700}>
                16 Highlight Categories
              </Text>
              <Text color="gray.500" fontSize="md">
                Every important football moment — automatically detected and clipped
              </Text>
            </VStack>

            <SimpleGrid columns={{ base: 2, sm: 3, md: 4 }} spacing={4} w="full">
              {CATEGORIES.map((cat) => (
                <Box
                  key={cat.key}
                  bg={cardBg}
                  border="1px"
                  borderColor={borderColor}
                  borderRadius="xl"
                  p={4}
                  textAlign="center"
                  cursor="pointer"
                  transition="all 0.2s"
                  _hover={{
                    borderColor: 'green.400',
                    transform: 'translateY(-2px)',
                    shadow: 'lg',
                  }}
                  onClick={() => navigate(`/clips?category=${cat.key}`)}
                >
                  <Text fontSize="lg" fontWeight={600} fontSize="sm">
                    {cat.label}
                  </Text>
                </Box>
              ))}
            </SimpleGrid>
          </VStack>
        </Container>
      </Box>

      {/* CTA */}
      <Box
        bg="green.400"
        py={16}
        px={6}
        textAlign="center"
      >
        <Container maxW="2xl">
          <VStack spacing={6}>
            <Text fontSize={{ base: '2xl', md: '3xl' }} fontWeight={700} color="white">
              Ready to analyze your first video?
            </Text>
            <Text color="whiteAlpha.800" fontSize="md">
              Free to get started. No credit card required.
            </Text>
            <Button
              size="lg"
              bg="white"
              color="green.500"
              fontWeight={700}
              _hover={{ bg: 'gray.100' }}
              onClick={() => navigate('/clips')}
            >
              Browse Clips
            </Button>
          </VStack>
        </Container>
      </Box>
    </Box>
  )
}
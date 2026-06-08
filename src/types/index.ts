export interface User {
  id: string
  username: string
  email: string
  role: 'user' | 'moderator' | 'admin'
  avatar?: string
  bio?: string
  favoriteTeam?: string
  stats: {
    videosAnalyzed: number
    clipsGenerated: number
    clipsShared: number
  }
  preferences: {
    darkMode: boolean
    emailNotifications: boolean
    autoPlay: boolean
  }
  createdAt: string
}

export interface Video {
  id: string
  url: string
  title: string
  thumbnail?: string
  duration?: number
  status: 'queued' | 'downloading' | 'extracting_audio' | 'transcribing' | 'analyzing' | 'generating_clips' | 'completed' | 'failed'
  processingProgress: number
  totalClips: number
  platform: string
  createdAt: string
  aiAnalysis?: {
    matchInfo?: {
      homeTeam?: string
      awayTeam?: string
      competition?: string
      score?: string
    }
    summary?: string
  }
}

export interface Clip {
  id: string
  video: string
  title: string
  description?: string
  category: ClipCategory
  startTime: number
  endTime: number
  duration: number
  thumbnail?: { url: string }
  clipFile?: { url: string }
  stats: {
    views: number
    likes: number
    shares: number
    downloads: number
  }
  players?: string[]
  teams?: string[]
  matchInfo?: {
    homeTeam?: string
    awayTeam?: string
    competition?: string
    score?: string
  }
  isFeatured: boolean
  createdAt: string
}

export type ClipCategory =
  | 'goal'
  | 'assist'
  | 'dribble'
  | 'save'
  | 'epic_moment'
  | 'fail'
  | 'heated_moment'
  | 'foul'
  | 'penalty'
  | 'red_card'
  | 'yellow_card'
  | 'near_miss'
  | 'celebration'
  | 'funny_moment'
  | 'crowd_reaction'
  | 'match_changing'

export interface AuthResponse {
  user: User
  accessToken: string
  refreshToken: string
  message: string
}

export interface ClipsResponse {
  clips: Clip[]
  total: number
  page: number
  pages: number
}

export interface ApiError {
  error: string
  errors?: { msg: string; param: string }[]
}
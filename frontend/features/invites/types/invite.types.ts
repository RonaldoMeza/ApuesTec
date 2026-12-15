export interface InvitePreview {
  roomName: string
  roomDescription: string
  expiresAt: string
  isExpired: boolean
}

export interface JoinResponse {
  roomId: string
  roomName: string
  role: string
}

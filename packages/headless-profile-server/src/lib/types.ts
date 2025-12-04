import { PortableTextBlock } from '@portabletext/types';

export interface SocialMetadata {
  name: string;
  nickname?: string;
  email?: string;
  homepage?: string;
  jobTitle?: string;
  socialLinks?: string[];
}

export interface SocialProfile {
  metadata: SocialMetadata;
  bio: PortableTextBlock[]; // PortableText 구조
}

export interface ApiResponse {
  success: boolean;
  message?: string;
  data?: SocialProfile;
}
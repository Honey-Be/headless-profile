import yaml from 'js-yaml';
import { SocialMetadata, SocialProfile } from './types';
import { PortableTextBlock } from '@portabletext/types';
import { getCloudflareContext } from '@opennextjs/cloudflare';

// Cloudflare Workers 환경 변수에서 바인딩을 가져오기 위한 헬퍼
const getKV = () => {
  return getCloudflareContext().env.KV;
};

const KEY_METADATA = 'profile:metadata';
const KEY_BIO = 'profile:bio';

export async function getProfileData(): Promise<SocialProfile> {
  const kv = getKV();
  
  const rawMeta = await kv.get(KEY_METADATA);
  const rawBio = await kv.get(KEY_BIO);

  const metadata: SocialMetadata = rawMeta 
    ? (yaml.load(rawMeta) as SocialMetadata) 
    : { name: 'New User' };

  const bio: PortableTextBlock[] = rawBio 
    ? JSON.parse(rawBio) 
    : [];

  return { metadata, bio };
}

export async function saveProfileData(data: SocialProfile): Promise<void> {
  const kv = getKV();

  // Metadata는 YAML로 저장
  const yamlMeta = yaml.dump(data.metadata);
  await kv.put(KEY_METADATA, yamlMeta);

  // Bio는 PortableText (JSON)으로 저장
  await kv.put(KEY_BIO, JSON.stringify(data.bio));
}
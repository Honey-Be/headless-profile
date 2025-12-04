'use client';

import { useState, useEffect } from 'react';
import yaml from 'js-yaml';
import { SocialMetadata, ApiResponse } from '@/lib/types';
import { PortableTextBlock } from '@portabletext/types';
import { signOut } from 'next-auth/react';

export default function Dashboard() {
  const [yamlContent, setYamlContent] = useState('');
  const [jsonBioContent, setJsonBioContent] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');

  // 초기 데이터 로드
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/profile');
        if (!res.ok) throw new Error('Failed to fetch');
        
        const json: ApiResponse = await res.json();
        
        if (json.success && json.data) {
          // YAML 변환
          setYamlContent(yaml.dump(json.data.metadata));
          // JSON Bio 변환
          setJsonBioContent(JSON.stringify(json.data.bio, null, 2));
        }
      } catch (err) {
        console.error(err);
        setStatusMsg('❌ 데이터를 불러오는데 실패했습니다.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSave = async () => {
    setStatusMsg('Saving...');
    try {
      // 1. Validate & Parse YAML
      let metadata: SocialMetadata;
      try {
        metadata = yaml.load(yamlContent) as SocialMetadata;
      } catch (e) {
        throw new Error('YAML 형식이 올바르지 않습니다.');
      }
      
      // 2. Validate & Parse JSON (PortableText)
      let bio: PortableTextBlock[];
      try {
        bio = JSON.parse(jsonBioContent) as PortableTextBlock[];
        if (!Array.isArray(bio)) throw new Error('Bio는 배열 형태여야 합니다.');
      } catch (e) {
        throw new Error('PortableText JSON 형식이 올바르지 않습니다.');
      }

      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ metadata, bio }),
      });

      const result = await res.json() as ApiResponse;
      if (!result.success) throw new Error(result.message || 'Server error');

      setStatusMsg('✅ 저장되었습니다.');
      // 3초 후 메시지 초기화
      setTimeout(() => setStatusMsg(''), 3000);
    } catch (e: any) {
      setStatusMsg(`❌ 오류: ${e.message}`);
    }
  };

  const handleLogout = () => {
    signOut({ callbackUrl: '/login' });
  };

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Social CMS Dashboard</h1>
          <div className="flex items-center gap-4">
             <a 
              href="/api/rdf" 
              target="_blank" 
              className="text-blue-600 hover:underline text-sm font-medium"
            >
              View RDF Output ↗
            </a>
            <button 
              onClick={handleLogout}
              className="px-4 py-2 text-sm bg-red-100 text-red-600 rounded hover:bg-red-200 transition"
            >
              Logout
            </button>
          </div>
        </header>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Metadata Editor */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h2 className="text-lg font-semibold mb-4 border-b pb-2">Profile Metadata (YAML)</h2>
            <p className="text-xs text-gray-500 mb-2">name, jobTitle, homepage 등의 필드를 YAML 형식으로 작성하세요.</p>
            <textarea
              className="w-full h-[500px] p-4 border border-gray-300 rounded font-mono text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              value={yamlContent}
              onChange={(e) => setYamlContent(e.target.value)}
              placeholder="name: Your Name..."
            />
          </div>

          {/* Bio Editor */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h2 className="text-lg font-semibold mb-4 border-b pb-2">Biography (PortableText JSON)</h2>
            <p className="text-xs text-gray-500 mb-2">PortableText 규격에 맞는 JSON 배열을 입력하세요.</p>
            <textarea
              className="w-full h-[500px] p-4 border border-gray-300 rounded font-mono text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              value={jsonBioContent}
              onChange={(e) => setJsonBioContent(e.target.value)}
              placeholder='[{"_type": "block", ...}]'
            />
          </div>
        </div>

        <div className="fixed bottom-0 left-0 w-full bg-white border-t p-4 flex items-center justify-end gap-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
          <span className="font-medium text-gray-700">{statusMsg}</span>
          <button
            onClick={handleSave}
            className="px-8 py-3 bg-blue-600 text-white font-bold rounded hover:bg-blue-700 transition-colors shadow-lg"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
import { getAllPosts, extractPlainText } from '@/lib/posts';
import { CAMPAIGN_TYPES } from '@/constants/CAMPAIGN_TYPES';
import { FAQ_ITEMS } from '@/constants/FAQ';
import { SITE_ALT_NAME, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/seo';

// llms.txt (https://llmstxt.org) — AI 크롤러/LLM용 사이트 요약.
// 블로그 글이 Blob에 있으므로 요청 시 생성해 새 글이 자동 반영되게 한다.
export const dynamic = 'force-dynamic';

export async function GET(): Promise<Response> {
  let postLines: string[] = [];
  try {
    const posts = await getAllPosts();
    postLines = posts.map((p) => {
      // 본문이 제목 헤딩으로 시작하는 경우가 많아, 요약에서 중복된 제목을 걷어낸다.
      const raw = extractPlainText(p.content, 120 + p.title.length);
      const summary = (raw.startsWith(p.title) ? raw.slice(p.title.length) : raw).trim();
      return `- [${p.title}](${SITE_URL}/blog/${p.id})${summary ? `: ${summary}` : ''}`;
    });
  } catch {
    // Blob 읽기 실패 시에도 나머지 내용은 제공한다.
    postLines = [];
  }

  const campaignLines = CAMPAIGN_TYPES.map(
    (c) => `- **${c.title}**: ${c.process} (지원 플랫폼: ${c.platforms})`,
  );
  const faqLines = FAQ_ITEMS.map((f) => `- **${f.question}** ${f.answer}`);

  const body = `# ${SITE_NAME} 부산지사 (${SITE_ALT_NAME})

> ${SITE_DESCRIPTION}

${SITE_ALT_NAME} 부산지사는 부산·경남 지역을 비롯한 쿠팡, 네이버 스마트스토어 판매자를 위한 리뷰 체험단·구매평 마케팅 서비스입니다. 광고주별 전담 매니저가 체험단 등록부터 참여자 관리, 페이백 대행, 결과 리포트까지 캠페인 전 과정을 운영합니다.

## 서비스 개요

- [메인 페이지](${SITE_URL}/): 서비스 소개, 체험단 유형, 운영 실적, 단가, 상담 신청
- 진행 절차: 체험단 등록(유형·구매플랫폼·모집 인원·기간·가이드라인 설정) → 전담 매니저 지정(참여자 정보 제공, 리뷰 등록 확인, 페이백 대행, 리뷰 품질 체크) → 완료 후 결과 리포트 제공
- 단가: 건당 1,000원 ~ 10,000원 (구매 플랫폼과 리뷰어 조건에 따라 차등, VAT 별도). 캠페인 규모가 클수록 단가가 낮아집니다.
- 포함 사항: 체험단 등록, 유형별 운영, 다양한 플랫폼 지원, 결과 리포트, 세금계산서 발급, 전담 매니저 상시 상담
- 상담: [카카오톡 채널 상담](https://pf.kakao.com/_xfycJs/chat) 또는 메인 페이지 상담 신청 양식

## 체험단 유형

${campaignLines.join('\n')}

## 자주 묻는 질문

${faqLines.join('\n')}

## 블로그

- [블로그 목록](${SITE_URL}/blog): 리뷰 마케팅 관련 글
- [RSS 피드](${SITE_URL}/rss.xml)
${postLines.join('\n')}

## 회사 정보

- 상호: ${SITE_NAME} (${SITE_ALT_NAME}) 부산지사
- 사업자등록번호: 762-43-00973
- 통신판매업 신고번호: 2026-인천남동구-1772호
- 주소: 부산광역시 해운대구 센텀동로 71, 10층 1009호(우동, 벽산이센텀클래스원2차)

## Optional

- [이용약관](${SITE_URL}/terms)
- [개인정보처리방침](${SITE_URL}/privacy)
- [사이트맵](${SITE_URL}/sitemap.xml)
- [굿투그레이트 리뷰체험단 (본사)](https://g2greview.com/llms.txt)
- [굿투그레이트 종합광고대행사](https://gtog2024.co.kr/llms.txt)
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}

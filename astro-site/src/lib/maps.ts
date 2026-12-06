/**
 * 구글 지도 검색 링크.
 *
 * 좌표를 들고 있지 않으므로 이름으로 찾아가게 한다.
 * 도시명(과 일본어 표기가 있으면 그것)을 함께 넣어야 같은 이름의 다른 장소로 가지 않는다.
 */
export function mapsUrl(...parts: Array<string | undefined | null>): string {
  const query = parts.filter(Boolean).join(' ').trim();
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

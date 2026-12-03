################################################################################
# AI-generated with Claude
#
# 2026-12-03  Opus 5.5   prompted by fyoon46
################################################################################

# Set C, step 7: why the rules leave each session unpublished, by the first check it fails, from rules.run.ts's output.
# The rule (main-server isReadByRules) publishes a session read from the body, with a time of day, whose place names a
# Place. The kinds of place below were set by hand from the place strings.
import collections, json, re, sys

ONLINE = {'비대면 Zoom (https://snu-ac-kr.zoom.us/j/82748797779)', '온라인(줌)', 'ZOOM을 활용한 비대면', 'ZOOM을 활용한 비대면 특강', '비대면(온라인)', '비대면 ZOOM', 'Zoom'}
OFF_CAMPUS = {'국회의원회관 제3세미나실', '영등포공원', '서울시청 3층 대회의실', '시청역 주변 식당', '서울대학교 의학연구원 디스커버리 라운지(의학도서관 7층)'}
# No Place of the list stands for these.
LIST_LACKS = {'행정관 앞 잔디광장', '서울대 빅데이터 하이플렉스 학습센터'}
NOT_GIVEN = {None, '학내 공간(추후 공지 예정)'}
# A Place of the list, written with a building number and no 서울대, which the rule refuses on purpose.
NUMBER_ALONE = re.compile(r'^(?:대면 · )?\d+(?:-\d+)?동(?:\(우정원\))? ')

def reason(source, s):
    if s['start'] is None: return 'no time read'
    if s['readFrom'] == 'header': return 'header only'
    if s['readFrom'] is None: return 'over a day or no end'
    if 'T' not in s['start']: return 'a day without a time of day'
    if s['placeId'] is not None: return 'other'
    place = s['place']
    if place in NOT_GIVEN: return 'place: none given'
    if place in ONLINE: return 'place: online'
    if place in OFF_CAMPUS: return 'place: off campus'
    if place in LIST_LACKS: return 'place: a campus place the list lacks'
    if NUMBER_ALONE.match(place): return 'place: written oddly (building number alone)'
    return 'place: written oddly (other)'

# A line of a body that states when an event is held: a label with 일시, 일정, 일자 or 날짜 ("- 일시 :", "교육일자:"), not
# an application period, then a colon. A "시간:" line beside an "일시:" line is the same sitting, so it is not counted.
TIME_LINE = re.compile(r'^\s*[^\w\s]{0,3}\s*(?![^:：]*(?:신청|접수|공모|모집))[^:：]{0,8}(?:일\s*시|일\s*정|일\s*자|날\s*짜)\s*[:：]')

rows = json.load(open(sys.argv[1]))
for source in ('snu_events', 'extra_snu'):
    sessions = [s for x in rows if x['source'] == source for s in x['sessions'] if not s['readByRules']]
    counts = collections.Counter(reason(source, s) for s in sessions)
    print(source, len(sessions))
    for name, n in sorted(counts.items()): print(f'  {name}: {n}')
snu = [x for x in rows if x['source'] == 'snu_events']
many = [x['post'] for x in snu if len(x['sessions']) == 1 and sum(bool(TIME_LINE.match(l)) for l in x['description'].split('\n')) > 1]
print('snu posts with more than one time line and one session:', len(many), many)
